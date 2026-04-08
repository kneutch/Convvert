import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { documentTypesApi } from '../api/document-types';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import SchemaFieldList from '../components/SchemaFieldList';
import type { SchemaField, DocumentType } from '@convvert/shared';

export default function SchemaDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [schema, setSchema] = useState<DocumentType | null>(null);
  const [fields, setFields] = useState<SchemaField[]>([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!id) return;
    documentTypesApi.getById(id).then((dt) => {
      setSchema(dt);
      setFields(dt.fields);
      setName(dt.name);
      setDescription(dt.description || '');
    }).finally(() => setLoading(false));
  }, [id]);

  const handleSave = async () => {
    if (!id) return;
    setSaving(true);
    try {
      await documentTypesApi.update(id, { name, description });
      await documentTypesApi.upsertFields(id, fields);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!id || !confirm('Delete this schema? This cannot be undone.')) return;
    await documentTypesApi.remove(id);
    navigate('/schemas');
  };

  if (loading) return <div className="p-8 text-center text-gray-500">Loading...</div>;
  if (!schema) return <div className="p-8 text-center text-gray-500">Schema not found</div>;

  return (
    <div className="max-w-3xl">
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
        <Link to="/schemas" className="hover:text-gray-900">Schemas</Link>
        <span>/</span>
        <span className="text-gray-900">{schema.name}</span>
      </div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{schema.name}</h1>
        <div className="flex gap-2">
          <Button variant="danger" size="sm" onClick={handleDelete}>Delete</Button>
          <Button onClick={handleSave} loading={saving}>{saved ? '✓ Saved' : 'Save changes'}</Button>
        </div>
      </div>

      <div className="space-y-6">
        <div className="card p-6 space-y-4">
          <h2 className="font-semibold text-gray-900">Details</h2>
          <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} />
          <div>
            <label className="label">Description</label>
            <textarea className="input" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
        </div>
        <div className="card p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Fields ({fields.length})</h2>
          <SchemaFieldList fields={fields} onChange={setFields} />
        </div>
      </div>
    </div>
  );
}
