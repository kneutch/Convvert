import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { tenantsApi } from '../api/tenants';
import { useAuthStore } from '../store/auth.store';
import Badge from '../components/ui/Badge';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<{ conversions: number; documentTypes: number; users: number; recentConversions: unknown[] } | null>(null);

  useEffect(() => {
    tenantsApi.getStats().then(setStats).catch(() => {});
  }, []);

  const statusVariant = (status: string) => {
    if (status === 'completed') return 'success';
    if (status === 'failed') return 'danger';
    if (status === 'processing') return 'warning';
    return 'default';
  };

  return (
    <div className="max-w-5xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">
        Welcome back, {user?.firstName}! 👋
      </h1>
      <p className="text-gray-500 mb-8">Here's what's happening in {user?.tenant?.name}</p>

      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Total Conversions', value: stats?.conversions ?? '—', to: '/conversions', icon: '📋' },
          { label: 'Document Types', value: stats?.documentTypes ?? '—', to: '/schemas', icon: '🗂️' },
          { label: 'Team Members', value: stats?.users ?? '—', to: '/team', icon: '👥' },
        ].map((s) => (
          <Link key={s.label} to={s.to} className="card p-5 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-2">
              <span className="text-2xl">{s.icon}</span>
            </div>
            <p className="text-3xl font-bold text-gray-900">{s.value}</p>
            <p className="text-sm text-gray-500 mt-1">{s.label}</p>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="card p-5">
          <h2 className="font-semibold text-gray-900 mb-4">Recent Conversions</h2>
          {stats?.recentConversions?.length ? (
            <div className="space-y-3">
              {(stats.recentConversions as Array<Record<string, unknown>>).map((c) => (
                <Link key={c['id'] as string} to={`/conversions/${c['id']}`} className="flex items-center justify-between hover:bg-gray-50 -mx-2 px-2 py-1 rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{(c['mappingTemplate'] as Record<string, unknown>)?.['name'] as string}</p>
                    <p className="text-xs text-gray-500">{new Date(c['createdAt'] as string).toLocaleDateString()}</p>
                  </div>
                  <Badge variant={statusVariant(c['status'] as string) as 'default' | 'success' | 'warning' | 'danger'}>{c['status'] as string}</Badge>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500">No conversions yet. <Link to="/convert" className="text-brand-600 hover:underline">Start one →</Link></p>
          )}
        </div>

        <div className="card p-5">
          <h2 className="font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="space-y-2">
            {[
              { to: '/convert', label: '⚡ Start a conversion', desc: 'Upload a file and convert it' },
              { to: '/schemas/new', label: '🗂️ Create a schema', desc: 'Define your target data structure' },
              { to: '/mappings/new', label: '🔗 Create a mapping', desc: 'Map source fields to a schema' },
              { to: '/api-keys', label: '🔑 Generate API key', desc: 'Integrate via our REST API' },
            ].map((a) => (
              <Link key={a.to} to={a.to} className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                <div>
                  <p className="text-sm font-medium text-gray-900">{a.label}</p>
                  <p className="text-xs text-gray-500">{a.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
