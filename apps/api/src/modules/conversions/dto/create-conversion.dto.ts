import { IsString, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { FileFormat } from '@convvert/shared';

export class CreateConversionDto {
  @ApiProperty()
  @IsString()
  mappingTemplateId: string;

  @ApiProperty({ enum: FileFormat })
  @IsEnum(FileFormat)
  outputFormat: FileFormat;
}
