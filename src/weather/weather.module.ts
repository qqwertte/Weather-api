import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { WeatherController } from './weather.controller';
import { WeatherService } from './weather.service';
import { WeatherCheck, WeatherCheckSchema } from './schemas/weather-check.schema';

@Module({
  imports: [MongooseModule.forFeature([{ name: WeatherCheck.name, schema: WeatherCheckSchema }])],
  controllers: [WeatherController],
  providers: [WeatherService],
})
export class WeatherModule {}
