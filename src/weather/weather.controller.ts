import { Controller, Post, Body, Get, Param, Query } from '@nestjs/common';
import { WeatherService } from './weather.service';
import { CheckWeatherDto } from './dto/check-weather.dto';
import { GetHistoryDto } from './dto/get-history.dto';

@Controller('weather')
export class WeatherController {
  constructor(private readonly weatherService: WeatherService) {}

  @Post('check')
  checkWeather(@Body() checkWeatherDto: CheckWeatherDto) {
    return this.weatherService.checkWeather(checkWeatherDto.city);
  }

  @Get('history')
  getHistory(@Query() query: GetHistoryDto) {
    return this.weatherService.getHistory(query.city, query.limit);
  }

  @Get('stats/:city')
  getStats(@Param('city') city: string) {
    return this.weatherService.getCityStats(city);
  }
}
