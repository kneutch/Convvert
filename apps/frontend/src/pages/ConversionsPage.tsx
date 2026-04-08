import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { conversionsApi } from '../api/conversions';
import Badge from '../components/ui/Badge';

const statusVariant = (status: string): 'success' | 'danger' | 'warning' | 'default' => {
  if (status === 'completed') return 'success';
  if (status === 'failed') return 'danger';
  if (status === 'processing') return 'warning';
  return 'default';
};

export default function ConversionsPage() {
  const [conversions, setConversions] = useState<unknown[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    conversionsApi.getAll().then(setConversions).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8 text-center text-gray-500">Loading...</div>;

  return (
    <div className="max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Conversions</h1>
          <p className="text-gray-500 text-sm mt-1">History of all your data conversions</p>
        </div>
        <Link to="/convert" className="btn-primary text-sm px-4 py-2 rounded-lg">+ New Conversion</Link>
      </div>

      {conversions.length === 0 ? (
        <div className="card p-12 text-center">
          <span className="text-5xl mb-4 block">📋</span>
          <h2 className="text-lg font-semibold text-gray-900 mb-2">No conversions yet</h2>
          <p className="text-gray-500 text-sm mb-6">Upload a file to start your first conversion.</p>
          <Link to="/convert" className="btn-primary text-sm px-4 py-2 rounded-lg">Start Converting</Link>
        </div>
      ) : (
        <div className="card divide-y divide-gray-100">
          {(conversions as Array<Record<string, unknown>>).map((c) => (
            <Link key={c['id'] as string} to={`/conversions/${c['id']}`} className="flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-center gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {((c['mappingTemplate'] as Record<string, unknown>)?.['name'] as string) || 'Unknown template'}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {(c['inputFormat'] as string)?.toUpperCase()} → {(c['outputFormat'] as string)?.toUpperCase()} · {new Date(c['createdAt'] as string).toLocaleString()}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {c['totalRecords'] !== null && (
                  <span className="text-xs text-gray-500">{c['validRecords'] as number}/{c['totalRecords'] as number} valid</span>
                )}
                <Badge variant={statusVariant(c['status'] as string)}>{c['status'] as string}</Badge>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
