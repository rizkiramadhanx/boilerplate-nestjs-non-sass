import { IsEnum } from 'class-validator';
import { RegistrationEventStatus } from '../entities/registration-event-status.enum';

export class UpdateStatusByTrxCodeDto {
  @IsEnum(RegistrationEventStatus)
  status: RegistrationEventStatus;
}
