import { IsNotEmpty, IsString } from 'class-validator';

export class CheckWeatherDto {
  @IsString()
  @IsNotEmpty()
  city: string;
}
