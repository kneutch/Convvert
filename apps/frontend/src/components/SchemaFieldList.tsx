import React, { useState } from 'react';
import type { SchemaField } from '@convvert/shared';
import Badge from './ui/Badge';
import Button from './ui/Button';
import Modal from './ui/Modal';
import SchemaFieldEditor from './SchemaFieldEditor';

interface Props {
  fields: SchemaField[];
  onChange: (fields: SchemaField[]) => void;
  readOnly?: boolean;
}

export default function SchemaFieldList({ fields, onChange, readOnly }: Props) {
  const [editingField, setEditingField] = useState<SchemaField | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  const handleAdd = (field: Partial<SchemaField>) => {
    onChange([...fields, { ...field, id: `new-${Date.now()}`, order: fields.length } as SchemaField]);
    setIsAdding(false);
  };

  const handleEdit = (field: Partial<SchemaField>) => {
    if (!editingField) return;
    onChange(fields.map((f) => (f.id === editingField.id ? { ...f, ...field } : f)));
    setEditingField(null);
  };

  const handleDelete = (id: string) => {
    onChange(fields.filter((f) => f.id !== id));
  };

  const moveField = (idx: number, dir: 1 | -1) => {
    const newFields = [...fields];
    const [removed] = newFields.splice(idx, 1);
    newFields.splice(idx + dir, 0, removed);
    onChange(newFields.map((f, i) => ({ ...f, order: i })));
  };

  return (
    <div>
      <div className="space-y-2">
        {fields.length === 0 && (
          <p className="text-gray-500 text-sm py-4 text-center">No fields yet. Add your first field.</p>
        )}
        {fields.map((field, idx) => (
          <div key={field.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
            <div className="flex flex-col gap-0.5">
              <button onClick={() => moveField(idx, -1)} disabled={idx === 0} className="text-xs text-gray-400 hover:text-gray-600 disabled:opacity-30">▲</button>
              <button onClick={() => moveField(idx, 1)} disabled={idx === fields.length - 1} className="text-xs text-gray-400 hover:text-gray-600 disabled:opacity-30">▼</button>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-medium text-sm text-gray-900">{field.name}</span>
                <span className="text-xs text-gray-500 font-mono">{field.key}</span>
                <Badge variant="info">{field.type}</Badge>
                {field.required && <Badge variant="danger">required</Badge>}
              </div>
              {field.description && <p className="text-xs text-gray-500 mt-0.5">{field.description}</p>}
            </div>
            {!readOnly && (
              <div className="flex gap-1">
                <Button size="sm" variant="ghost" onClick={() => setEditingField(field)}>Edit</Button>
                <Button size="sm" variant="ghost" onClick={() => handleDelete(field.id)}>✕</Button>
              </div>
            )}
          </div>
        ))}
      </div>

      {!readOnly && (
        <Button variant="secondary" size="sm" className="mt-3" onClick={() => setIsAdding(true)}>
          + Add Field
        </Button>
      )}

      <Modal open={isAdding} onClose={() => setIsAdding(false)} title="Add Field" size="lg">
        <SchemaFieldEditor onSave={handleAdd} onCancel={() => setIsAdding(false)} />
      </Modal>

      <Modal open={!!editingField} onClose={() => setEditingField(null)} title="Edit Field" size="lg">
        {editingField && (
          <SchemaFieldEditor field={editingField} onSave={handleEdit} onCancel={() => setEditingField(null)} />
        )}
      </Modal>
    </div>
  );
}
