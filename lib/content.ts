// Every word on the site lives here. /admin edits a copy of this object in Supabase.
// Fields left out of the saved copy fall back to these defaults.

export type Chip = string;

export interface Project {
  title: string;
  desc: string;
  stack: string; // separated by " · "
  url: string; // empty = no public link, "#top" = this site
  about: string;
  image: string;
}

export interface Job {
  dates: string;
  role: string;
  company: string;
  text: string;
}

export interface ToolGroup {
  name: string;
  icon: 'layers' | 'code' | 'briefcase' | 'sparkle';
  items: Chip[];
}

export interface AiCard {
  icon: 'chat' | 'mic' | 'code';
  title: string;
  text: string;
  button: string; // empty = no button; otherwise opens Aira
}

export interface Track {
  title: string;
  sub: string;
  src: string;
}

export interface Reel {
  url: string;
  caption: string;
  meta: string; // optional tiny line under the caption, e.g. credit and hashtags
}

export interface Mood {
  name: string;
  hex: string;
}

export interface QA {
  q: string;
  a: string;
  keywords: string; // comma separated words that make Aira pick this answer
}

export interface Vibe {
  label: string;
  placeholder: string;
}

export interface SiteContent {
  meta: { title: string; description: string; brand: string; keywords: string; image: string; imageAlt: string };
  nav: { featured: string; projects: string; ai: string; experience: string; toolkit: string; music: string; reels: string; contact: string };
  hero: {
    kicker: string;
    name: string;
    leadBefore: string;
    leadAccent: string;
    leadAfter: string;
    intro: string;
    facts: { label: string; value: string }[];
    askLabel: string;
    resumeLabel: string;
    resumeUrl: string;
  };
  featured: { kicker: string; title: string; text: string; chips: Chip[]; linkLabel: string; url: string; image: string; imageAlt: string; imageRatio: string; imageFit: string };
  projects: { kicker: string; title: string; visible: number; moreLabel: string; lessLabel: string; items: Project[] };
  github: { title: string; username: string; note: string; offlineText: string; buttonLabel: string; lessLabel: string; moreLabel: string; statContributions: string; statActiveDays: string; statStreak: string; streakValue: string; statRepos: string; statFollowers: string };
  ai: { kicker: string; title: string; cards: AiCard[] };
  experience: { kicker: string; jobs: Job[]; awards: string[] };
  toolkit: { kicker: string; title: string; groups: ToolGroup[] };
  music: { kicker: string; title: string; text: string; linkLabel: string; url: string; photo: string; photoAlt: string; tracks: Track[] };
  reels: { kicker: string; title: string; seeAllLabel: string; watchLabel: string; url: string; items: Reel[] };
  contact: {
    kicker: string;
    title: string;
    text: string;
    email: string;
    linkedin: string;
    github: string;
    instagram: string;
    linkedinLabel: string;
    githubLabel: string;
    instagramLabel: string;
    form: {
      title: string;
      titleAside: string;
      tagline: string;
      nameLabel: string;
      namePlaceholder: string;
      emailLabel: string;
      emailPlaceholder: string;
      vibeLabel: string;
      vibes: Vibe[];
      messageLabel: string;
      sendLabel: string;
      sendingLabel: string;
      hint: string;
      sendingHint: string;
      successKicker: string;
      successTitle: string;
      successText: string;
      againLabel: string;
      errorText: string;
    };
  };
  aira: { name: string; subtitle: string; greeting: string; tryLabel: string; placeholder: string; fallback: string; qa: QA[] };
  moods: Mood[];
  footer: { left: string; right: string };
  ui: {
    moodTitle: string;
    lightMode: string;
    darkMode: string;
    projectLabel: string;
    aboutLabel: string;
    builtWithLabel: string;
    liveSiteLabel: string;
    thisSiteLabel: string;
    askAboutLabel: string;
  };
}

const P = (title: string, desc: string, stack: string, url: string, about: string): Project => ({ title, desc, stack, url, about, image: '' });

export const defaultContent: SiteContent = {
  meta: {
    title: 'Anil Thakor · Full-stack developer and singer',
    description: 'Full-stack developer in Ahmedabad building with the MERN stack, Next.js, NestJS and Angular. Creator of Sangeet Easy. Singer on stage as @anilivehere.',
    brand: 'Anil',
    keywords: 'Anil Thakor, full-stack developer, React developer, Next.js developer, MERN, NestJS, Angular, Ahmedabad, Sangeet Easy, singer, anilivehere',
    image: '',
    imageAlt: 'Anil Thakor, full-stack developer and singer',
  },
  nav: { featured: 'Featured', projects: 'Projects', ai: 'AI lab', experience: 'Experience', toolkit: 'Toolkit', music: 'Music', reels: 'Reels', contact: 'Contact' },
  hero: {
    kicker: 'INTRO',
    name: 'Anil Thakor',
    leadBefore: 'Full-stack developer by day. ',
    leadAccent: 'Singer on stage',
    leadAfter: ' by night.',
    intro: 'I build full-stack web apps with the MERN stack, Next.js, NestJS and Angular, and I made Sangeet Easy so singers like me can practise better. Press play and look around.',
    facts: [
      { label: 'Role', value: 'Full-stack developer' },
      { label: 'Based in', value: 'Ahmedabad, India' },
      { label: 'Open to', value: 'Full-stack roles: MERN, Next.js, NestJS, Angular' },
    ],
    askLabel: 'Ask Aira',
    resumeLabel: 'Resume',
    resumeUrl: '/Anil-Thakor-Resume.pdf',
  },
  featured: {
    kicker: 'FEATURED',
    title: 'Sangeet Easy',
    text: 'A full-stack music practice suite that runs in the browser: AI key and BPM detection, pitch and tempo shifting, a vocal remover, Smart Fretboard and Piano visualizers, and a Vocal Wizard range finder.',
    chips: ['Next.js', 'TypeScript', 'Express.js', 'Web Audio API'],
    linkLabel: 'Open sangeeteasy.com',
    url: 'https://www.sangeeteasy.com',
    image: '',
    imageAlt: 'Sangeet Easy screenshot',
    imageRatio: '4:3',
    imageFit: 'cover',
  },
  projects: {
    kicker: 'PROJECTS',
    title: "Things I've built",
    visible: 4,
    moreLabel: 'Show {n} more projects',
    lessLabel: 'Show less',
    items: [
      P('Sangeet Easy', 'Full-stack music practice suite for singers.', 'Next.js · TypeScript · Express.js · Web Audio API', 'https://www.sangeeteasy.com', 'A music practice suite for singers that runs in the browser. It uses the Web Audio API for real-time audio processing, with AI key and BPM detection, pitch and tempo shifting and a vocal remover. Smart Fretboard and Piano visualizers map scales from live audio, and Vocal Wizard finds your vocal range from your microphone.'),
      P('Quick Hands Logistics', 'Multi-role logistics platform with real-time container tracking.', 'AngularJS · NestJS · Firebase', '', 'A logistics platform with separate views for admins, customers and managers. It tracks containers in real time and shows live dashboards, and Firebase Cloud Messaging sends instant status updates between roles. I tuned the front-end state and the backend services so data-heavy supply chain screens respond in under a second.'),
      P('Prospectly', 'AI-powered lead generation and outreach platform.', 'MongoDB · Express.js · React.js · Node.js · OpenAI API', '', 'A sales automation platform that finds leads and writes to them. It uses the OpenAI API to write messages that fit each lead, sends outreach by email, WhatsApp and LinkedIn, and handles replies as they come in. Lead tracking and automatic, personalised follow-ups help turn more leads into customers.'),
      P('Hours Desk', 'Workforce and project management system.', 'Next.js · NestJS · PostgreSQL', '', 'A system for running a team and its projects. It has modules for leads, a Kanban task board, employees, project tracking and attendance check-in and check-out. It tracks hours per project, compares budget with extra hours, and reports on performance through Google Sheets.'),
      P('Chit-Chat', 'Real-time chat app with live messages.', 'React · Socket.io · Node · MongoDB', 'https://chitchat-fullstack-app.onrender.com/', 'Chit-Chat is a full-stack chat app. Messages show up for the other person straight away, without refreshing the page. The live updates run on Socket.io, the server on Node and Express, and the messages are kept in MongoDB.'),
      P('Contactly', 'Contact manager with sign-in.', 'React · Redux Toolkit · Express · MongoDB', 'https://contactly-frontend.vercel.app/', 'Contactly is a contact manager with sign-in. You keep your contacts in one place and add, edit or remove them. The front end uses React with Redux Toolkit, and the API runs on Express with MongoDB.'),
      P('Nasarna Admin', 'Admin dashboard for a donation trust.', 'React · Tailwind · Redux Toolkit', 'https://nasarna-helping-hand-donation-trust.vercel.app/auth/login', "The admin dashboard for the Nasarna Helping Hand donation trust. The trust's team signs in here to manage what runs behind the public donation site."),
      P('Nasarna Donation Site', 'Public site where donors give.', 'React · Tailwind', 'https://nasarna-donation-website.vercel.app/', "The public website of the Nasarna Helping Hand donation trust, where people learn about the trust's work and give. It is built to work with the admin dashboard."),
      P('Portfolio + Aira', 'This site and its AI assistant.', 'Next.js · Supabase · AI chat', '#top', "This website. It brings my code and my music together in one place, and Aira, the AI assistant, answers visitors' questions about my projects, skills and music. Every section is editable from my own admin panel."),
      P('Simon Says', 'Memory game.', 'HTML · CSS · JavaScript', 'https://simon-says-game-khaki.vercel.app/', 'The classic memory game. The game flashes a pattern of colours that grows every round, and you repeat it back without a mistake.'),
      P('Snake', 'Classic snake game.', 'HTML · CSS · JavaScript', 'https://snake-game-dusky-five.vercel.app/', 'The classic snake game. You steer the snake to eat food and grow longer, without running into yourself.'),
    ],
  },
  github: {
    title: 'On GitHub',
    username: 'anilthakor7007',
    note: 'Live from GitHub, refreshed every few hours.',
    offlineText: 'The live numbers will be back soon. Everything I build is on my GitHub profile.',
    buttonLabel: 'See my repos on GitHub',
    lessLabel: 'Less',
    moreLabel: 'More',
    statContributions: 'Contributions this year',
    statActiveDays: 'Active days',
    statStreak: 'Longest streak',
    streakValue: '{n} days',
    statRepos: 'Public repos',
    statFollowers: 'Followers',
  },
  ai: {
    kicker: 'AI LAB',
    title: 'Where AI shows up in my work',
    cards: [
      { icon: 'chat', title: 'Aira, my assistant', text: 'Answers questions about my work, with suggested questions and my resume one tap away.', button: 'Talk to Aira' },
      { icon: 'mic', title: 'AI vocal remover', text: 'In Sangeet Easy, singers take the voice out of any song and practise over the music.', button: '' },
      { icon: 'code', title: 'Building with AI agents', text: 'I plan, review and test with AI coding agents, and ship small, checked changes.', button: '' },
    ],
  },
  experience: {
    kicker: 'EXPERIENCE',
    jobs: [
      { dates: 'Jul 2024 – Nov 2026', role: 'Junior Full-Stack Developer', company: 'WebCreta Technologies, Ahmedabad', text: 'I build and maintain full-stack web apps with the MERN stack, Next.js, NestJS and Angular, connecting responsive screens to REST APIs and backend services, from the UI to the backend logic.' },
      { dates: 'Aug 2023 – Jul 2024', role: 'Office Assistant', company: 'ISRO, Physical Research Laboratory, Ahmedabad', text: 'Office and administrative support at the Physical Research Laboratory.' },
    ],
    awards: [
      'First rank, PGDCA, Gujarat Vidyapith, 2023',
      'First prize, tech presentation at a state-level competition',
      'MERN Stack Certification Course, Apna College',
      'PGDCA, Gujarat Vidyapith, 2022 to 2023 · B.Sc. Chemistry, HNGU Patan, 2018 to 2021',
    ],
  },
  toolkit: {
    kicker: 'TOOLKIT',
    title: 'What I work with',
    groups: [
      { name: 'Frontend', icon: 'layers', items: ['React.js', 'Next.js', 'Angular', 'TypeScript', 'JavaScript', 'Redux Toolkit', 'Tailwind CSS', 'Ant Design', 'shadcn/ui'] },
      { name: 'Backend', icon: 'code', items: ['Node.js', 'Express.js', 'NestJS', 'REST APIs'] },
      { name: 'Data and tools', icon: 'briefcase', items: ['MongoDB', 'PostgreSQL', 'Firebase Cloud Messaging', 'Web Audio API', 'Tally and Busy integration'] },
      { name: 'AI', icon: 'sparkle', items: ['AI-powered development', 'Prompt engineering', 'OpenAI API'] },
    ],
  },
  music: {
    kicker: 'OFF STAGE',
    title: '@anilivehere',
    text: 'I write my own lyrics, post song covers and perform live about once a month. Music is why I built Sangeet Easy.',
    linkLabel: 'Watch covers on Instagram',
    url: 'https://www.instagram.com/anilivehere/',
    photo: '',
    photoAlt: 'Anil performing',
    tracks: [
      { title: 'Late-night code session', sub: 'Lo-fi beat', src: '/audio/late-night-code-session.mp3' },
      { title: 'Monsoon evening', sub: 'Rain and bells in D', src: '/audio/monsoon-evening.mp3' },
      { title: 'Sunrise riyaz', sub: 'Tanpura and flute in C', src: '/audio/sunrise-riyaz.mp3' },
    ],
  },
  reels: {
    kicker: 'REELS',
    title: 'Latest reels',
    seeAllLabel: 'See all on Instagram ↗',
    watchLabel: 'Watch on Instagram',
    url: 'https://www.instagram.com/anilivehere/',
    items: [
      { url: 'https://www.instagram.com/reel/DfMprn9xy2M/', caption: 'Mere nishaan ❤', meta: '@darshanravaldz · #viralreels #music' },
      { url: 'https://www.instagram.com/reel/Dgpe2VUIp6-/', caption: 'Salamat, a true innocent love 😇', meta: '' },
      { url: 'https://www.instagram.com/reel/DeCcLrHIkoG/', caption: 'Emotions in this song 🤌🥹', meta: '' },
    ],
  },
  contact: {
    kicker: 'OUTRO',
    title: 'Need a full-stack developer?',
    text: 'Ahmedabad or remote. I reply within a day.',
    email: 'anilthakor7007@gmail.com',
    linkedin: 'https://www.linkedin.com/in/thakor-anil/',
    github: 'https://github.com/anilthakor7007',
    instagram: 'https://www.instagram.com/anilivehere/',
    linkedinLabel: 'LinkedIn',
    githubLabel: 'GitHub',
    instagramLabel: 'Instagram',
    form: {
      title: 'Slide into my inbox',
      titleAside: '(professionally)',
      tagline: 'avg reply time: faster than npm install',
      nameLabel: 'WHO DIS?',
      namePlaceholder: 'Your name, legend',
      emailLabel: 'WHERE DO I REPLY?',
      emailPlaceholder: 'you@company.com (zero spam, pinky promise)',
      vibeLabel: "WHAT'S THE VIBE?",
      vibes: [
        { label: 'Hire me 💼', placeholder: 'Tell me about the role. I bring code and good vibes.' },
        { label: 'Freelance gig 🛠️', placeholder: 'What are we building, and by when? Bugs welcome, scope creep not.' },
        { label: 'Music collab 🎸', placeholder: 'Which song? I bring the guitar, you bring the chai.' },
        { label: 'Just saying hi 👋', placeholder: 'Say hi. Memes accepted as valid input.' },
      ],
      messageLabel: 'SPILL THE TEA',
      sendLabel: 'Send it',
      sendingLabel: 'Compiling your message…',
      hint: 'Goes straight to my inbox. No bots, just me.',
      sendingHint: 'Running tests on your typos…',
      successKicker: '200 OK ✓',
      successTitle: 'Message deployed to production 🚀',
      successText: 'No bugs found. I will reply within a day, probably with a guitar in the background.',
      againLabel: 'Send another one',
      errorText: '500: my server tripped over a cable. Try again, or email me directly.',
    },
  },
  aira: {
    name: 'Aira',
    subtitle: "Anil's AI assistant",
    greeting: "Hey! I'm Aira. Ask me about Anil's code or his music.",
    tryLabel: 'TRY ASKING',
    placeholder: 'Ask about projects, stack or music…',
    fallback: "I don't know that one yet. The contact form at the bottom reaches Anil directly.",
    qa: [
      { q: 'What has he built?', a: 'Sangeet Easy for singers, plus Quick Hands Logistics, Prospectly and Hours Desk.', keywords: 'built, project, projects, work, made, portfolio, sangeet' },
      { q: 'His tech stack?', a: 'JavaScript and TypeScript, with React, Next.js, Angular, Node.js, Express, NestJS, MongoDB and PostgreSQL.', keywords: 'stack, tech, skills, react, next, angular, node, nest, mongo, postgres, language' },
      { q: 'Does he sing?', a: 'Yes. He posts covers on Instagram as @anilivehere and performs about once a month.', keywords: 'sing, music, song, songs, guitar, instagram, perform, cover, reels' },
      { q: 'Can I hire him?', a: 'He is open to full-stack developer roles across the MERN stack, Next.js, NestJS and Angular, in Ahmedabad or remote.', keywords: 'hire, job, role, available, remote, freelance, contact, email, resume, cv' },
    ],
  },
  moods: [
    { name: 'Sunset', hex: '#f2a65a' },
    { name: 'Monsoon', hex: '#5ec4b6' },
    { name: 'Midnight', hex: '#9b8cff' },
    { name: 'Rose', hex: '#ef7b8b' },
    { name: 'Lime', hex: '#b5d96b' },
  ],
  footer: { left: '© 2027 Anil Thakor · Made in Ahmedabad', right: 'Every word here is edited from my own CMS' },
  ui: {
    moodTitle: 'PICK A MOOD',
    lightMode: 'Light mode',
    darkMode: 'Dark mode',
    projectLabel: 'PROJECT',
    aboutLabel: 'ABOUT THIS PROJECT',
    builtWithLabel: 'BUILT WITH',
    liveSiteLabel: 'Open live site',
    thisSiteLabel: "You're looking at it",
    askAboutLabel: 'Ask Aira about it',
  },
};

// Deep-merge a saved copy over the defaults so new fields always have a value.
export function mergeContent(saved: unknown): SiteContent {
  return merge(defaultContent, saved) as SiteContent;
}

function merge(base: unknown, over: unknown): unknown {
  if (over === undefined || over === null) return base;
  if (Array.isArray(base)) {
    if (!Array.isArray(over)) return base;
    const tpl = base[0];
    return over.map((item) => (tpl !== undefined && isObj(tpl) ? merge(tpl, item) : item));
  }
  if (isObj(base)) {
    if (!isObj(over)) return base;
    const out: Record<string, unknown> = {};
    for (const k of Object.keys(base)) out[k] = merge((base as Record<string, unknown>)[k], (over as Record<string, unknown>)[k]);
    return out;
  }
  return typeof over === typeof base ? over : base;
}

function isObj(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}
