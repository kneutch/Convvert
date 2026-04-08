import { z } from 'zod';
import { FieldType, FileFormat, JobStatus, Plan, Role } from '../enums';

export const FieldTypeSchema = z.nativeEnum(FieldType);
export const FileFormatSchema = z.nativeEnum(FileFormat);
export const RoleSchema = z.nativeEnum(Role);
export const JobStatusSchema = z.nativeEnum(JobStatus);
export const PlanSchema = z.nativeEnum(Plan);

export const SchemaFieldSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1).max(100),
  key: z.string().min(1).max(100).regex(/^[a-zA-Z_][a-zA-Z0-9_.]*$/, 'Key must be a valid identifier'),
  type: FieldTypeSchema,
  required: z.boolean().default(false),
  description: z.string().optional(),
  enumValues: z.array(z.string()).optional(),
  minLength: z.number().int().nonnegative().optional(),
  maxLength: z.number().int().positive().optional(),
  minimum: z.number().optional(),
  maximum: z.number().optional(),
  pattern: z.string().optional(),
  defaultValue: z.unknown().optional(),
  order: z.number().int().nonnegative().default(0),
});

export const MappingExpressionSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('copy') }),
  z.object({ type: z.literal('constant'), value: z.unknown() }),
  z.object({
    type: z.literal('concat'),
    fields: z.array(z.string()).min(1),
    separator: z.string().default(''),
  }),
  z.object({
    type: z.literal('cast'),
    targetType: FieldTypeSchema,
  }),
]);

export const FieldMappingSchema = z.object({
  id: z.string().optional(),
  sourceField: z.string().min(1),
  targetFieldId: z.string().min(1),
  targetFieldKey: z.string().min(1),
  expression: MappingExpressionSchema,
  order: z.number().int().nonnegative().default(0),
});

export const RegisterSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(100),
  tenantName: z.string().min(1).max(200),
});

export const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const CreateDocumentTypeSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().optional(),
  fields: z.array(SchemaFieldSchema).default([]),
});

export const CreateMappingTemplateSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().optional(),
  sourceFormatHint: FileFormatSchema.optional(),
  targetDocumentTypeId: z.string().min(1),
  mappings: z.array(FieldMappingSchema).default([]),
});

export const CreateConversionSchema = z.object({
  mappingTemplateId: z.string().min(1),
  outputFormat: FileFormatSchema,
});

export const InviteUserSchema = z.object({
  email: z.string().email(),
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(100),
  role: RoleSchema,
});

export const CreateApiKeySchema = z.object({
  name: z.string().min(1).max(100),
  expiresAt: z.string().datetime().optional(),
});

export type SchemaFieldInput = z.infer<typeof SchemaFieldSchema>;
export type MappingExpressionInput = z.infer<typeof MappingExpressionSchema>;
export type FieldMappingInput = z.infer<typeof FieldMappingSchema>;
export type RegisterInput = z.infer<typeof RegisterSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;
export type CreateDocumentTypeInput = z.infer<typeof CreateDocumentTypeSchema>;
export type CreateMappingTemplateInput = z.infer<typeof CreateMappingTemplateSchema>;
export type CreateConversionInput = z.infer<typeof CreateConversionSchema>;
export type InviteUserInput = z.infer<typeof InviteUserSchema>;
export type CreateApiKeyInput = z.infer<typeof CreateApiKeySchema>;
