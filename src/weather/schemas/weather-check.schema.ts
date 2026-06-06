import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type WeatherCheckDocument = WeatherCheck & Document;

@Schema({ timestamps: false, versionKey: false })
export class WeatherCheck {
  @Prop({ required: true })
  city: string;

  @Prop({ required: true })
  country: string;

  @Prop({ required: true })
  latitude: number;

  @Prop({ required: true })
  longitude: number;

  @Prop({ required: true })
  temperature: number;

  @Prop({ required: true })
  windSpeed: number;

  @Prop({ required: true })
  weatherCode: number;

  @Prop({ default: Date.now })
  checkedAt: Date;
}

export const WeatherCheckSchema = SchemaFactory.createForClass(WeatherCheck);
