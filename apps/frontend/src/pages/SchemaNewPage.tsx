import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { documentTypesApi } from '../api/document-types';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import SchemaFieldList from '../components/SchemaFieldList';
import type { SchemaField } from '@convvert/shared';

export default function SchemaNewPage() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [fields, setFields] = useState<SchemaField[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const dt = await documentTypesApi.create({ name, description });
      if (fields.length > 0) {
        await documentTypesApi.upsertFields(dt.id, fields);
      }
      navigate(`/schemas/${dt.id}`);
    } catch {
      setError('Failed to create schema');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">New Schema</h1>
      <form onSubmit={handleSubmit} className="space-y-6">
        {error && <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">{error}</p>}
        <div className="card p-6 space-y-4">
          <h2 className="font-semibold text-gray-900">Details</h2>
          <Input label="Schema Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Customer Record" required />
          <div>
            <label className="label">Description</label>
            <textarea className="input" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Optional description" />
          </div>
        </div>
        <div className="card p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Fields</h2>
          <SchemaFieldList fields={fields} onChange={setFields} />
        </div>
        <div className="flex justify-end gap-3">
          <Button type="button" variant="secondary" onClick={() => navigate('/schemas')}>Cancel</Button>
          <Button type="submit" loading={loading} disabled={!name}>Create Schema</Button>
        </div>
      </form>
    </div>
  );
}
