import { Injectable, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { WeatherCheck, WeatherCheckDocument } from './schemas/weather-check.schema';

interface GeoResult {
  name: string;
  country?: string;
  latitude: number;
  longitude: number;
}

interface GeoResponse {
  results?: GeoResult[];
}

interface WeatherResponse {
  current_weather: {
    temperature: number;
    windspeed: number;
    weathercode: number;
  };
}

export interface CityStats {
  city: string;
  checksCount: number;
  averageTemperature: number;
  minTemperature: number;
  maxTemperature: number;
  averageWindSpeed: number;
}

@Injectable()
export class WeatherService {
  constructor(
    @InjectModel(WeatherCheck.name)
    private weatherModel: Model<WeatherCheckDocument>,
  ) {}

  async checkWeather(city: string) {
    let geoData: GeoResponse;
    try {
      const geoResponse = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`,
      );

      if (!geoResponse.ok) {
        throw new ServiceUnavailableException('Geocoding API responded with an error');
      }

      geoData = (await geoResponse.json()) as GeoResponse;
    } catch (error) {
      if (error instanceof ServiceUnavailableException) throw error;
      throw new ServiceUnavailableException('Geocoding API is unavailable');
    }

    if (!geoData.results || geoData.results.length === 0) {
      throw new NotFoundException(`City '${city}' not found`);
    }

    const location = geoData.results[0];

    let weatherData: WeatherResponse;
    try {
      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current_weather=true`,
      );

      if (!weatherResponse.ok) {
        throw new ServiceUnavailableException('Weather API responded with an error');
      }

      weatherData = (await weatherResponse.json()) as WeatherResponse;
    } catch (error) {
      if (error instanceof ServiceUnavailableException) throw error;
      throw new ServiceUnavailableException('Weather API is unavailable');
    }

    const current = weatherData.current_weather;

    const weatherCheck = new this.weatherModel({
      city: location.name,
      country: location.country || 'Unknown',
      latitude: location.latitude,
      longitude: location.longitude,
      temperature: current.temperature,
      windSpeed: current.windspeed,
      weatherCode: current.weathercode,
      checkedAt: new Date(),
    });

    const savedCheck = await weatherCheck.save();

    return {
      city: savedCheck.city,
      country: savedCheck.country,
      latitude: savedCheck.latitude,
      longitude: savedCheck.longitude,
      temperature: savedCheck.temperature,
      windSpeed: savedCheck.windSpeed,
      weatherCode: savedCheck.weatherCode,
      checkedAt: savedCheck.checkedAt,
    };
  }

  async getHistory(city?: string, limit: number = 10) {
    const filter = city ? { city: { $regex: new RegExp(`^${city}$`, 'i') } } : {};

    const history = await this.weatherModel
      .find(filter)
      .sort({ checkedAt: -1 })
      .limit(limit)
      .exec();

    return history.map((item) => ({
      id: item._id,
      city: item.city,
      country: item.country,
      temperature: item.temperature,
      windSpeed: item.windSpeed,
      weatherCode: item.weatherCode,
      checkedAt: item.checkedAt,
    }));
  }

  async getCityStats(city: string): Promise<CityStats> {
    const stats = await this.weatherModel.aggregate<CityStats>([
      {
        $match: { city: { $regex: new RegExp(`^${city}$`, 'i') } },
      },
      {
        $group: {
          _id: '$city',
          checksCount: { $sum: 1 },
          averageTemperature: { $avg: '$temperature' },
          minTemperature: { $min: '$temperature' },
          maxTemperature: { $max: '$temperature' },
          averageWindSpeed: { $avg: '$windSpeed' },
        },
      },
      {
        $project: {
          _id: 0,
          city: '$_id',
          checksCount: 1,
          averageTemperature: { $round: ['$averageTemperature', 1] },
          minTemperature: 1,
          maxTemperature: 1,
          averageWindSpeed: { $round: ['$averageWindSpeed', 1] },
        },
      },
    ]);

    if (!stats || stats.length === 0) {
      throw new NotFoundException(`No statistics found for city '${city}'`);
    }

    const result = stats[0];

    return {
      city: result.city,
      checksCount: result.checksCount,
      averageTemperature: result.averageTemperature,
      minTemperature: result.minTemperature,
      maxTemperature: result.maxTemperature,
      averageWindSpeed: result.averageWindSpeed,
    };
  }
}
