# Anil Thakor · portfolio

Next.js site with its own small CMS. Every section, paragraph, project, reel, Aira answer and contact form line is edited at `/admin` and saved in Supabase.

## What's inside

- **Site** (`/`): intro, Sangeet Easy, projects with detail sheets, live GitHub stats, AI lab, experience, toolkit, music player, Instagram reels (official embed), contact form, Aira chat, light and dark mode, five colour moods.
- **Admin** (`/admin`): hidden. Anyone who isn't signed in gets the normal 404 page. To sign in, tap the footer's copyright line ("© 2027 …") 5 times quickly, enter the admin password, and you land on `/admin`. Then: a tab per section, add/remove/reorder lists, image upload, and the contact message inbox.
- **Contact form** (`/api/contact`): saves each message in Supabase and emails it to you through Gmail. Has a hidden spam trap and a simple rate limit.
- **Uploads** (`/api/upload`): admin only, stored in a public Supabase Storage bucket.

Without a database the site still runs and shows the built-in default content from `lib/content.ts`.

## Run it locally

```bash
npm install
cp .env.example .env.local   # fill in the values below
npm run dev
```

Open http://localhost:3000. To reach the admin, tap the footer's copyright line 5 times quickly and enter `ADMIN_PASSWORD`.

## Environment variables

| Name | What it's for |
| --- | --- |
| `SUPABASE_URL` | Your Supabase project URL (Project Settings → API). Needed to save edits, messages and photos. |
| `SUPABASE_SERVICE_ROLE_KEY` | The project's service role key (secret, server only). |
| `SUPABASE_BUCKET` | Optional. Storage bucket for photos, default `portfolio`. |
| `ADMIN_PASSWORD` | The password for `/admin`. |
| `ADMIN_SECRET` | A long random string that signs the admin cookie, e.g. `openssl rand -base64 32`. |
| `EMAIL_USER`, `EMAIL_PASS` | Gmail address and a Gmail **app password** for sending contact form mail. |
| `CONTACT_TO` | Optional. Where contact mail goes; defaults to `EMAIL_USER`. |
| `GITHUB_USERNAME` | Shown in `.env.example` for reference; the username itself is edited in the admin (GitHub tab). |
| `GITHUB_TOKEN` | Optional. A fine-grained token with no extra permissions; unlocks the contribution graph and streaks. Without it only repo count and followers show. |

## Deploy on Vercel

1. Set the project's Framework Preset to **Next.js** (it was Vite before).
2. Add the environment variables above under Settings → Environment Variables.
3. In the Supabase project **portfolio**, open the SQL editor and run `supabase/migrations/20261217000000_portfolio.sql` once. It creates the `site_content` and `contact_messages` tables (Row Level Security on) and the `portfolio` photo bucket.
4. Deploy. Then tap the footer's copyright line 5 times, sign in and press **Save changes** once to store the default content in the database.

## Where things live

- `lib/content.ts`: content types and the default content
- `lib/getContent.ts`: reads and saves the content document (`site_content` table, row `id = 'site'`)
- `components/Site.tsx`: the whole public page
- `lib/supabase.ts`: server-only Supabase client
- `supabase/migrations/`: the SQL for the tables and photo bucket
- `app/admin/*`: the editor and message inbox (404 unless signed in)
- `components/SecretLogin.tsx`: the hidden sign-in box opened from the footer
- `app/globals.css`: the Studio Session design (theme tokens, glass, layout)
