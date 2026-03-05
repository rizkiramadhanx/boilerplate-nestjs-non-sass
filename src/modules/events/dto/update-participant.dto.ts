import {
  IsOptional,
  IsString,
  IsInt,
  IsUUID,
  MaxLength,
  Min,
} from 'class-validator';

export class UpdateParticipantDto {
  @IsOptional()
  @IsUUID()
  event_category_id?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  bird_name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  address?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  position?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  ranking?: number | null;
}
