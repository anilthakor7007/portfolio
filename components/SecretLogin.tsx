'use client';

import { useActionState, useEffect, useRef } from 'react';
import { login } from '@/app/admin/actions';

// The only way into /admin. It opens when the owner taps the footer's
// copyright line 5 times quickly; everyone else just sees the footer.
export default function SecretLogin({ onClose }: { onClose: () => void }) {
  const [error, action, pending] = useActionState(login, null);
  const input = useRef<HTMLInputElement>(null);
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
        {error && <p className="sl-err" role="alert">{error}</p>}
        <button className="btn btn-ac" disabled={pending}>{pending ? '…' : 'Enter'}</button>
      </form>
    </div>
  );
}
