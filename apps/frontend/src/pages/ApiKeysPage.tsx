import React, { useEffect, useState } from 'react';
import { apiKeysApi } from '../api/api-keys';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import Badge from '../components/ui/Badge';

export default function ApiKeysPage() {
  const [keys, setKeys] = useState<unknown[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [newKeyValue, setNewKeyValue] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [creating, setCreating] = useState(false);

  const load = () => apiKeysApi.getAll().then(setKeys).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const handleCreate = async () => {
    setCreating(true);
    try {
      const key = await apiKeysApi.create({ name });
      setNewKeyValue((key as Record<string, unknown>)['key'] as string);
      setName('');
      load();
    } finally {
      setCreating(false);
    }
  };

  const handleRevoke = async (id: string) => {
    await apiKeysApi.revoke(id);
    load();
  };

  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">API Keys</h1>
          <p className="text-gray-500 text-sm mt-1">Use API keys to integrate Convvert into your applications</p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>+ Create Key</Button>
      </div>

      {newKeyValue && (
        <div className="mb-6 card p-4 border-green-200 bg-green-50">
          <p className="text-sm font-semibold text-green-800 mb-1">🔑 Copy your new API key — it won't be shown again!</p>
          <code className="block text-xs bg-white p-2 rounded border border-green-200 break-all">{newKeyValue}</code>
          <Button size="sm" variant="secondary" className="mt-2" onClick={() => setNewKeyValue(null)}>Dismiss</Button>
        </div>
      )}

      <div className="card divide-y divide-gray-100">
        {loading ? (
          <div className="p-8 text-center text-gray-500">Loading...</div>
        ) : keys.length === 0 ? (
          <div className="p-8 text-center text-gray-500">No API keys yet.</div>
        ) : (
          (keys as Array<Record<string, unknown>>).map((k) => (
            <div key={k['id'] as string} className="flex items-center justify-between px-5 py-4">
              <div>
                <p className="text-sm font-medium text-gray-900">{k['name'] as string}</p>
                <p className="text-xs text-gray-500 font-mono mt-0.5">{k['keyPrefix'] as string}••••••••</p>
                {k['lastUsedAt'] && <p className="text-xs text-gray-400 mt-0.5">Last used: {new Date(k['lastUsedAt'] as string).toLocaleDateString()}</p>}
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={k['isActive'] ? 'success' : 'default'}>{k['isActive'] ? 'active' : 'revoked'}</Badge>
                {k['isActive'] && (
                  <Button size="sm" variant="danger" onClick={() => handleRevoke(k['id'] as string)}>Revoke</Button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create API Key">
        <div className="space-y-4">
          <Input label="Key Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Production integration" required />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} loading={creating} disabled={!name}>Create</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
