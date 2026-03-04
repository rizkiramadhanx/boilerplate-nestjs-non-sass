import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsUUID,
  IsEnum,
  MaxLength,
} from 'class-validator';
import { RegistrationEventStatus } from '../entities/registration-event-status.enum';

export class CreateRegistrationEventDto {
  @IsUUID()
  event_category_id: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  trx_code?: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  phone: string;

  @IsString()
  @IsOptional()
  time_reregistration?: string;

  @IsEnum(RegistrationEventStatus)
  @IsOptional()
  status?: RegistrationEventStatus;
}
