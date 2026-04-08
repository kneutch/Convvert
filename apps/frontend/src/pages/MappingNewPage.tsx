import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { mappingTemplatesApi } from '../api/mapping-templates';
import { documentTypesApi } from '../api/document-types';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import type { DocumentType, SchemaField, FieldMapping } from '@convvert/shared';
import MappingEditor from '../components/MappingEditor';

export default function MappingNewPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [targetDocTypeId, setTargetDocTypeId] = useState('');
  const [docTypes, setDocTypes] = useState<DocumentType[]>([]);
  const [sourceFields, setSourceFields] = useState<string>('');
  const [mappings, setMappings] = useState<FieldMapping[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    documentTypesApi.getAll().then((dt) => setDocTypes(dt));
  }, []);

  const selectedDocType = docTypes.find((d) => d.id === targetDocTypeId);
  const parsedSourceFields = sourceFields.split(',').map((f) => f.trim()).filter(Boolean);

  const handleSubmit = async () => {
    setError('');
    setLoading(true);
    try {
      const template = await mappingTemplatesApi.create({
        name,
        description,
        targetDocumentTypeId: targetDocTypeId,
        mappings: mappings.map((m) => ({
          sourceField: m.sourceField,
          targetFieldId: m.targetFieldId,
          targetFieldKey: m.targetFieldKey,
          expression: m.expression,
          order: m.order,
        })),
      });
      navigate(`/mappings/${(template as Record<string, unknown>)['id']}`);
    } catch {
      setError('Failed to create mapping template');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">New Mapping Template</h1>

      {error && <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg mb-4">{error}</p>}

      {step === 1 && (
        <div className="card p-6 space-y-4">
          <h2 className="font-semibold text-gray-900">Step 1: Template Details</h2>
          <Input label="Template Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. CSV to Customer" required />
          <div>
            <label className="label">Description</label>
            <textarea className="input" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Optional" />
          </div>
          <div>
            <label className="label">Target Schema</label>
            <select className="input" value={targetDocTypeId} onChange={(e) => setTargetDocTypeId(e.target.value)}>
              <option value="">Select a schema…</option>
              {docTypes.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Source Fields (comma-separated for preview)</label>
            <input className="input" value={sourceFields} onChange={(e) => setSourceFields(e.target.value)} placeholder="first_name, last_name, email, age" />
            <p className="text-xs text-gray-500 mt-1">Enter the field names from your source file to create mappings</p>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => navigate('/mappings')}>Cancel</Button>
            <Button onClick={() => setStep(2)} disabled={!name || !targetDocTypeId}>Next: Define Mappings →</Button>
          </div>
        </div>
      )}

      {step === 2 && selectedDocType && (
        <div className="card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Step 2: Field Mappings</h2>
            <button onClick={() => setStep(1)} className="text-sm text-brand-600 hover:underline">← Back</button>
          </div>
          <MappingEditor
            sourceFields={parsedSourceFields}
            targetFields={selectedDocType.fields || []}
            mappings={mappings}
            onChange={setMappings}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setStep(1)}>Back</Button>
            <Button onClick={handleSubmit} loading={loading} disabled={!name}>Create Template</Button>
          </div>
        </div>
      )}
    </div>
  );
}
