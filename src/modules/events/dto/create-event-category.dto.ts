import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsInt,
  Min,
  MaxLength,
  IsUUID,
} from 'class-validator';

export class CreateEventCategoryDto {
  @IsUUID()
  event_id: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  price?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  max_participant?: number;

  @IsString()
  @IsOptional()
  description?: string;
}
