import type { Metadata } from 'next';
import { adminConfigured, isAdmin } from '@/lib/auth';
import { getDb, hasDb } from '@/lib/db';
import { getContentFresh } from '@/lib/getContent';
import { logout } from './actions';
import Editor from './Editor';
import Login from './Login';
import Messages, { type Msg } from './Messages';
import './admin.css';

export const metadata: Metadata = { title: 'Admin', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  if (!adminConfigured()) {
    return (
      <main className="adm adm-center">
        <div className="adm-box">
          <h1>Admin is not set up yet</h1>
          <p>Add <code>ADMIN_PASSWORD</code> and <code>ADMIN_SECRET</code> to the environment variables (see the README), then redeploy.</p>
        </div>
      </main>
    );
  }
  if (!(await isAdmin())) return <Login />;

  const content = await getContentFresh();
  let messages: Msg[] = [];
  if (hasDb()) {
    try {
      const db = await getDb();
      const docs = await db.collection('messages').find().sort({ createdAt: -1 }).limit(200).toArray();
      messages = docs.map((d) => ({
        id: String(d._id),
        name: String(d.name ?? ''),
        email: String(d.email ?? ''),
        vibe: String(d.vibe ?? ''),
        message: String(d.message ?? ''),
        at: d.createdAt instanceof Date ? d.createdAt.toISOString() : '',
        read: !!d.read,
      }));
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <main className="adm">
      <header className="adm-top">
        <strong>Site editor</strong>
        <div className="adm-top-r">
          {!hasDb() && <span className="adm-warn">MongoDB is not connected, so saving is off.</span>}
          <a href="/" target="_blank" rel="noopener">View site ↗</a>
          <form action={logout}><button className="adm-btn ghost">Sign out</button></form>
        </div>
      </header>
      <Editor initial={content} />
      <Messages items={messages} />
    </main>
  );
}
