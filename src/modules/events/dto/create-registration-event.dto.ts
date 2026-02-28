import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsDateString,
  IsUUID,
  MaxLength,
} from 'class-validator';

export class CreateRegistrationEventDto {
  @IsUUID()
  event_category_id: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  phone: string;

  @IsDateString()
  @IsOptional()
  expired_at?: string;

  @IsString()
  @IsOptional()
  time_reregistration?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  status?: string;
}
