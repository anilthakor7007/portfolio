import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/auth';
import { getDb, hasDb, STORAGE_BUCKET } from '@/lib/supabase';

export const runtime = 'nodejs';

const MAX_BYTES = 8 * 1024 * 1024;
const EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
};

// Admin-only image upload to Supabase Storage (public "portfolio" bucket).
export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Not signed in' }, { status: 401 });
  if (!hasDb()) return NextResponse.json({ error: 'Supabase is not set up yet (see README).' }, { status: 500 });

  const form = await req.formData();
  const file = form.get('file');
  if (!(file instanceof File)) return NextResponse.json({ error: 'No file' }, { status: 400 });
  const ext = EXT[file.type];
  if (!ext) return NextResponse.json({ error: 'Only JPG, PNG, WebP, GIF or AVIF images can be uploaded' }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: 'Images up to 8 MB only' }, { status: 400 });

  const path = `images/${new Date().toISOString().slice(0, 10)}-${randomUUID()}.${ext}`;
  const storage = getDb().storage.from(STORAGE_BUCKET);
  const { error } = await storage.upload(path, Buffer.from(await file.arrayBuffer()), {
    contentType: file.type,
    cacheControl: '31536000',
    upsert: false,
  });
  if (error) return NextResponse.json({ error: error.message || 'Upload failed' }, { status: 502 });

  const { data } = storage.getPublicUrl(path);
  return NextResponse.json({ url: data.publicUrl });
}
