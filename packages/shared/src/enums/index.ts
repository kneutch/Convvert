export enum FieldType {
  string = 'string',
  number = 'number',
  integer = 'integer',
  boolean = 'boolean',
  date = 'date',
  datetime = 'datetime',
  time = 'time',
  enum = 'enum',
  object = 'object',
  array = 'array',
}

export enum FileFormat {
  csv = 'csv',
  json = 'json',
  xml = 'xml',
  pdf = 'pdf',
}

export enum Role {
  owner = 'owner',
  admin = 'admin',
  editor = 'editor',
  operator = 'operator',
  viewer = 'viewer',
}

export enum JobStatus {
  pending = 'pending',
  processing = 'processing',
  completed = 'completed',
  failed = 'failed',
}

export enum Plan {
  free = 'free',
  pro = 'pro',
  enterprise = 'enterprise',
}
