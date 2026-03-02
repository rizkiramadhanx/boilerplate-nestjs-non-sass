import { IsOptional, IsString, IsInt, MaxLength, Min } from 'class-validator';

/** Form participant saat reregister (name bisa pakai dari registrasi bila tidak dikirim) */
export class ReregisterDto {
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
}
