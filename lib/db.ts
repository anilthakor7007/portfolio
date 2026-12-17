import { MongoClient, type Db } from 'mongodb';

// One shared client per server instance (survives hot reload in dev).
const g = globalThis as unknown as { _mongo?: Promise<MongoClient> };

export function hasDb(): boolean {
  return !!process.env.MONGODB_URI;
}

export async function getDb(): Promise<Db> {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not set');
  if (!g._mongo) g._mongo = new MongoClient(uri).connect();
  const client = await g._mongo;
  return client.db(process.env.MONGODB_DB || 'portfolio');
}
