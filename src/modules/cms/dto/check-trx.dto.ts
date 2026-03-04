import { IsString, IsNotEmpty, MaxLength } from 'class-validator';

export class CheckTrxDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  trx_code: string;
}
