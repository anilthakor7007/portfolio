import { unstable_cache } from 'next/cache';
import { defaultContent, mergeContent, type SiteContent } from './content';
import { getDb, hasDb } from './db';

type ContentDoc = { _id: string; data: unknown; updatedAt: Date };

export const CONTENT_TAG = 'site-content';

async function load(): Promise<SiteContent> {
  if (!hasDb()) return defaultContent;
  try {
    const db = await getDb();
    const doc = await db.collection<ContentDoc>('content').findOne({ _id: 'site' });
    return mergeContent(doc?.data);
  } catch (err) {
    console.error('Could not read content from MongoDB, showing the defaults.', err);
    return defaultContent;
  }
}

// Cached until the admin saves (the save calls revalidateTag).
export const getContent = unstable_cache(load, ['site-content'], { tags: [CONTENT_TAG] });

// Admin always reads fresh.
export const getContentFresh = load;

export async function saveContent(data: SiteContent): Promise<void> {
  const db = await getDb();
  await db.collection<ContentDoc>('content').updateOne(
    { _id: 'site' },
    { $set: { data: mergeContent(data), updatedAt: new Date() } },
    { upsert: true },
  );
}
