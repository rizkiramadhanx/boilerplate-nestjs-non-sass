import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsDateString,
  IsUUID,
  IsEnum,
  MaxLength,
} from 'class-validator';
import { RegistrationEventStatus } from '../entities/registration-event-status.enum';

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

  @IsEnum(RegistrationEventStatus)
  @IsOptional()
  status?: RegistrationEventStatus;
}
