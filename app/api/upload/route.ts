import { createHash } from 'node:crypto';
import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/auth';

export const runtime = 'nodejs';

const MAX_BYTES = 8 * 1024 * 1024;

// Admin-only image upload to Cloudinary (signed upload over its REST API).
export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Not signed in' }, { status: 401 });

  const cloud = process.env.CLOUDINARY_CLOUD_NAME;
  const key = process.env.CLOUDINARY_API_KEY;
  const secret = process.env.CLOUDINARY_API_SECRET;
  if (!cloud || !key || !secret) return NextResponse.json({ error: 'Cloudinary is not set up yet (see README).' }, { status: 500 });

  const form = await req.formData();
  const file = form.get('file');
  if (!(file instanceof File)) return NextResponse.json({ error: 'No file' }, { status: 400 });
  if (!file.type.startsWith('image/')) return NextResponse.json({ error: 'Only images can be uploaded' }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: 'Images up to 8 MB only' }, { status: 400 });

  const timestamp = Math.floor(Date.now() / 1000).toString();
  const folder = 'portfolio';
  const signature = createHash('sha1').update(`folder=${folder}&timestamp=${timestamp}${secret}`).digest('hex');

  const up = new FormData();
  up.append('file', file);
  up.append('api_key', key);
  up.append('timestamp', timestamp);
  up.append('folder', folder);
  up.append('signature', signature);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, { method: 'POST', body: up });
  const json = await res.json();
  if (!res.ok) return NextResponse.json({ error: json?.error?.message || 'Upload failed' }, { status: 502 });
  return NextResponse.json({ url: json.secure_url as string });
}
