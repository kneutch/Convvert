import { FieldMapping, SchemaField, TransformResult, TransformedRecord, ValidationError, FieldType, MappingExpression } from '@convvert/shared';

function getNestedValue(obj: Record<string, unknown>, path: string): unknown {
  return path.split('.').reduce<unknown>((curr, key) => {
    if (curr && typeof curr === 'object') {
      return (curr as Record<string, unknown>)[key];
    }
    return undefined;
  }, obj);
}

const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype', 'toString', 'valueOf', 'hasOwnProperty']);

function setNestedValue(obj: Record<string, unknown>, path: string, value: unknown): void {
  const keys = path.split('.');
  let current = obj;
  for (let i = 0; i < keys.length - 1; i++) {
    const key = keys[i];
    if (UNSAFE_KEYS.has(key)) return;
    if (!Object.prototype.hasOwnProperty.call(current, key) || typeof current[key] !== 'object' || current[key] === null) {
      current[key] = Object.create(null) as Record<string, unknown>;
    }
    current = current[key] as Record<string, unknown>;
  }
  const finalKey = keys[keys.length - 1];
  if (!UNSAFE_KEYS.has(finalKey)) {
    current[finalKey] = value;
  }
}

function castValue(value: unknown, targetType: FieldType): unknown {
  if (value === null || value === undefined) return value;

  switch (targetType) {
    case FieldType.string:
      return String(value);
    case FieldType.number:
      return parseFloat(String(value));
    case FieldType.integer:
      return parseInt(String(value), 10);
    case FieldType.boolean:
      if (typeof value === 'boolean') return value;
      return ['true', '1', 'yes'].includes(String(value).toLowerCase());
    case FieldType.date:
    case FieldType.datetime:
      return new Date(String(value)).toISOString();
    default:
      return value;
  }
}

function applyExpression(
  record: Record<string, unknown>,
  expression: MappingExpression,
  sourceField: string,
): unknown {
  switch (expression.type) {
    case 'copy':
      return getNestedValue(record, sourceField);
    case 'constant':
      return expression.value;
    case 'concat': {
      const fields = expression.fields || [sourceField];
      const separator = expression.separator || '';
      return fields.map((f) => String(getNestedValue(record, f) ?? '')).join(separator);
    }
    case 'cast': {
      const raw = getNestedValue(record, sourceField);
      return expression.targetType ? castValue(raw, expression.targetType) : raw;
    }
    default:
      return getNestedValue(record, sourceField);
  }
}

function validateRecord(
  record: TransformedRecord,
  fields: SchemaField[],
): ValidationError[] {
  const errors: ValidationError[] = [];

  for (const field of fields) {
    const value = getNestedValue(record as Record<string, unknown>, field.key);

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
            errors.push({ field: field.key, message: `Field "${field.name}" is too short (min ${field.minLength})`, value });
          }
          if (field.maxLength !== undefined && value.length > field.maxLength) {
            errors.push({ field: field.key, message: `Field "${field.name}" is too long (max ${field.maxLength})`, value });
          }
          if (field.pattern && !new RegExp(field.pattern).test(value)) {
            errors.push({ field: field.key, message: `Field "${field.name}" does not match pattern`, value });
          }
        }
        break;
      case FieldType.number:
      case FieldType.integer:
        if (typeof value !== 'number' || isNaN(value as number)) {
          errors.push({ field: field.key, message: `Field "${field.name}" must be a number`, value });
        } else {
          if (field.minimum !== undefined && (value as number) < field.minimum) {
            errors.push({ field: field.key, message: `Field "${field.name}" is below minimum (${field.minimum})`, value });
          }
          if (field.maximum !== undefined && (value as number) > field.maximum) {
            errors.push({ field: field.key, message: `Field "${field.name}" exceeds maximum (${field.maximum})`, value });
          }
        }
        break;
      case FieldType.boolean:
        if (typeof value !== 'boolean') {
          errors.push({ field: field.key, message: `Field "${field.name}" must be a boolean`, value });
        }
        break;
      case FieldType.enum:
        if (field.enumValues && !field.enumValues.includes(String(value))) {
          errors.push({ field: field.key, message: `Field "${field.name}" must be one of: ${field.enumValues.join(', ')}`, value });
        }
        break;
    }
  }

  return errors;
}

export function transformRecords(
  sourceRecords: Record<string, unknown>[],
  mappings: FieldMapping[],
  schemaFields: SchemaField[],
): TransformResult {
  const valid: TransformedRecord[] = [];
  const invalid: Array<{ record: unknown; errors: ValidationError[] }> = [];

  for (const sourceRecord of sourceRecords) {
    const targetRecord: TransformedRecord = {};

    for (const mapping of mappings) {
      const value = applyExpression(sourceRecord, mapping.expression, mapping.sourceField);
      setNestedValue(targetRecord as Record<string, unknown>, mapping.targetFieldKey, value);
    }

    const errors = validateRecord(targetRecord, schemaFields);

    if (errors.length === 0) {
      valid.push(targetRecord);
    } else {
      invalid.push({ record: targetRecord, errors });
    }
  }

  return { valid, invalid };
}
