import { Injectable, Logger } from '@nestjs/common';
import {
  FieldMapping,
  SchemaField,
  TransformResult,
  TransformedRecord,
  ValidationError,
  FieldType,
  MappingExpression,
} from '@convvert/shared';

@Injectable()
export class TransformService {
  private readonly logger = new Logger(TransformService.name);

  transform(
    sourceRecords: Record<string, unknown>[],
    mappings: FieldMapping[],
    schemaFields: SchemaField[],
  ): TransformResult {
    const valid: TransformedRecord[] = [];
    const invalid: Array<{ record: unknown; errors: ValidationError[] }> = [];

    for (const sourceRecord of sourceRecords) {
      const targetRecord: TransformedRecord = {};

      for (const mapping of mappings) {
        const value = this.applyExpression(sourceRecord, mapping.expression, mapping.sourceField);
        this.setNestedValue(targetRecord as Record<string, unknown>, mapping.targetFieldKey, value);
      }

      const errors = this.validateRecord(targetRecord, schemaFields);

      if (errors.length === 0) {
        valid.push(targetRecord);
      } else {
        invalid.push({ record: targetRecord, errors });
      }
    }

    this.logger.log(`Transformed ${sourceRecords.length} records: ${valid.length} valid, ${invalid.length} invalid`);

    return { valid, invalid };
  }

  private getNestedValue(obj: Record<string, unknown>, path: string): unknown {
    return path.split('.').reduce<unknown>((curr, key) => {
      if (curr && typeof curr === 'object') {
        return (curr as Record<string, unknown>)[key];
      }
      return undefined;
    }, obj);
  }

  private readonly UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype', 'toString', 'valueOf', 'hasOwnProperty']);

  private setNestedValue(obj: Record<string, unknown>, path: string, value: unknown): void {
    const keys = path.split('.');
    let current = obj;
    for (let i = 0; i < keys.length - 1; i++) {
      const key = keys[i];
      if (this.UNSAFE_KEYS.has(key)) return;
      if (!Object.prototype.hasOwnProperty.call(current, key) || typeof current[key] !== 'object' || current[key] === null) {
        current[key] = Object.create(null) as Record<string, unknown>;
      }
      current = current[key] as Record<string, unknown>;
    }
    const finalKey = keys[keys.length - 1];
    if (!this.UNSAFE_KEYS.has(finalKey)) {
      current[finalKey] = value;
    }
  }

  private castValue(value: unknown, targetType: FieldType): unknown {
    if (value === null || value === undefined) return value;
    switch (targetType) {
      case FieldType.string: return String(value);
      case FieldType.number: return parseFloat(String(value));
      case FieldType.integer: return parseInt(String(value), 10);
      case FieldType.boolean:
        if (typeof value === 'boolean') return value;
        return ['true', '1', 'yes'].includes(String(value).toLowerCase());
      case FieldType.date:
      case FieldType.datetime:
        return new Date(String(value)).toISOString();
      default: return value;
    }
  }

  private applyExpression(
    record: Record<string, unknown>,
    expression: MappingExpression,
    sourceField: string,
  ): unknown {
    switch (expression.type) {
      case 'copy':
        return this.getNestedValue(record, sourceField);
      case 'constant':
        return expression.value;
      case 'concat': {
        const fields = expression.fields || [sourceField];
        const separator = expression.separator || '';
        return fields.map((f) => String(this.getNestedValue(record, f) ?? '')).join(separator);
      }
      case 'cast': {
        const raw = this.getNestedValue(record, sourceField);
        return expression.targetType ? this.castValue(raw, expression.targetType) : raw;
      }
      default:
        return this.getNestedValue(record, sourceField);
    }
  }

  private validateRecord(record: TransformedRecord, fields: SchemaField[]): ValidationError[] {
    const errors: ValidationError[] = [];

    for (const field of fields) {
      const value = this.getNestedValue(record as Record<string, unknown>, field.key);

      if (field.required && (value === null || value === undefined || value === '')) {
        errors.push({ field: field.key, message: `Field "${field.name}" is required`, value });
        continue;
      }

      if (value === null || value === undefined) continue;

      switch (field.type) {
        case FieldType.string:
          if (typeof value !== 'string') {
            errors.push({ field: field.key, message: `Field "${field.name}" must be a string`, value });
          } else {
            if (field.minLength !== undefined && value.length < field.minLength) {
              errors.push({ field: field.key, message: `Field "${field.name}" is too short`, value });
            }
            if (field.maxLength !== undefined && value.length > field.maxLength) {
              errors.push({ field: field.key, message: `Field "${field.name}" is too long`, value });
            }
          }
          break;
        case FieldType.number:
        case FieldType.integer:
          if (typeof value !== 'number' || isNaN(value as number)) {
            errors.push({ field: field.key, message: `Field "${field.name}" must be a number`, value });
          }
          break;
        case FieldType.enum:
          if (field.enumValues && !field.enumValues.includes(String(value))) {
            errors.push({ field: field.key, message: `Invalid enum value for "${field.name}"`, value });
          }
          break;
      }
    }

    return errors;
  }

  exportToCsv(records: Record<string, unknown>[]): string {
    if (records.length === 0) return '';
    const headers = Object.keys(records[0]);
    const rows = records.map((record) =>
      headers.map((h) => {
        const val = record[h];
        const str = val === null || val === undefined ? '' : String(val);
        return str.includes(',') || str.includes('"') ? `"${str.replace(/"/g, '""')}"` : str;
      }).join(','),
    );
    return [headers.join(','), ...rows].join('\n');
  }

  exportToJson(records: Record<string, unknown>[]): string {
    return JSON.stringify(records, null, 2);
  }

  exportToXml(records: Record<string, unknown>[]): string {
    const items = records.map((record) => {
      const fields = Object.entries(record)
        .map(([key, value]) => {
          const safeKey = key.replace(/[^a-zA-Z0-9_-]/g, '_');
          const safeValue = String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
          return `    <${safeKey}>${safeValue}</${safeKey}>`;
        })
        .join('\n');
      return `  <record>\n${fields}\n  </record>`;
    }).join('\n');
    return `<?xml version="1.0" encoding="UTF-8"?>\n<records>\n${items}\n</records>`;
  }
}
