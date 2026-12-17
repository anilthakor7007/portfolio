'use client';

import { useTransition } from 'react';
import { removeMessage, setRead } from './actions';

export type Msg = { id: string; name: string; email: string; vibe: string; message: string; at: string; read: boolean };

export default function Messages({ items }: { items: Msg[] }) {
  const [pending, start] = useTransition();
  const unread = items.filter((m) => !m.read).length;
  return (
    <section className="adm-section">
      <h2>Contact messages {unread > 0 && <span className="adm-badge">{unread} new</span>}</h2>
      {items.length === 0 && <p className="adm-muted">No messages yet.</p>}
      <ul className="adm-msgs">
        {items.map((m) => (
          <li key={m.id} className={m.read ? '' : 'unread'}>
            <div className="adm-msg-h">
              <strong>{m.name}</strong> <a href={`mailto:${m.email}`}>{m.email}</a>
              {m.vibe && <span className="adm-chip">{m.vibe}</span>}
              <time>{m.at ? new Date(m.at).toLocaleString('en-IN') : ''}</time>
            </div>
            <p>{m.message}</p>
            <div className="adm-row">
              <button className="adm-btn ghost" disabled={pending} onClick={() => start(() => setRead(m.id, !m.read))}>{m.read ? 'Mark unread' : 'Mark read'}</button>
              <button className="adm-btn ghost danger" disabled={pending} onClick={() => { if (confirm('Delete this message for good?')) start(() => removeMessage(m.id)); }}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
