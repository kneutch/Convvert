import React, { useState } from 'react';
import type { SchemaField } from '@convvert/shared';
import { FieldType } from '@convvert/shared';
import Button from './ui/Button';
import Input from './ui/Input';

interface Props {
  field?: Partial<SchemaField>;
  onSave: (field: Partial<SchemaField>) => void;
  onCancel: () => void;
}

const FIELD_TYPES = Object.values(FieldType);

export default function SchemaFieldEditor({ field, onSave, onCancel }: Props) {
  const [form, setForm] = useState<Partial<SchemaField>>({
    name: '',
    key: '',
    type: FieldType.string,
    required: false,
    description: '',
    ...field,
  });

  const set = (k: keyof SchemaField, v: unknown) =>
    setForm((prev) => ({ ...prev, [k]: v }));

  const handleNameChange = (name: string) => {
    const key = name.toLowerCase().replace(/[^a-z0-9_]/g, '_').replace(/^_+|_+$/g, '');
    setForm((prev) => ({ ...prev, name, key: prev.key === '' || prev.key === prev.name?.toLowerCase().replace(/[^a-z0-9_]/g, '_') ? key : prev.key }));
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <Input label="Field Name" value={form.name || ''} onChange={(e) => handleNameChange(e.target.value)} placeholder="e.g. First Name" required />
        <Input label="Field Key" value={form.key || ''} onChange={(e) => set('key', e.target.value)} placeholder="e.g. first_name" required />
      </div>
      <div>
        <label className="label">Type</label>
        <select
          className="input"
          value={form.type}
          onChange={(e) => set('type', e.target.value as FieldType)}
        >
          {FIELD_TYPES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>
      <Input label="Description" value={form.description || ''} onChange={(e) => set('description', e.target.value)} placeholder="Optional description" />
      <label className="flex items-center gap-2 cursor-pointer">
        <input type="checkbox" checked={form.required || false} onChange={(e) => set('required', e.target.checked)} className="rounded" />
        <span className="text-sm text-gray-700">Required field</span>
      </label>
      {form.type === FieldType.string && (
        <div className="grid grid-cols-2 gap-4">
          <Input label="Min Length" type="number" value={form.minLength ?? ''} onChange={(e) => set('minLength', e.target.value ? parseInt(e.target.value) : undefined)} />
          <Input label="Max Length" type="number" value={form.maxLength ?? ''} onChange={(e) => set('maxLength', e.target.value ? parseInt(e.target.value) : undefined)} />
        </div>
      )}
      {(form.type === FieldType.number || form.type === FieldType.integer) && (
        <div className="grid grid-cols-2 gap-4">
          <Input label="Minimum" type="number" value={form.minimum ?? ''} onChange={(e) => set('minimum', e.target.value ? parseFloat(e.target.value) : undefined)} />
          <Input label="Maximum" type="number" value={form.maximum ?? ''} onChange={(e) => set('maximum', e.target.value ? parseFloat(e.target.value) : undefined)} />
        </div>
      )}
      {form.type === FieldType.enum && (
        <div>
          <label className="label">Enum Values (comma-separated)</label>
          <input
            className="input"
            value={(form.enumValues || []).join(', ')}
            onChange={(e) => set('enumValues', e.target.value.split(',').map((v) => v.trim()).filter(Boolean))}
            placeholder="value1, value2, value3"
          />
        </div>
      )}
      <div className="flex justify-end gap-2 pt-2">
        <Button variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button onClick={() => onSave(form)} disabled={!form.name || !form.key}>Save Field</Button>
      </div>
    </div>
  );
}
