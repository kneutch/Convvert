import { FieldType, FileFormat, JobStatus, Plan, Role } from '../enums';

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  plan: Plan;
  createdAt: Date;
  updatedAt: Date;
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
  tenantId: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface SchemaField {
  id: string;
  name: string;
  key: string;
  type: FieldType;
  required: boolean;
  description?: string;
  enumValues?: string[];
  minLength?: number;
  maxLength?: number;
  minimum?: number;
  maximum?: number;
  pattern?: string;
  defaultValue?: unknown;
  order: number;
}

export interface DocumentType {
  id: string;
  name: string;
  description?: string;
  tenantId: string;
  fields: SchemaField[];
  createdAt: Date;
  updatedAt: Date;
}

export interface MappingExpression {
  type: 'copy' | 'constant' | 'concat' | 'cast';
  value?: unknown;
  fields?: string[];
  separator?: string;
  targetType?: FieldType;
}

export interface FieldMapping {
  id: string;
  sourceField: string;
  targetFieldId: string;
  targetFieldKey: string;
  expression: MappingExpression;
  order: number;
}

export interface MappingTemplate {
  id: string;
  name: string;
  description?: string;
  sourceFormatHint?: FileFormat;
  targetDocumentTypeId: string;
  tenantId: string;
  mappings: FieldMapping[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Conversion {
  id: string;
  tenantId: string;
  userId: string;
  mappingTemplateId: string;
  inputFormat: FileFormat;
  outputFormat: FileFormat;
  status: JobStatus;
  inputFileKey?: string;
  outputFileKey?: string;
  totalRecords?: number;
  validRecords?: number;
  invalidRecords?: number;
  errorLog?: ValidationError[];
  startedAt?: Date;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface ValidationError {
  field: string;
  message: string;
  value?: unknown;
}

export interface TransformedRecord {
  [key: string]: unknown;
}

export interface TransformResult {
  valid: TransformedRecord[];
  invalid: Array<{
    record: unknown;
    errors: ValidationError[];
  }>;
}

export interface ApiKey {
  id: string;
  name: string;
  keyPrefix: string;
  tenantId: string;
  createdById: string;
  isActive: boolean;
  lastUsedAt?: Date;
  expiresAt?: Date;
  createdAt: Date;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface AuthTokens {
  accessToken: string;
  expiresIn: number;
}

export interface JwtPayload {
  sub: string;
  email: string;
  tenantId: string;
  role: Role;
  iat?: number;
  exp?: number;
}
