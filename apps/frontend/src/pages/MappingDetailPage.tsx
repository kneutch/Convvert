import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { mappingTemplatesApi } from '../api/mapping-templates';
import Button from '../components/ui/Button';
import MappingEditor from '../components/MappingEditor';
import type { FieldMapping, MappingTemplate } from '@convvert/shared';

export default function MappingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [template, setTemplate] = useState<MappingTemplate | null>(null);
  const [mappings, setMappings] = useState<FieldMapping[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!id) return;
    mappingTemplatesApi.getById(id).then((t) => {
      setTemplate(t);
      setMappings(t.mappings || []);
    }).finally(() => setLoading(false));
  }, [id]);

  const handleSave = async () => {
    if (!id) return;
    setSaving(true);
    try {
      await mappingTemplatesApi.update(id, { mappings });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!id || !confirm('Delete this mapping template?')) return;
    await mappingTemplatesApi.remove(id);
    navigate('/mappings');
  };

  if (loading) return <div className="p-8 text-center text-gray-500">Loading...</div>;
  if (!template) return <div className="p-8 text-center text-gray-500">Template not found</div>;

  const targetDocType = (template as unknown as Record<string, unknown>)['targetDocumentType'] as Record<string, unknown>;

  return (
    <div className="max-w-4xl">
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
        <Link to="/mappings" className="hover:text-gray-900">Mappings</Link>
        <span>/</span>
        <span className="text-gray-900">{template.name}</span>
      </div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{template.name}</h1>
          <p className="text-sm text-gray-500 mt-0.5">Target: {(targetDocType?.['name'] as string) || '—'}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="danger" size="sm" onClick={handleDelete}>Delete</Button>
          <Button onClick={handleSave} loading={saving}>{saved ? '✓ Saved' : 'Save'}</Button>
        </div>
      </div>

      <div className="card p-6">
        <MappingEditor
          sourceFields={mappings.map((m) => m.sourceField).filter((v, i, a) => a.indexOf(v) === i)}
          targetFields={((targetDocType?.['fields'] as unknown[]) || []) as Array<{ id: string; name: string; key: string; type: string; required: boolean; order: number }>}
          mappings={mappings}
          onChange={setMappings}
        />
      </div>
    </div>
  );
}
