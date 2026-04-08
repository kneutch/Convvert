import React, { useEffect, useState } from 'react';
import { usersApi } from '../api/users';
import { useAuthStore } from '../store/auth.store';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import Badge from '../components/ui/Badge';
import { Role } from '@convvert/shared';

const ROLES = Object.values(Role);

export default function TeamPage() {
  const { user } = useAuthStore();
  const [users, setUsers] = useState<unknown[]>([]);
  const [loading, setLoading] = useState(true);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [form, setForm] = useState({ email: '', firstName: '', lastName: '', role: Role.viewer });
  const [inviting, setInviting] = useState(false);
  const [error, setError] = useState('');

  const load = () => usersApi.getAll().then(setUsers).finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInviting(true);
    try {
      await usersApi.invite(form);
      setInviteOpen(false);
      setForm({ email: '', firstName: '', lastName: '', role: Role.viewer });
      load();
    } catch {
      setError('Failed to invite user. Email may already be registered.');
    } finally {
      setInviting(false);
    }
  };

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Team</h1>
          <p className="text-gray-500 text-sm mt-1">Manage your organization's members</p>
        </div>
        {(user?.role === 'owner' || user?.role === 'admin') && (
          <Button onClick={() => setInviteOpen(true)}>+ Invite Member</Button>
        )}
      </div>

      <div className="card divide-y divide-gray-100">
        {loading ? (
          <div className="p-8 text-center text-gray-500">Loading...</div>
        ) : (
          (users as Array<Record<string, unknown>>).map((u) => (
            <div key={u['id'] as string} className="flex items-center justify-between px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-semibold text-sm">
                  {(u['firstName'] as string)?.[0]}{(u['lastName'] as string)?.[0]}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{u['firstName'] as string} {u['lastName'] as string}</p>
                  <p className="text-xs text-gray-500">{u['email'] as string}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={u['isActive'] ? 'success' : 'default'}>{u['isActive'] ? 'active' : 'inactive'}</Badge>
                <Badge variant="info" className="capitalize">{u['role'] as string}</Badge>
              </div>
            </div>
          ))
        )}
      </div>

      <Modal open={inviteOpen} onClose={() => setInviteOpen(false)} title="Invite Team Member">
        <form onSubmit={handleInvite} className="space-y-4">
          {error && <p className="text-sm text-red-600 bg-red-50 p-3 rounded">{error}</p>}
          <div className="grid grid-cols-2 gap-3">
            <Input label="First Name" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} required />
            <Input label="Last Name" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} required />
          </div>
          <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          <div>
            <label className="label">Role</label>
            <select className="input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as Role })}>
              {ROLES.filter((r) => r !== Role.owner).map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setInviteOpen(false)}>Cancel</Button>
            <Button type="submit" loading={inviting}>Send Invite</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
