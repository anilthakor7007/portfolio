import type { Metadata, Viewport } from 'next';
import { Fraunces, Inter, JetBrains_Mono } from 'next/font/google';
import { getContent } from '@/lib/getContent';
import { siteUrl } from '@/lib/site';
import './globals.css';

const serif = Fraunces({ subsets: ['latin'], weight: ['600', '700'], variable: '--f-serif', display: 'swap' });
const sans = Inter({ subsets: ['latin'], variable: '--f-sans', display: 'swap' });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--f-mono', display: 'swap' });

export async function generateMetadata(): Promise<Metadata> {
  const c = await getContent();
  const images = c.meta.image ? [{ url: c.meta.image, alt: c.meta.imageAlt }] : undefined;
  return {
    metadataBase: new URL(siteUrl()),
    title: c.meta.title,
    description: c.meta.description,
    keywords: c.meta.keywords.split(',').map((k) => k.trim()).filter(Boolean),
    authors: [{ name: c.hero.name }],
    creator: c.hero.name,
    alternates: { canonical: '/' },
    openGraph: {
      title: c.meta.title,
      description: c.meta.description,
      type: 'profile',
      url: '/',
      siteName: c.hero.name,
      locale: 'en_IN',
      ...(images && { images }),
    },
    twitter: { card: 'summary_large_image', title: c.meta.title, description: c.meta.description, ...(images && { images }) },
    robots: { index: true, follow: true },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#141117' },
    { media: '(prefers-color-scheme: light)', color: '#f6f1ea' },
  ],
};

// Runs before paint so the saved theme and colour show without a flash.
const noFlash = `(function(){try{var d=document.documentElement;var t=localStorage.getItem('anil-theme');if(t!=='light'&&t!=='dark'){t=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'}d.dataset.theme=t;var a=localStorage.getItem('anil-accent');if(a&&/^#[0-9a-f]{6}$/i.test(a)){var c=a;if(t==='light'){c='#'+[1,3,5].map(function(i){return Math.round(parseInt(a.slice(i,i+2),16)*.68).toString(16).padStart(2,'0')}).join('')}d.style.setProperty('--ac',c);var r=parseInt(c.slice(1,3),16),g=parseInt(c.slice(3,5),16),b=parseInt(c.slice(5,7),16);d.style.setProperty('--ac-soft','rgba('+r+','+g+','+b+',0.10)')}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" className={`${serif.variable} ${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: noFlash }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
