import {
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  IsArray,
  IsInt,
  ArrayMinSize,
  ArrayMaxSize,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateAssessmentDto {
  @IsOptional()
  @IsUUID()
  event_category_id?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  name?: string | null;

  /** Array of participant positions (1st, 2nd, 3rd choice). From participant.position. */
  @IsOptional()
  @IsArray()
  @ArrayMinSize(0)
  @ArrayMaxSize(10)
  @IsInt({ each: true })
  @Type(() => Number)
  value?: number[] | null;
}
