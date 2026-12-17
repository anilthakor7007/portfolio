'use server';

import { ObjectId } from 'mongodb';
import { revalidatePath, updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { endSession, isAdmin, passwordOk, startSession } from '@/lib/auth';
import { mergeContent } from '@/lib/content';
import { getDb, hasDb } from '@/lib/db';
import { CONTENT_TAG, saveContent } from '@/lib/getContent';

const tries = new Map<string, { n: number; at: number }>();

export async function login(_prev: string | null, form: FormData): Promise<string | null> {
  const t = tries.get('admin') ?? { n: 0, at: Date.now() };
  if (Date.now() - t.at > 15 * 60 * 1000) { t.n = 0; t.at = Date.now(); }
  if (t.n >= 8) return 'Too many tries. Wait 15 minutes.';
  if (!passwordOk(String(form.get('password') ?? ''))) {
    t.n += 1;
    tries.set('admin', t);
    return 'Wrong password.';
  }
  tries.delete('admin');
  await startSession();
  redirect('/admin');
}

export async function logout(): Promise<void> {
  await endSession();
  redirect('/admin');
}

export async function save(json: string): Promise<{ ok: boolean; error?: string }> {
  if (!(await isAdmin())) return { ok: false, error: 'Your session ended. Sign in again.' };
  if (!hasDb()) return { ok: false, error: 'MONGODB_URI is not set, so changes cannot be saved yet.' };
  try {
    const data = mergeContent(JSON.parse(json));
    await saveContent(data);
    updateTag(CONTENT_TAG);
    revalidatePath('/');
    return { ok: true };
  } catch (err) {
    console.error(err);
    return { ok: false, error: 'Saving failed. Check the server logs.' };
  }
}

export async function setRead(id: string, read: boolean): Promise<void> {
  if (!(await isAdmin()) || !hasDb()) return;
  const db = await getDb();
  await db.collection('messages').updateOne({ _id: new ObjectId(id) }, { $set: { read } });
  revalidatePath('/admin');
}

export async function removeMessage(id: string): Promise<void> {
  if (!(await isAdmin()) || !hasDb()) return;
  const db = await getDb();
  await db.collection('messages').deleteOne({ _id: new ObjectId(id) });
  revalidatePath('/admin');
}
