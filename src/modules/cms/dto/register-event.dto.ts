import { IsString, IsNotEmpty, IsUUID, MaxLength } from 'class-validator';

export class RegisterEventDto {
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
}
