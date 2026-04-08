import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { mappingTemplatesApi } from '../api/mapping-templates';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';

export default function MappingsPage() {
  const [templates, setTemplates] = useState<unknown[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    mappingTemplatesApi.getAll().then(setTemplates).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8 text-center text-gray-500">Loading...</div>;

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mapping Templates</h1>
          <p className="text-gray-500 text-sm mt-1">Define how source fields map to your schemas</p>
        </div>
        <Link to="/mappings/new"><Button>+ New Mapping</Button></Link>
      </div>

      {templates.length === 0 ? (
        <div className="card p-12 text-center">
          <span className="text-5xl mb-4 block">🔗</span>
          <h2 className="text-lg font-semibold text-gray-900 mb-2">No mapping templates yet</h2>
          <p className="text-gray-500 text-sm mb-6">Create a mapping template to connect source data to a schema.</p>
          <Link to="/mappings/new"><Button>Create Mapping</Button></Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {(templates as Array<Record<string, unknown>>).map((t) => (
            <Link key={t['id'] as string} to={`/mappings/${t['id']}`} className="card p-5 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900">{t['name'] as string}</h3>
                  {t['description'] && <p className="text-sm text-gray-500 mt-0.5">{t['description'] as string}</p>}
                  <p className="text-xs text-gray-400 mt-1">Target: {((t['targetDocumentType'] as Record<string, unknown>)?.['name'] as string) || '—'}</p>
                </div>
                <div className="text-right text-sm text-gray-500">
                  {t['sourceFormatHint'] && <Badge variant="info">{t['sourceFormatHint'] as string}</Badge>}
                  <p className="text-xs mt-1">{new Date(t['createdAt'] as string).toLocaleDateString()}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
