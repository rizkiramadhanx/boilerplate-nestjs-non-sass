import {
  IsString,
  IsNotEmpty,
  IsUUID,
  MaxLength,
  IsArray,
  ValidateNested,
  IsInt,
  Min,
  Max,
  ArrayMinSize,
} from 'class-validator';
import { Type } from 'class-transformer';

export class RegisterEventItemDto {
  @IsUUID()
  id_event_category: string;

  @IsInt()
  @Min(1, { message: 'qty must be at least 1' })
  @Max(50, { message: 'qty cannot exceed 50 per category' })
  qty: number;
}

export class RegisterEventDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  phone: string;

  @IsArray()
  @ArrayMinSize(1, { message: 'data must contain at least one item' })
  @ValidateNested({ each: true })
  @Type(() => RegisterEventItemDto)
  data: RegisterEventItemDto[];
}
