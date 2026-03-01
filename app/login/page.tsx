'use client';

import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'admin' | 'analista'>('analista');
  const router = useRouter();

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    localStorage.setItem('viveza_user', JSON.stringify({ email, role }));
    router.push('/');
  }

  return (
    <main className="mx-auto mt-24 max-w-md card">
      <h1 className="mb-4 text-2xl font-bold">Acesso Viveza Pricing</h1>
      <form onSubmit={onSubmit} className="space-y-3">
        <input className="input" placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <select className="input" value={role} onChange={(e) => setRole(e.target.value as 'admin' | 'analista')}>
          <option value="analista">Analista</option>
          <option value="admin">Admin</option>
        </select>
        <button className="btn-primary w-full" type="submit">Entrar</button>
      </form>
    </main>
  );
}
