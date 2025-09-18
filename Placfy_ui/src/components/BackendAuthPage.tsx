import React, { useState } from 'react';
import { loginBackend, LoginResponse } from '../api/auth';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { toast } from 'sonner@2.0.3';

type Props = {
  onSuccess: (user: LoginResponse) => void;
};

export function BackendAuthPage({ onSuccess }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'recruiter' | 'hr' | 'both'>('recruiter');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await loginBackend({ email, password, role });
      toast.success('Logged in');
      onSuccess(user);
    } catch (err: any) {
      toast.error(err?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <form onSubmit={onSubmit} className="w-full max-w-sm space-y-4 bg-white p-6 rounded-xl shadow">
        <div className="text-xl font-semibold">Placfy Backend Login</div>
        <Input placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Input placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <select className="border rounded px-3 py-2" value={role} onChange={(e) => setRole(e.target.value as any)}>
          <option value="recruiter">Recruiter</option>
          <option value="hr">HR</option>
          <option value="both">Both</option>
        </select>
        <Button type="submit" disabled={loading}>
          {loading ? 'Signing in...' : 'Sign in'}
        </Button>
      </form>
    </div>
  );
}


