'use client';

import { useState, useTransition } from 'react';
import { defaultContent, type SiteContent } from '@/lib/content';
import { save } from './actions';

type Json = string | number | boolean | null | Json[] | { [k: string]: Json };
type Path = (string | number)[];

const TABS: { key: keyof SiteContent; label: string }[] = [
  { key: 'hero', label: 'Intro' },
  { key: 'featured', label: 'Featured' },
  { key: 'projects', label: 'Projects' },
  { key: 'github', label: 'GitHub' },
  { key: 'ai', label: 'AI lab' },
  { key: 'experience', label: 'Experience' },
  { key: 'toolkit', label: 'Toolkit' },
  { key: 'music', label: 'Music' },
  { key: 'reels', label: 'Reels' },
  { key: 'contact', label: 'Contact and form' },
  { key: 'aira', label: 'Aira' },
  { key: 'moods', label: 'Colours' },
  { key: 'nav', label: 'Menu' },
  { key: 'footer', label: 'Footer' },
  { key: 'ui', label: 'Buttons and labels' },
  { key: 'meta', label: 'SEO' },
];

const LONG = new Set(['intro', 'text', 'about', 'desc', 'a', 'successText', 'description', 'greeting', 'fallback', 'placeholder']);
const IMAGE = new Set(['image', 'photo']);
// Fields picked from a fixed list instead of typed.
const CHOICES: Record<string, { value: string; label: string }[]> = {
  imageRatio: [
    { value: '4:3', label: '4:3 (standard)' },
    { value: '16:10', label: '16:10 (wide)' },
    { value: '16:9', label: '16:9 (widescreen)' },
    { value: '3:2', label: '3:2' },
    { value: '1:1', label: '1:1 (square)' },
    { value: 'original', label: "Original (the image's own shape)" },
  ],
  imageFit: [
    { value: 'cover', label: 'Fill the box (edges may be cropped)' },
    { value: 'contain', label: 'Show the whole image (may leave space)' },
  ],
};
const HINTS: Record<string, string> = {
  stack: 'Separate with " · ".',
  url: 'Leave empty for no link. "#top" links to this site.',
  moreLabel: '{n} becomes the number of hidden projects.',
  visible: 'How many projects show before "Show more".',
  meta: 'Optional tiny line under the caption, for credits and hashtags.',
  hex: 'A colour like #f2a65a.',
  icon: 'One of: chat, mic, code, layers, briefcase, sparkle.',
  src: 'Path to an mp3 in /public/audio, or a full https link.',
  resumeUrl: 'Path to the PDF in /public, or a full https link.',
  keywords: 'Comma separated words. For Aira answers they pick the answer; for SEO they describe the site.',
  image: 'Optional picture. Leave empty for none; in SEO, empty uses the generated share image.',
  streakValue: '{n} becomes the number of days.',
  offlineText: 'Shown when GitHub numbers cannot be loaded.',
  imageRatio: 'The shape of the image box. Original never crops.',
  imageFit: 'Only matters when the image and the box have different shapes.',
};

const human = (k: string) => k.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase());

function getAt(obj: Json, path: Path): Json {
  return path.reduce<Json>((o, k) => (o as Record<string, Json>)?.[k as string] ?? null, obj);
}

function setAt(obj: Json, path: Path, value: Json): Json {
  if (!path.length) return value;
  const [k, ...rest] = path;
  if (Array.isArray(obj)) {
    const copy = obj.slice();
    copy[k as number] = setAt(copy[k as number], rest, value);
    return copy;
  }
  const o = obj as Record<string, Json>;
  return { ...o, [k]: setAt(o[k as string], rest, value) };
}

function blank(v: Json): Json {
  if (typeof v === 'string') return '';
  if (typeof v === 'number') return 0;
  if (typeof v === 'boolean') return false;
  if (Array.isArray(v)) return [];
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, blank(x)]));
  return null;
}

// Template for a new list item: the shape of the first default item at the same place.
function template(path: Path): Json {
  const generic = path.map((p) => (typeof p === 'number' ? 0 : p));
  const list = getAt(defaultContent as unknown as Json, generic);
  return Array.isArray(list) && list.length ? blank(list[0]) : '';
}

export default function Editor({ initial }: { initial: SiteContent }) {
  const [data, setData] = useState<Json>(initial as unknown as Json);
  const [tab, setTab] = useState<keyof SiteContent>('hero');
  const [dirty, setDirty] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();

  const update = (path: Path, value: Json) => {
    setData((d) => setAt(d, path, value));
    setDirty(true);
    setStatus(null);
  };

  const onSave = () =>
    start(async () => {
      const r = await save(JSON.stringify(data));
      if (r.ok) { setDirty(false); setStatus({ ok: true, text: 'Saved. The site shows it now.' }); }
      else setStatus({ ok: false, text: r.error || 'Saving failed.' });
    });

  return (
    <section className="adm-section">
      <div className="adm-tabs" role="tablist">
        {TABS.map((t) => (
          <button key={t.key} role="tab" aria-selected={tab === t.key} className={tab === t.key ? 'on' : ''} onClick={() => setTab(t.key)}>{t.label}</button>
        ))}
      </div>
      <div className="adm-panel">
        <Field path={[tab]} value={getAt(data, [tab])} label="" update={update} />
      </div>
      <div className="adm-savebar">
        <span className={status ? (status.ok ? 'adm-ok' : 'adm-err') : 'adm-muted'}>{status?.text ?? (dirty ? 'You have unsaved changes.' : 'All changes saved.')}</span>
        <button className="adm-btn" disabled={pending || !dirty} onClick={onSave}>{pending ? 'Saving…' : 'Save changes'}</button>
      </div>
    </section>
  );
}

function Field({ path, value, label, update }: { path: Path; value: Json; label: string; update: (p: Path, v: Json) => void }) {
  const key = String(path[path.length - 1]);
  const id = path.join('-');
  const hint = HINTS[key];

  if (Array.isArray(value)) {
    const isStrings = value.every((v) => typeof v === 'string') && typeof template(path) === 'string';
    const move = (i: number, d: number) => {
      const j = i + d;
      if (j < 0 || j >= value.length) return;
      const copy = value.slice();
      [copy[i], copy[j]] = [copy[j], copy[i]];
      update(path, copy);
    };
    return (
      <fieldset className="adm-list">
        {label && <legend>{label}</legend>}
        {value.map((item, i) => (
          <div className={isStrings ? 'adm-li-s' : 'adm-li'} key={i}>
            {isStrings ? (
              <input aria-label={`${label} ${i + 1}`} value={item as string} onChange={(e) => update([...path, i], e.target.value)} />
            ) : (
              <Field path={[...path, i]} value={item} label={`${label || 'Item'} ${i + 1}${titleOf(item)}`} update={update} />
            )}
            <div className="adm-li-tools">
              <button type="button" onClick={() => move(i, -1)} aria-label="Move up" disabled={i === 0}>↑</button>
              <button type="button" onClick={() => move(i, 1)} aria-label="Move down" disabled={i === value.length - 1}>↓</button>
              <button type="button" className="danger" onClick={() => { if (confirm('Remove this item?')) update(path, value.filter((_, k) => k !== i)); }} aria-label="Remove">✕</button>
            </div>
          </div>
        ))}
        <button type="button" className="adm-btn ghost" onClick={() => update(path, [...value, template(path)])}>+ Add</button>
      </fieldset>
    );
  }

  if (value && typeof value === 'object') {
    const inner = Object.entries(value).map(([k, v]) => <Field key={k} path={[...path, k]} value={v} label={human(k)} update={update} />);
    return label ? <fieldset className="adm-group"><legend>{label}</legend>{inner}</fieldset> : <>{inner}</>;
  }

  if (typeof value === 'number') {
    return (
      <div className="adm-field">
        <label htmlFor={id}>{label}</label>
        <input id={id} type="number" min={0} value={value} onChange={(e) => update(path, Number(e.target.value) || 0)} />
        {hint && <small>{hint}</small>}
      </div>
    );
  }

  const str = typeof value === 'string' ? value : '';
  if (IMAGE.has(key)) return <ImageField id={id} label={label} value={str} onChange={(v) => update(path, v)} />;
  const choices = CHOICES[key];
  if (choices) {
    return (
      <div className="adm-field">
        <label htmlFor={id}>{label}</label>
        <select id={id} value={choices.some((c) => c.value === str) ? str : choices[0].value} onChange={(e) => update(path, e.target.value)}>
          {choices.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
        </select>
        {hint && <small>{hint}</small>}
      </div>
    );
  }
  const long = LONG.has(key) || str.length > 90;
  return (
    <div className="adm-field">
      <label htmlFor={id}>{label}</label>
      {long ? (
        <textarea id={id} rows={Math.min(8, Math.max(3, Math.ceil(str.length / 80)))} value={str} onChange={(e) => update(path, e.target.value)} />
      ) : (
        <div className="adm-row">
          <input id={id} value={str} onChange={(e) => update(path, e.target.value)} />
          {key === 'hex' && /^#[0-9a-f]{6}$/i.test(str) && <input type="color" aria-label="Pick colour" value={str} onChange={(e) => update(path, e.target.value)} />}
        </div>
      )}
      {hint && <small>{hint}</small>}
    </div>
  );
}

function titleOf(item: Json): string {
  if (item && typeof item === 'object' && !Array.isArray(item)) {
    const o = item as Record<string, Json>;
    const t = o.title ?? o.name ?? o.label ?? o.role ?? o.q ?? o.caption;
    if (typeof t === 'string' && t) return `: ${t.slice(0, 40)}`;
  }
  return '';
}

function ImageField({ id, label, value, onChange }: { id: string; label: string; value: string; onChange: (v: string) => void }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const upload = async (file: File) => {
    setBusy(true);
    setErr('');
    const body = new FormData();
    body.append('file', file);
    try {
      const res = await fetch('/api/upload', { method: 'POST', body });
      const json = await res.json();
      if (!res.ok) setErr(json.error || 'Upload failed');
      else onChange(json.url);
    } catch {
      setErr('Upload failed');
    }
    setBusy(false);
  };
  return (
    <div className="adm-field">
      <label htmlFor={id}>{label}</label>
      <div className="adm-row">
        <input id={id} value={value} placeholder="Image link, or upload one" onChange={(e) => onChange(e.target.value)} />
        <label className="adm-btn ghost adm-upload">
          {busy ? 'Uploading…' : 'Upload'}
          <input type="file" accept="image/*" hidden disabled={busy} onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f); e.target.value = ''; }} />
        </label>
        {value && <button type="button" className="adm-btn ghost" onClick={() => onChange('')}>Clear</button>}
      </div>
      {value && <img src={value} alt="" className="adm-thumb" />}
      {err && <small className="adm-err">{err}</small>}
    </div>
  );
}
