'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { SiteContent, Project } from '@/lib/content';
import type { GithubStats } from '@/lib/github';
import { Icon } from './icons';
import Reels from './Reels';
import SecretLogin from './SecretLogin';

type Theme = 'dark' | 'light';
type Msg = { who: 'ai' | 'me'; text: string };

const shade = (hex: string, f: number) =>
  '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('');
const rgba = (hex: string, a: number) =>
  `rgba(${parseInt(hex.slice(1, 3), 16)},${parseInt(hex.slice(3, 5), 16)},${parseInt(hex.slice(5, 7), 16)},${a})`;
const isHex = (v: string | null): v is string => !!v && /^#[0-9a-f]{6}$/i.test(v);

function Kicker({ n, label }: { n: string; label: string }) {
  return (
    <span className="kicker">
      <b>{n}</b>
      {label}
    </span>
  );
}

function Fallback({ label, icon }: { label: string; icon: string }) {
  return (
    <div className="fallback" aria-hidden="true">
      <Icon name={icon} size={30} />
      <span>{label}</span>
    </div>
  );
}

export default function Site({ content: c, github }: { content: SiteContent; github: GithubStats }) {
  const [theme, setTheme] = useState<Theme>('dark');
  const [base, setBase] = useState(c.moods[0]?.hex ?? '#f2a65a');
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [secret, setSecret] = useState(false);
  const taps = useRef<number[]>([]);
  const footerTap = () => {
    const now = Date.now();
    taps.current = [...taps.current.filter((t) => now - t < 2500), now];
    if (taps.current.length >= 5) { taps.current = []; setSecret(true); }
  };
  const [wave, setWave] = useState<{ c: string; n: number } | null>(null);
  const [allProj, setAllProj] = useState(false);
  const [proj, setProj] = useState<{ p: Project; i: number } | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([{ who: 'ai', text: c.aira.greeting }]);
  const [draft, setDraft] = useState('');
  const [playing, setPlaying] = useState(false);
  const [track, setTrack] = useState(0);
  const audio = useRef<HTMLAudioElement | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const chatEnd = useRef<HTMLDivElement | null>(null);

  // read saved theme and colour once
  useEffect(() => {
    const t = document.documentElement.dataset.theme;
    if (t === 'light' || t === 'dark') setTheme(t);
    try {
      const a = localStorage.getItem('anil-accent');
      if (isHex(a)) setBase(a);
    } catch {}
  }, []);

  const accent = theme === 'light' ? shade(base, 0.68) : base;
  useEffect(() => {
    const d = document.documentElement;
    d.dataset.theme = theme;
    d.style.setProperty('--ac', accent);
    d.style.setProperty('--ac-soft', rgba(accent, 0.1));
  }, [theme, accent]);

  useEffect(() => () => { timers.current.forEach(clearTimeout); audio.current?.pause(); }, []);
  useEffect(() => { chatEnd.current?.scrollIntoView({ block: 'end' }); }, [messages, chatOpen]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setProj(null); setMenuOpen(false); setPaletteOpen(false); setChatOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const toggleTheme = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    try { localStorage.setItem('anil-theme', next); } catch {}
  };

  const pickMood = (hex: string) => {
    setPaletteOpen(false);
    if (hex === base) return;
    try { localStorage.setItem('anil-accent', hex); } catch {}
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setBase(hex); return; }
    timers.current.forEach(clearTimeout);
    setWave((w) => ({ c: theme === 'light' ? shade(hex, 0.68) : hex, n: (w?.n ?? 0) + 1 }));
    timers.current = [setTimeout(() => setBase(hex), 420), setTimeout(() => setWave(null), 1400)];
  };

  // music
  const tracks = c.music.tracks;
  const playTrack = useCallback((i: number) => {
    const t = tracks[i];
    if (!t) return;
    if (!audio.current) {
      audio.current = new Audio();
      audio.current.volume = 0.6;
    }
    const a = audio.current;
    a.onended = () => setTrack((k) => { const n = (k + 1) % tracks.length; playTrack(n); return n; });
    if (!a.src.endsWith(t.src)) a.src = t.src;
    a.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  }, [tracks]);
  const toggleMusic = () => {
    if (playing) { audio.current?.pause(); setPlaying(false); } else playTrack(track);
  };
  const nextTrack = () => {
    const n = (track + 1) % tracks.length;
    setTrack(n);
    if (audio.current) audio.current.src = '';
    playTrack(n);
  };
  const prevTrack = () => {
    const n = (track - 1 + tracks.length) % tracks.length;
    setTrack(n);
    if (audio.current) audio.current.src = '';
    playTrack(n);
  };
  const cur = tracks[track];
  // Featured image box shape, picked in the admin. "original" lets the image keep its own shape.
  const ratio = /^(\d+):(\d+)$/.exec(c.featured.imageRatio || '');
  const natural = c.featured.imageRatio === 'original' && !!c.featured.image;
  const shotStyle = natural ? { aspectRatio: 'auto' } : ratio ? { aspectRatio: `${ratio[1]} / ${ratio[2]}` } : undefined;

  // aira
  const answer = (q: string): string => {
    const exact = c.aira.qa.find((x) => x.q.toLowerCase() === q.trim().toLowerCase());
    if (exact) return exact.a;
    const words = q.toLowerCase().split(/[^a-z0-9.+#]+/).filter(Boolean);
    let best = { score: 0, a: c.aira.fallback };
    for (const x of c.aira.qa) {
      const keys = x.keywords.toLowerCase().split(',').map((k) => k.trim()).filter(Boolean);
      const score = keys.reduce((s, k) => s + (words.some((w) => w === k || (k.length > 3 && w.startsWith(k))) ? 1 : 0), 0);
      if (score > best.score) best = { score, a: x.a };
    }
    return best.a;
  };
  const ask = (q: string) => {
    const text = q.trim();
    if (!text) return;
    setChatOpen(true);
    setMessages((m) => [...m, { who: 'me', text }, { who: 'ai', text: answer(text) }]);
    setDraft('');
  };

  // projects
  const visible = allProj ? c.projects.items : c.projects.items.slice(0, c.projects.visible);
  const hidden = c.projects.items.length - c.projects.visible;

  // github calendar levels
  const gh = useMemo(() => {
    const max = Math.max(1, ...github.days);
    const lv = (n: number) => (n === 0 ? 0 : Math.min(4, Math.ceil((n / max) * 4)));
    return github.days.map(lv);
  }, [github.days]);
  const lvBg = (k: number) => (k === 0 ? 'var(--hm0)' : rgba(accent, [0, 0.3, 0.5, 0.75, 1][k]));
  const L = c.github;
  const ghStats = [
    github.total !== null && { v: github.total.toLocaleString('en-IN'), l: L.statContributions },
    github.activeDays !== null && { v: String(github.activeDays), l: L.statActiveDays },
    github.longestStreak !== null && { v: L.streakValue.replace('{n}', String(github.longestStreak)), l: L.statStreak },
    github.repos !== null && { v: String(github.repos), l: L.statRepos },
    github.total === null && github.followers !== null && { v: String(github.followers), l: L.statFollowers },
  ].filter(Boolean) as { v: string; l: string }[];

  const n = (i: number) => String(i).padStart(2, '0');
  const nav = c.nav;
  const links: [string, string][] = [['featured', nav.featured], ['projects', nav.projects], ['ai', nav.ai], ['experience', nav.experience], ['toolkit', nav.toolkit], ['music', nav.music], ['reels', nav.reels], ['contact', nav.contact]];

  return (
    <div className="root">
      <div className="progress" aria-hidden="true" />
      <div className={`stack${wave ? ' tilt' : ''}`} key={wave ? `w${wave.n}` : 'still'}>
        <header className="hdr">
          <a href="#top" className="logo">{c.meta.brand}<span>.</span></a>
          <nav className="nav" aria-label="Sections">
            {links.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
          </nav>
          <div className="hdr-tools">
            <button className="ibtn menu-btn" onClick={() => setMenuOpen(true)} aria-label="Open the section menu" aria-expanded={menuOpen}><Icon name="menu" size={20} /></button>
            <button className="ibtn hide-phone" onClick={toggleTheme} aria-label={theme === 'dark' ? c.ui.lightMode : c.ui.darkMode} title={theme === 'dark' ? c.ui.lightMode : c.ui.darkMode}>
              <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
            </button>
            {tracks.length > 0 && (
              <button className="ibtn" onClick={toggleMusic} aria-label={playing ? 'Pause background music' : 'Play background music'} style={playing ? { borderColor: 'var(--ac)', color: 'var(--ac)' } : undefined}>
                <Icon name={playing ? 'pause' : 'music'} />
              </button>
            )}
            <button className="pill" onClick={() => setPaletteOpen((o) => !o)} aria-label="Change the site colour" aria-expanded={paletteOpen}>
              <Icon name="palette" /><i style={{ width: 14, height: 14, borderRadius: '50%', background: 'var(--ac)' }} />
            </button>
            <button className="btn btn-ac hide-phone" style={{ minHeight: 44, padding: '0 16px', fontSize: 14 }} onClick={() => setChatOpen(true)}>
              <Icon name="chat" />{c.hero.askLabel}
            </button>
            {paletteOpen && (
              <div className="popover" role="menu" aria-label="Site colour">
                <div className="popover-title">{c.ui.moodTitle}</div>
                {c.moods.map((m) => (
                  <button key={m.hex} className="mood" role="menuitemradio" aria-checked={m.hex === base} onClick={() => pickMood(m.hex)}>
                    <i style={{ background: m.hex }} />{m.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </header>

        <section id="top" className="hero">
          <div className="hero-text">
            <Kicker n="01" label={c.hero.kicker} />
            <h1 className="h1">{c.hero.name}</h1>
            <p className="lead">{c.hero.leadBefore}<span>{c.hero.leadAccent}</span>{c.hero.leadAfter}</p>
            <p className="body">{c.hero.intro}</p>
            <div className="row">
              {c.hero.facts.map((f) => (
                <div className="fact glass" key={f.label}><div className="fact-l">{f.label}</div><div className="fact-v">{f.value}</div></div>
              ))}
            </div>
            {c.hero.resumeUrl && (
              <div className="row">
                <a className="btn btn-ac" href={c.hero.resumeUrl} target="_blank" rel="noopener"><Icon name="file" />{c.hero.resumeLabel}</a>
              </div>
            )}
          </div>
        </section>

        <section id="featured" className="feat">
          <div className="feat-text">
            <Kicker n="02" label={c.featured.kicker} />
            <h2 className="h2">{c.featured.title}</h2>
            <p className="body">{c.featured.text}</p>
            <div className="row" style={{ gap: 8 }}>{c.featured.chips.map((x) => <span className="chip" key={x}>{x}</span>)}</div>
            {c.featured.url && <a className="btn btn-ac" href={c.featured.url} target="_blank" rel="noopener">{c.featured.linkLabel}<Icon name="arrow" /></a>}
          </div>
          <div className={`shot${natural ? ' shot-natural' : ''}`} style={shotStyle}>
            {c.featured.image ? <img src={c.featured.image} alt={c.featured.imageAlt} loading="lazy" style={{ objectFit: c.featured.imageFit === 'contain' ? 'contain' : 'cover' }} /> : <Fallback label={c.featured.title} icon="music" />}
          </div>
        </section>

        <section id="projects" className="col">
          <Kicker n="03" label={c.projects.kicker} />
          <h2 className="h2">{c.projects.title}</h2>
          <ol className="track">
            {visible.map((p, i) => (
              <li key={p.title + i}>
                <button className="proj" onClick={() => setProj({ p, i })} aria-label={`${p.title}, open details`}>
                  <span className="n">{n(i + 1)}</span>
                  <span className="t">{p.title}</span>
                  <span className="arrow"><Icon name="arrow" size={20} /></span>
                  <span className="d">{p.desc} <small>· {p.stack}</small></span>
                </button>
              </li>
            ))}
          </ol>
          {hidden > 0 && (
            <button className="btn btn-glass glass more" aria-expanded={allProj} onClick={() => setAllProj((v) => !v)}>
              {allProj ? c.projects.lessLabel : c.projects.moreLabel.replace('{n}', String(hidden))}
              <span><Icon name="down" /></span>
            </button>
          )}
          {c.github.username && (
            <div className="gh glass">
              <div className="gh-head">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><Icon name="github" size={22} /><strong className="serif" style={{ fontSize: 20 }}>{c.github.title}</strong></div>
                <a href={`https://github.com/${github.username}`} target="_blank" rel="noopener" style={{ color: 'var(--ac)', fontWeight: 600, fontSize: 14 }}>@{github.username} ↗</a>
              </div>
              {!github.live && (
                <div className="gh-off">
                  <p>{c.github.offlineText}</p>
                  <a className="btn btn-ghost" href={`https://github.com/${github.username}`} target="_blank" rel="noopener"><Icon name="github" />{c.github.buttonLabel}</a>
                </div>
              )}
              {ghStats.length > 0 && (
                <div className="gh-stats">{ghStats.map((s) => <div className="gh-stat" key={s.l}><b>{s.v}</b><span>{s.l}</span></div>)}</div>
              )}
              {gh.length > 0 && (
                <div className="gh-scroll">
                  <div className="gh-grid" role="img" aria-label="Contribution graph for the last year">
                    {gh.map((k, i) => <i key={i} style={{ background: lvBg(k) }} />)}
                  </div>
                </div>
              )}
              {github.live && (
                <div className="gh-foot">
                  <span>{c.github.note}</span>
                  {gh.length > 0 && <span className="gh-legend">{c.github.lessLabel}{[0, 1, 2, 3, 4].map((k) => <i key={k} style={{ background: lvBg(k) }} />)}{c.github.moreLabel}</span>}
                </div>
              )}
            </div>
          )}
        </section>

        <section id="ai" className="col">
          <Kicker n="04" label={c.ai.kicker} />
          <h2 className="h2">{c.ai.title}</h2>
          <div className="grid">
            {c.ai.cards.map((card) => (
              <div className="card glass" key={card.title}>
                <span className="icon"><Icon name={card.icon} size={22} /></span>
                <h3 className="h3">{card.title}</h3>
                <p>{card.text}</p>
                {card.button && <button className="btn btn-ghost ac" onClick={() => setChatOpen(true)}><Icon name="chat" />{card.button}</button>}
              </div>
            ))}
          </div>
        </section>

        <section id="experience" className="col">
          <Kicker n="05" label={c.experience.kicker} />
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(340px, 100%), 1fr))' }}>
            {c.experience.jobs.map((j) => (
              <div className="job" key={j.role + j.dates}>
                <span className="icon"><Icon name="briefcase" size={20} /></span>
                <div style={{ minWidth: 0 }}>
                  <div className="when">{j.dates}</div>
                  <h3 className="h3" style={{ margin: '6px 0' }}>{j.role}</h3>
                  <div className="where">{j.company}</div>
                  <p>{j.text}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="row" style={{ gap: 12 }}>
            {c.experience.awards.map((a) => <div className="award" key={a}><Icon name="award" size={22} /><span>{a}</span></div>)}
          </div>
        </section>

        <section id="toolkit" className="col">
          <Kicker n="06" label={c.toolkit.kicker} />
          <h2 className="h2">{c.toolkit.title}</h2>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(250px, 100%), 1fr))' }}>
            {c.toolkit.groups.map((g) => (
              <div className="tool" key={g.name}>
                <div className="tool-h"><Icon name={g.icon} size={20} />{g.name}</div>
                <div className="row" style={{ gap: 8 }}>{g.items.map((x) => <span className="chip" key={x}>{x}</span>)}</div>
              </div>
            ))}
          </div>
        </section>

        <section id="music" className="music">
          <div className="music-photo">
            {c.music.photo ? <img src={c.music.photo} alt={c.music.photoAlt} loading="lazy" /> : <Fallback label={c.music.title} icon="mic" />}
          </div>
          <div className="music-text">
            <Kicker n="07" label={c.music.kicker} />
            <h2 className="h2">{c.music.title}</h2>
            <p className="body">{c.music.text}</p>
            {c.music.url && (
              <div className="row">
                <a className="btn btn-ac" href={c.music.url} target="_blank" rel="noopener"><Icon name="instagram" />{c.music.linkLabel}</a>
              </div>
            )}
          </div>
        </section>

        {c.reels.items.length > 0 && (
          <section id="reels" className="col">
            <div className="reels-head">
              <div className="col" style={{ gap: 14 }}>
                <Kicker n="08" label={c.reels.kicker} />
                <h2 className="h2">{c.reels.title}</h2>
              </div>
              {c.reels.url && <a href={c.reels.url} target="_blank" rel="noopener">{c.reels.seeAllLabel}</a>}
            </div>
            <Reels items={c.reels.items} watchLabel={c.reels.watchLabel} />
          </section>
        )}

        <section id="contact" className="outro">
          <Kicker n="09" label={c.contact.kicker} />
          <h2 className="h2 big">{c.contact.title}</h2>
          <p className="body">{c.contact.text}</p>
          <div className="row">
            {c.contact.email && <a className="btn btn-ac" href={`mailto:${c.contact.email}`}><Icon name="mail" />{c.contact.email}</a>}
            {c.contact.linkedin && <a className="btn btn-ghost" href={c.contact.linkedin} target="_blank" rel="noopener"><Icon name="linkedin" />{c.contact.linkedinLabel}</a>}
            {c.contact.github && <a className="btn btn-ghost" href={c.contact.github} target="_blank" rel="noopener"><Icon name="github" />{c.contact.githubLabel}</a>}
            {c.contact.instagram && <a className="btn btn-ghost" href={c.contact.instagram} target="_blank" rel="noopener"><Icon name="instagram" />{c.contact.instagramLabel}</a>}
          </div>
          <ContactForm f={c.contact.form} />
        </section>

        <footer className="footer"><span onClick={footerTap}>{c.footer.left}</span><span>{c.footer.right}</span></footer>
        {secret && <SecretLogin onClose={() => setSecret(false)} />}
      </div>

      {proj && (
        <>
          <div className="dim" onClick={() => setProj(null)} aria-hidden="true" />
          <div className="sheet" role="dialog" aria-modal="true" aria-label={proj.p.title}>
            <div className="sheet-top">
              <span className="mono" style={{ fontSize: 13, color: 'var(--ac)' }}>{c.ui.projectLabel} {n(proj.i + 1)}</span>
              <button className="ibtn" onClick={() => setProj(null)} aria-label="Close"><Icon name="close" /></button>
            </div>
            <h3>{proj.p.title}</h3>
            {proj.p.image && <img src={proj.p.image} alt={`${proj.p.title} screenshot`} />}
            <div className="lab">{c.ui.aboutLabel}</div>
            <p>{proj.p.about || proj.p.desc}</p>
            <hr />
            <div className="lab mute">{c.ui.builtWithLabel}</div>
            <div className="row" style={{ gap: 8, marginBottom: 22 }}>{proj.p.stack.split('·').map((s) => s.trim()).filter(Boolean).map((s) => <span className="chip g" key={s}>{s}</span>)}</div>
            <div className="row">
              {proj.p.url && (
                <a className="btn btn-ac" href={proj.p.url} target={proj.p.url.startsWith('#') ? undefined : '_blank'} rel="noopener" onClick={() => proj.p.url.startsWith('#') && setProj(null)}>
                  {proj.p.url.startsWith('#') ? c.ui.thisSiteLabel : c.ui.liveSiteLabel}<Icon name="arrow" />
                </a>
              )}
              <button className="btn btn-ghost" onClick={() => { const t = proj.p.title; setProj(null); ask(`Tell me about ${t}`); }}><Icon name="chat" />{c.ui.askAboutLabel}</button>
            </div>
          </div>
        </>
      )}

      {wave && <div className="wfill" key={wave.n} aria-hidden="true" style={{ ['--c' as string]: wave.c }} />}

      {menuOpen && (
        <>
          <div className="scrim" onClick={() => setMenuOpen(false)} aria-hidden="true" />
          <nav className="phone-menu" aria-label="Sections">
            {links.map(([id, label]) => <a key={id} href={`#${id}`} onClick={() => setMenuOpen(false)}><Icon name="arrow" size={16} />{label}</a>)}
            <button onClick={() => { toggleTheme(); setMenuOpen(false); }}><Icon name={theme === 'dark' ? 'sun' : 'moon'} size={16} />{theme === 'dark' ? c.ui.lightMode : c.ui.darkMode}</button>
            <button className="ask" onClick={() => { setMenuOpen(false); setChatOpen(true); }}><Icon name="chat" size={16} />{c.hero.askLabel}</button>
          </nav>
        </>
      )}

      {chatOpen && (
        <div className="chat" role="dialog" aria-label={`${c.aira.name} chat`}>
          <div className="chat-head">
            <div className="chat-id"><span><Icon name="sparkle" size={22} /></span><div><strong>{c.aira.name}</strong><small>{c.aira.subtitle}</small></div></div>
            <button className="ibtn" style={{ background: 'none' }} onClick={() => setChatOpen(false)} aria-label="Close chat"><Icon name="close" /></button>
          </div>
          <div className="chat-body" aria-live="polite">
            {messages.map((m, i) => <div key={i} className={`msg ${m.who}`}>{m.text}</div>)}
            <div ref={chatEnd} />
          </div>
          <div className="qs">
            <div>{c.aira.tryLabel}</div>
            <div className="row" style={{ gap: 8 }}>{c.aira.qa.map((q) => <button key={q.q} onClick={() => ask(q.q)}>{q.q}</button>)}</div>
          </div>
          <form className="chat-in" onSubmit={(e) => { e.preventDefault(); ask(draft); }}>
            <label htmlFor="aira-in" className="sr">Message {c.aira.name}</label>
            <input id="aira-in" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={c.aira.placeholder} autoComplete="off" />
            <button type="submit" aria-label="Send"><Icon name="send" /></button>
          </form>
        </div>
      )}

      {playing && cur && (
        <>
          <div className="dock" role="region" aria-label="Music and Aira">
            <button className="play" onClick={toggleMusic} aria-label="Pause background music"><Icon name="pause" /></button>
            <div className="info"><div>{cur.title}</div><small>{cur.sub}</small></div>
            {tracks.length > 1 && <button className="next" onClick={prevTrack} aria-label="Previous track"><Icon name="prev" size={20} /></button>}
            {tracks.length > 1 && <button className="next" onClick={nextTrack} aria-label="Next track"><Icon name="next" size={20} /></button>}
            <span className="sep" aria-hidden="true" />
            <button className="aira-glow" onClick={() => setChatOpen(true)}><Icon name="sparkle" size={20} />{c.aira.name}</button>
          </div>
          <div className="playing-pill" role="region" aria-label="Music player">
            {tracks.length > 1 && <button className="pp-skip" onClick={prevTrack} aria-label="Previous track"><Icon name="prev" size={16} /></button>}
            <button className="pp-play" onClick={toggleMusic} aria-label="Pause background music"><Icon name="pause" size={16} /></button>
            {tracks.length > 1 && <button className="pp-skip" onClick={nextTrack} aria-label="Next track"><Icon name="next" size={16} /></button>}
            <span className="pp-title">{cur.title}</span>
          </div>
        </>
      )}
      {!chatOpen && <button className="fab aira-glow" onClick={() => setChatOpen(true)}><Icon name="sparkle" size={20} />{c.hero.askLabel}</button>}
    </div>
  );
}

function ContactForm({ f }: { f: SiteContent['contact']['form'] }) {
  const [vibe, setVibe] = useState(0);
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setState('sending');
    setError('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, vibe: f.vibes[vibe]?.label ?? '' }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) { setError(json.error || f.errorText); setState('error'); return; }
      form.reset();
      setState('done');
    } catch {
      setError(f.errorText);
      setState('error');
    }
  };

  return (
    <div className="form glass">
      {state === 'done' ? (
        <div className="done" role="status">
          <span className="ok">{f.successKicker}</span>
          <h3>{f.successTitle}</h3>
          <p>{f.successText}</p>
          <button className="btn btn-glass glass" onClick={() => setState('idle')}>{f.againLabel}</button>
        </div>
      ) : (
        <form onSubmit={submit} noValidate={false}>
          <div className="form-head">
            <h3>{f.title} <small>{f.titleAside}</small></h3>
            <span>{f.tagline}</span>
          </div>
          <div className="fields">
            <div className="field"><label className="lbl" htmlFor="cf-name">{f.nameLabel}</label><input className="inp" id="cf-name" name="name" autoComplete="name" required maxLength={100} placeholder={f.namePlaceholder} /></div>
            <div className="field"><label className="lbl" htmlFor="cf-mail">{f.emailLabel}</label><input className="inp" id="cf-mail" name="email" type="email" autoComplete="email" required maxLength={200} placeholder={f.emailPlaceholder} /></div>
          </div>
          <div style={{ marginTop: 16 }}>
            <div className="lbl">{f.vibeLabel}</div>
            <div className="row" style={{ gap: 8 }} role="radiogroup" aria-label="What is the message about">
              {f.vibes.map((v, i) => <button type="button" key={v.label} className="vibe" role="radio" aria-checked={i === vibe} onClick={() => setVibe(i)}>{v.label}</button>)}
            </div>
          </div>
          <div style={{ marginTop: 16 }}>
            <label className="lbl" htmlFor="cf-msg">{f.messageLabel}</label>
            <textarea className="inp" id="cf-msg" name="message" rows={4} required maxLength={5000} placeholder={f.vibes[vibe]?.placeholder} />
          </div>
          <input className="hp" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <div className="form-foot">
            <span className={state === 'error' ? 'err' : ''} role={state === 'error' ? 'alert' : undefined}>{state === 'sending' ? f.sendingHint : state === 'error' ? error : f.hint}</span>
            <button type="submit" className="btn btn-ac" disabled={state === 'sending'}><Icon name="send" />{state === 'sending' ? f.sendingLabel : f.sendLabel}</button>
          </div>
        </form>
      )}
    </div>
  );
}
