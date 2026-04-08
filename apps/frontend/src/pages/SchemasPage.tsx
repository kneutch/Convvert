import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { documentTypesApi } from '../api/document-types';
import Button from '../components/ui/Button';

export default function SchemasPage() {
  const [schemas, setSchemas] = useState<unknown[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    documentTypesApi.getAll().then(setSchemas).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8 text-center text-gray-500">Loading...</div>;

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Schemas</h1>
          <p className="text-gray-500 text-sm mt-1">Define the structure of your target documents</p>
        </div>
        <Link to="/schemas/new"><Button>+ New Schema</Button></Link>
      </div>

      {schemas.length === 0 ? (
        <div className="card p-12 text-center">
          <span className="text-5xl mb-4 block">🗂️</span>
          <h2 className="text-lg font-semibold text-gray-900 mb-2">No schemas yet</h2>
          <p className="text-gray-500 text-sm mb-6">Create your first schema to define your target data structure.</p>
          <Link to="/schemas/new"><Button>Create Schema</Button></Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {(schemas as Array<Record<string, unknown>>).map((schema) => (
            <Link key={schema['id'] as string} to={`/schemas/${schema['id']}`} className="card p-5 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900">{schema['name'] as string}</h3>
                  {schema['description'] && <p className="text-sm text-gray-500 mt-0.5">{schema['description'] as string}</p>}
                </div>
                <div className="text-right text-sm text-gray-500">
                  <p>{((schema['fields'] as unknown[]) || []).length} fields</p>
                  <p className="text-xs mt-0.5">{new Date(schema['createdAt'] as string).toLocaleDateString()}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
