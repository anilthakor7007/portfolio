import { ImageResponse } from 'next/og';
import { getContent } from '@/lib/getContent';

// The picture that shows when the site is shared on WhatsApp, LinkedIn or X.
// Built from the content in /admin, in the Studio Session colours.
export const alt = 'Anil Thakor, full-stack developer and singer';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const revalidate = 21600;

export default async function OpengraphImage() {
  const c = await getContent();
  const accent = c.moods[0]?.hex || '#f2a65a';
  const facts = c.hero.facts.slice(0, 2);
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '72px 80px',
          background: '#141117',
          backgroundImage: `radial-gradient(circle at 85% 15%, ${accent}55, transparent 45%), radial-gradient(circle at 10% 95%, ${accent}22, transparent 40%)`,
          color: '#f3ede6',
          fontFamily: 'Georgia, serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 26, color: accent, fontFamily: 'monospace', letterSpacing: 2 }}>
          {c.meta.brand.toUpperCase()}.
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div style={{ fontSize: 96, fontWeight: 700, lineHeight: 1, letterSpacing: -2 }}>{c.hero.name}</div>
          <div style={{ display: 'flex', fontSize: 40, color: '#d9d0c7' }}>
            {c.hero.leadBefore}
            <span style={{ color: accent, margin: '0 10px' }}>{c.hero.leadAccent.trim()}</span>
            {c.hero.leadAfter.trim()}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 16 }}>
          {facts.map((f) => (
            <div
              key={f.label}
              style={{
                display: 'flex',
                flexDirection: 'column',
                padding: '16px 22px',
                borderRadius: 18,
                border: '1px solid rgba(255,255,255,0.14)',
                background: 'rgba(255,255,255,0.06)',
                fontFamily: 'sans-serif',
              }}
            >
              <span style={{ fontSize: 16, color: '#a79e96', letterSpacing: 1.5 }}>{f.label.toUpperCase()}</span>
              <span style={{ fontSize: 26, fontWeight: 600, marginTop: 4 }}>{f.value}</span>
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
