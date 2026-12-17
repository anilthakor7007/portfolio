import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { getDb, hasDb } from '@/lib/db';

export const runtime = 'nodejs';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const recent = new Map<string, number[]>(); // simple per-instance rate limit

function clean(v: unknown, max: number): string {
  return typeof v === 'string' ? v.trim().slice(0, max) : '';
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'That message came through scrambled. Try again?' }, { status: 400 });
  }

  // Honeypot: real people never fill the hidden "company" field.
  if (clean(body.company, 200)) return NextResponse.json({ ok: true });

  const name = clean(body.name, 100);
  const email = clean(body.email, 200);
  const message = clean(body.message, 5000);
  const vibe = clean(body.vibe, 60);
  if (!name || !message) return NextResponse.json({ error: 'Name and message are both needed. Even legends have names.' }, { status: 400 });
  if (!EMAIL_RE.test(email)) return NextResponse.json({ error: 'That email looks off. Where do I reply?' }, { status: 400 });

  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown';
  const now = Date.now();
  const hits = (recent.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  if (hits.length >= 5) return NextResponse.json({ error: 'Too many messages in a row. Give it a few minutes.' }, { status: 429 });
  recent.set(ip, [...hits, now]);

  let stored = false;
  let mailed = false;

  if (hasDb()) {
    try {
      const db = await getDb();
      await db.collection('messages').insertOne({ name, email, vibe, message, createdAt: new Date(), read: false });
      stored = true;
    } catch (err) {
      console.error('Could not save contact message', err);
    }
  }

  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;
  if (user && pass) {
    try {
      const transporter = nodemailer.createTransport({ service: 'gmail', auth: { user, pass } });
      await transporter.sendMail({
        from: `"Portfolio contact" <${user}>`,
        to: process.env.CONTACT_TO || user,
        replyTo: `"${name.replace(/"/g, '')}" <${email}>`,
        subject: `New message from ${name}${vibe ? ` · ${vibe}` : ''}`,
        text: `Name: ${name}\nEmail: ${email}\nVibe: ${vibe || '-'}\n\n${message}`,
      });
      mailed = true;
    } catch (err) {
      console.error('Could not email contact message', err);
    }
  }

  if (!stored && !mailed) {
    return NextResponse.json({ error: '500: my server tripped over a cable. Try again, or email me directly.' }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
