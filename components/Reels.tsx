'use client';

import { useEffect } from 'react';
import type { Reel } from '@/lib/content';
import { Icon } from './icons';

declare global {
  interface Window { instgrm?: { Embeds: { process: () => void } } }
}

// Instagram's official embed: a blockquote that embed.js turns into the player.
// If the script is blocked, the blockquote stays a plain link to the reel.
export default function Reels({ items, watchLabel }: { items: Reel[]; watchLabel: string }) {
  useEffect(() => {
    if (!items.length) return;
    if (window.instgrm) { window.instgrm.Embeds.process(); return; }
    if (document.getElementById('ig-embed')) return;
    const s = document.createElement('script');
    s.id = 'ig-embed';
    s.async = true;
    s.src = 'https://www.instagram.com/embed.js';
    document.body.appendChild(s);
  }, [items]);

  return (
    <div className="hscroll">
      {items.map((r) => (
        <div className="reel" key={r.url}>
          <div className="reel-frame glass">
            <blockquote className="instagram-media" data-instgrm-permalink={r.url} data-instgrm-version="14" style={{ background: 'transparent', border: 0, margin: 0, padding: 0 }}>
              <a className="fallback-link" href={r.url} target="_blank" rel="noopener noreferrer" aria-label={`${r.caption}, opens on Instagram`}>
                <b><Icon name="play" size={20} /></b>
                {watchLabel}
              </a>
            </blockquote>
          </div>
          {r.caption && <div className="reel-cap">{r.caption}</div>}
          {r.meta && <div className="reel-meta">{r.meta}</div>}
        </div>
      ))}
    </div>
  );
}
