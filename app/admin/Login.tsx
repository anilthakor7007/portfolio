'use client';

import { useActionState } from 'react';
import { login } from './actions';

export default function Login() {
  const [error, action, pending] = useActionState(login, null);
  return (
    <main className="adm adm-center">
      <form action={action} className="adm-box">
        <h1>Sign in</h1>
        <label htmlFor="pw">Password</label>
        <input id="pw" name="password" type="password" autoComplete="current-password" required autoFocus />
        {error && <p className="adm-err" role="alert">{error}</p>}
        <button className="adm-btn" disabled={pending}>{pending ? 'Checking…' : 'Sign in'}</button>
      </form>
    </main>
  );
}
