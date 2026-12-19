import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { adminConfigured, isAdmin } from '@/lib/auth';
import { getDb, hasDb } from '@/lib/supabase';
import { getContentFresh } from '@/lib/getContent';
import { logout } from './actions';
import Editor from './Editor';
import Messages, { type Msg } from './Messages';
import './admin.css';

export const metadata: Metadata = { title: 'Admin', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  // Anyone who isn't signed in gets the site's normal 404, so the page looks like it doesn't exist.
  // The way in is the hidden sign-in on the public site (see components/SecretLogin.tsx).
  if (!adminConfigured() || !(await isAdmin())) notFound();

  // Load the content and the messages at the same time, not one after the other:
  // each Supabase round trip is slow when the server is far from the database.
  const loadMessages = async (): Promise<Msg[]> => {
    if (!hasDb()) return [];
    try {
      const { data: docs, error } = await getDb()
        .from('contact_messages')
        .select('id, name, email, vibe, message, read, created_at')
        .order('created_at', { ascending: false })
        .limit(200);
      if (error) throw error;
      return (docs ?? []).map((d) => ({
        id: String(d.id),
        name: String(d.name ?? ''),
        email: String(d.email ?? ''),
        vibe: String(d.vibe ?? ''),
        message: String(d.message ?? ''),
        at: d.created_at ? String(d.created_at) : '',
        read: !!d.read,
      }));
    } catch (err) {
      console.error(err);
      return [];
    }
  };
  const [content, messages] = await Promise.all([getContentFresh(), loadMessages()]);

  return (
    <main className="adm">
      <header className="adm-top">
        <strong>Site editor</strong>
        <div className="adm-top-r">
          {!hasDb() && <span className="adm-warn">Supabase is not connected, so saving is off.</span>}
          <a href="/" target="_blank" rel="noopener">View site ↗</a>
          <form action={logout}><button className="adm-btn ghost">Sign out</button></form>
        </div>
      </header>
      <Editor initial={content} />
      <Messages items={messages} />
    </main>
  );
}
