import { unstable_cache } from 'next/cache';
import { defaultContent, mergeContent, type SiteContent } from './content';
import { getDb, hasDb } from './supabase';

export const CONTENT_TAG = 'site-content';

async function load(): Promise<SiteContent> {
  if (!hasDb()) return defaultContent;
  try {
    const { data, error } = await getDb().from('site_content').select('data').eq('id', 'site').maybeSingle();
    if (error) throw error;
    return mergeContent(data?.data);
  } catch (err) {
    console.error('Could not read content from Supabase, showing the defaults.', err);
    return defaultContent;
  }
}

// Cached until the admin saves (the save calls revalidateTag).
const cached = unstable_cache(load, ['site-content-v2'], { tags: [CONTENT_TAG] });

// Merge again after the cache, so a copy cached before a new field was added
// still gets that field's default.
export const getContent = async (): Promise<SiteContent> => mergeContent(await cached());

// Admin always reads fresh.
export const getContentFresh = load;

export async function saveContent(data: SiteContent): Promise<void> {
  const { error } = await getDb()
    .from('site_content')
    .upsert({ id: 'site', data: mergeContent(data), updated_at: new Date().toISOString() });
  if (error) throw new Error(error.message);
}
