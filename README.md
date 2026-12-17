# Anil Thakor · portfolio

Next.js site with its own small CMS. Every section, paragraph, project, reel, Aira answer and contact form line is edited at `/admin` and saved in MongoDB.

## What's inside

- **Site** (`/`): intro, Sangeet Easy, projects with detail sheets, live GitHub stats, AI lab, experience, toolkit, music player, Instagram reels (official embed), contact form, Aira chat, light and dark mode, five colour moods.
- **Admin** (`/admin`): password sign-in, a tab per section, add/remove/reorder lists, image upload, and the contact message inbox.
- **Contact form** (`/api/contact`): saves each message in MongoDB and emails it to you through Gmail. Has a hidden spam trap and a simple rate limit.
- **Uploads** (`/api/upload`): admin only, stored on Cloudinary's free plan.

Without a database the site still runs and shows the built-in default content from `lib/content.ts`.

## Run it locally

```bash
npm install
cp .env.example .env.local   # fill in the values below
npm run dev
```

Open http://localhost:3000 and http://localhost:3000/admin.

## Environment variables

| Name | What it's for |
| --- | --- |
| `MONGODB_URI` | MongoDB Atlas connection string (free M0 cluster is enough). Needed to save edits and messages. |
| `MONGODB_DB` | Database name, default `portfolio`. |
| `ADMIN_PASSWORD` | The password for `/admin`. |
| `ADMIN_SECRET` | A long random string that signs the admin cookie, e.g. `openssl rand -base64 32`. |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Image uploads from the admin. |
| `EMAIL_USER`, `EMAIL_PASS` | Gmail address and a Gmail **app password** for sending contact form mail. |
| `CONTACT_TO` | Optional. Where contact mail goes; defaults to `EMAIL_USER`. |
| `GITHUB_USERNAME` | Shown in `.env.example` for reference; the username itself is edited in the admin (GitHub tab). |
| `GITHUB_TOKEN` | Optional. A fine-grained token with no extra permissions; unlocks the contribution graph and streaks. Without it only repo count and followers show. |

## Deploy on Vercel

1. Set the project's Framework Preset to **Next.js** (it was Vite before).
2. Add the environment variables above under Settings → Environment Variables.
3. In MongoDB Atlas, allow access from Vercel (Network Access → `0.0.0.0/0`, or Vercel's IP ranges).
4. Deploy. Then open `/admin`, sign in and press **Save changes** once to store the default content in the database.

## Where things live

- `lib/content.ts`: content types and the default content
- `lib/getContent.ts`: reads and saves the content document (`content` collection, `_id: "site"`)
- `components/Site.tsx`: the whole public page
- `app/admin/*`: the editor, sign-in and message inbox
- `app/globals.css`: the Studio Session design (theme tokens, glass, layout)
