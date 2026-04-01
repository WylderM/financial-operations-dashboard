import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, MaxLength } from 'class-validator';

export class CreateCostCenterDto {
  @ApiProperty({ example: 'CC-TI' })
  @IsString()
  @MaxLength(20)
  code: string;

  @ApiProperty({ example: 'Tecnologia da Informação' })
  @IsString()
  @MaxLength(100)
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;
}
