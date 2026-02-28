import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsDateString,
  MaxLength,
} from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateEventDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;

  @IsDateString()
  @IsNotEmpty()
  date: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  address: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  address_url?: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  @Transform(({ value }) => (value === '' ? undefined : value))
  image_background?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  @Transform(({ value }) => (value === '' ? undefined : value))
  brochure?: string;
}
