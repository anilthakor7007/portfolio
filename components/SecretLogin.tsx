'use client';

import { useActionState, useEffect, useRef } from 'react';
import { login } from '@/app/admin/actions';

const TIMEOUT_MS = 15000;

// Calls the sign-in on the server, but never waits forever and never throws:
// any failure comes back as a message the box can show.
async function signIn(prev: string | null, form: FormData): Promise<string | null> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<string>((resolve) => {
    timer = setTimeout(() => resolve('The server took too long to answer. Please try again.'), TIMEOUT_MS);
  });
  try {
    return await Promise.race([login(prev, form), timeout]);
  } catch {
    return 'Sign-in failed on the server. Please try again in a minute.';
  } finally {
    clearTimeout(timer);
  }
}

// The only way into /admin. It opens when the owner taps the footer's
// copyright line 5 times quickly; everyone else just sees the footer.
export default function SecretLogin({ onClose }: { onClose: () => void }) {
  const [state, action, pending] = useActionState(signIn, null);
  const input = useRef<HTMLInputElement>(null);
  const ok = state === 'ok';
  useEffect(() => {
    // A full page load, so the browser sends the new sign-in cookie with the request.
    if (ok) window.location.assign('/admin');
  }, [ok]);
  useEffect(() => {
    input.current?.focus();
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onClose]);
  return (
    <div className="sl-wrap" onClick={onClose}>
      <form action={action} className="sl-box glass" onClick={(e) => e.stopPropagation()}>
        <input ref={input} name="password" type="password" aria-label="Password" autoComplete="current-password" required />
        {state && !ok && <p className="sl-err" role="alert">{state}</p>}
        <button className="btn btn-ac" disabled={pending || ok}>{pending ? 'Checking…' : ok ? 'Opening…' : 'Enter'}</button>
      </form>
    </div>
  );
}
