import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { conversionsApi } from '../api/conversions';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';

const statusVariant = (status: string): 'success' | 'danger' | 'warning' | 'default' => {
  if (status === 'completed') return 'success';
  if (status === 'failed') return 'danger';
  if (status === 'processing') return 'warning';
  return 'default';
};

export default function ConversionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [conversion, setConversion] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  const load = useCallback(() => {
    if (!id) return;
    conversionsApi.getById(id).then((c) => setConversion(c as unknown as Record<string, unknown>)).finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    load();
    const interval = setInterval(() => {
      if (conversion?.status === 'pending' || conversion?.status === 'processing') load();
    }, 3000);
    return () => clearInterval(interval);
  }, [load, conversion?.status]);

  const handleDownload = async () => {
    if (!id) return;
    setDownloading(true);
    try {
      const blob = await conversionsApi.download(id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `output-${id}.${conversion?.outputFormat}`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setDownloading(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-gray-500">Loading...</div>;
  if (!conversion) return <div className="p-8 text-center text-gray-500">Conversion not found</div>;

  const template = conversion['mappingTemplate'] as Record<string, unknown>;
  const errorLog = conversion['errorLog'] as Array<Record<string, unknown>> | null;

  return (
    <div className="max-w-3xl">
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
        <Link to="/conversions" className="hover:text-gray-900">Conversions</Link>
        <span>/</span>
        <span className="text-gray-900 truncate">{id}</span>
      </div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Conversion Details</h1>
        {conversion['status'] === 'completed' && (
          <Button onClick={handleDownload} loading={downloading}>⬇ Download Output</Button>
        )}
      </div>

      <div className="card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-500">Status</span>
          <Badge variant={statusVariant(conversion['status'] as string)}>{conversion['status'] as string}</Badge>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-500">Template</span>
          <span className="text-sm font-medium">{(template?.['name'] as string) || '—'}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-500">Format</span>
          <span className="text-sm font-medium">{(conversion['inputFormat'] as string)?.toUpperCase()} → {(conversion['outputFormat'] as string)?.toUpperCase()}</span>
        </div>
        {conversion['totalRecords'] !== null && (
          <>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">Total Records</span>
              <span className="text-sm font-medium">{conversion['totalRecords'] as number}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">Valid / Invalid</span>
              <span className="text-sm font-medium">
                <span className="text-green-600">{conversion['validRecords'] as number} valid</span>
                {' / '}
                <span className="text-red-600">{conversion['invalidRecords'] as number} invalid</span>
              </span>
            </div>
          </>
        )}
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-500">Created</span>
          <span className="text-sm">{new Date(conversion['createdAt'] as string).toLocaleString()}</span>
        </div>
        {conversion['completedAt'] && (
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">Completed</span>
            <span className="text-sm">{new Date(conversion['completedAt'] as string).toLocaleString()}</span>
          </div>
        )}
      </div>

      {errorLog && errorLog.length > 0 && (
        <div className="card p-6 mt-4">
          <h3 className="font-semibold text-gray-900 mb-3">Validation Errors (sample)</h3>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {errorLog.slice(0, 20).map((e, i) => (
              <div key={i} className="text-xs text-red-600 bg-red-50 px-3 py-2 rounded">
                {JSON.stringify(e)}
              </div>
            ))}
          </div>
        </div>
      )}

      {(conversion['status'] === 'pending' || conversion['status'] === 'processing') && (
        <div className="mt-4 text-center text-sm text-gray-500">
          <div className="animate-spin inline-block w-4 h-4 border-2 border-brand-500 border-t-transparent rounded-full mr-2" />
          Processing… auto-refreshing every 3 seconds
        </div>
      )}
    </div>
  );
}
