import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/auth.store';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';

export default function RegisterPage() {
  const { register } = useAuthStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '', firstName: '', lastName: '', tenantName: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k: string, v: string) => setForm((p) => ({ ...p, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form);
      navigate('/dashboard');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Registration failed';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h2 className="text-2xl font-bold text-gray-900">Create your account</h2>
      <p className="text-sm text-gray-500">Start converting data for free</p>
      {error && <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">{error}</p>}
      <div className="grid grid-cols-2 gap-3">
        <Input label="First name" value={form.firstName} onChange={(e) => set('firstName', e.target.value)} required />
        <Input label="Last name" value={form.lastName} onChange={(e) => set('lastName', e.target.value)} required />
      </div>
      <Input label="Work email" type="email" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="you@company.com" required />
      <Input label="Company / Organization" value={form.tenantName} onChange={(e) => set('tenantName', e.target.value)} placeholder="Acme Corp" required />
      <Input label="Password" type="password" value={form.password} onChange={(e) => set('password', e.target.value)} placeholder="Min. 8 characters" required minLength={8} />
      <Button type="submit" loading={loading} className="w-full">Create account</Button>
      <p className="text-center text-sm text-gray-500">
        Already have an account?{' '}
        <Link to="/login" className="text-brand-600 hover:underline font-medium">Sign in</Link>
      </p>
    </form>
  );
}
