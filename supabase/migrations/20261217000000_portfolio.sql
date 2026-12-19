-- Portfolio CMS tables. Run once in the Supabase SQL editor (or `supabase db push`).

-- The whole site content as one JSON document, edited from /admin.
create table if not exists public.site_content (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- Messages from the contact form.
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  vibe text,
  message text not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists contact_messages_created_at_idx on public.contact_messages (created_at desc);

-- Row Level Security on, with no policies: the anon key can read or write
-- nothing. The site's server uses the service role key, which bypasses RLS.
alter table public.site_content enable row level security;
alter table public.contact_messages enable row level security;

-- Public bucket for photos uploaded from /admin. Files are readable by URL;
-- only the server (service role) can upload.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio', 'portfolio', true, 8388608, array['image/jpeg','image/png','image/webp','image/gif','image/avif'])
on conflict (id) do nothing;
