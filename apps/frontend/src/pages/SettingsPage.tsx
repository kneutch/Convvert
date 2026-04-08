import React, { useState } from 'react';
import { useAuthStore } from '../store/auth.store';
import { tenantsApi } from '../api/tenants';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

export default function SettingsPage() {
  const { user } = useAuthStore();
  const [name, setName] = useState(user?.tenant?.name || '');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await tenantsApi.update({ name });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Settings</h1>
      <div className="card p-6 space-y-4">
        <h2 className="font-semibold text-gray-900">Organization</h2>
        <Input label="Organization Name" value={name} onChange={(e) => setName(e.target.value)} />
        <div>
          <label className="label">Plan</label>
          <p className="text-sm font-medium text-gray-900 capitalize">{user?.tenant?.plan || 'free'}</p>
        </div>
        <Button onClick={handleSave} loading={saving}>{saved ? '✓ Saved' : 'Save Changes'}</Button>
      </div>

      <div className="card p-6 mt-4 space-y-2">
        <h2 className="font-semibold text-gray-900">Account</h2>
        <div className="text-sm text-gray-600">
          <p><span className="font-medium">Name:</span> {user?.firstName} {user?.lastName}</p>
          <p><span className="font-medium">Email:</span> {user?.email}</p>
          <p><span className="font-medium">Role:</span> <span className="capitalize">{user?.role}</span></p>
        </div>
      </div>
    </div>
  );
}
