import {
  IsString,
  IsOptional,
  IsEnum,
  IsArray,
  ValidateNested,
  MinLength,
  MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { FileFormat } from '@convvert/shared';

export class MappingExpressionDto {
  @IsString()
  type: string;

  @IsOptional()
  value?: unknown;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  fields?: string[];

  @IsOptional()
  @IsString()
  separator?: string;

  @IsOptional()
  @IsString()
  targetType?: string;
}

export class FieldMappingDto {
  @IsString()
  @MinLength(1)
  sourceField: string;

  @IsString()
  @MinLength(1)
  targetFieldId: string;

  @IsString()
  @MinLength(1)
  targetFieldKey: string;

  @ValidateNested()
  @Type(() => MappingExpressionDto)
  expression: MappingExpressionDto;

  @IsOptional()
  order?: number;
}

export class CreateMappingTemplateDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ enum: FileFormat })
  @IsOptional()
  @IsEnum(FileFormat)
  sourceFormatHint?: FileFormat;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  targetDocumentTypeId: string;

  @ApiPropertyOptional({ type: [FieldMappingDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FieldMappingDto)
  mappings?: FieldMappingDto[];
}
