'use server';

import { revalidatePath, updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { endSession, isAdmin, passwordOk, startSession } from '@/lib/auth';
import { mergeContent } from '@/lib/content';
import { getDb, hasDb } from '@/lib/supabase';
import { CONTENT_TAG, saveContent } from '@/lib/getContent';

const LOGIN_OK = 'ok';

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
  // No redirect here: a redirect renders /admin inside this same request, before the
  // browser has the new cookie, so the page 404'd and the sign-in box kept spinning.
  // The box does a full page load to /admin instead, which sends the cookie.
  return LOGIN_OK;
}

export async function logout(): Promise<void> {
  await endSession();
  redirect('/');
}

export async function save(json: string): Promise<{ ok: boolean; error?: string }> {
  if (!(await isAdmin())) return { ok: false, error: 'Your session ended. Sign in again.' };
  if (!hasDb()) return { ok: false, error: 'Supabase is not set up yet (SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY), so changes cannot be saved.' };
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
  await getDb().from('contact_messages').update({ read }).eq('id', id);
  revalidatePath('/admin');
}

export async function removeMessage(id: string): Promise<void> {
  if (!(await isAdmin()) || !hasDb()) return;
  await getDb().from('contact_messages').delete().eq('id', id);
  revalidatePath('/admin');
}
