// Small JSON documents in the private Vercel Blob store. PARTY_LOCAL=1 keeps
// them in memory instead, for local testing.
import { put, get, list, del } from '@vercel/blob';

const local = process.env.PARTY_LOCAL ? new Map() : null;

export async function readJson(path) {
  if (local) return local.has(path) ? JSON.parse(local.get(path)) : null;
  const r = await get(path, { access: 'private', useCache: false });
  if (!r || !r.stream) return null;
  return JSON.parse(await new Response(r.stream).text());
}

export async function writeJson(path, data, { overwrite = true } = {}) {
  const body = JSON.stringify(data);
  if (local) {
    if (!overwrite && local.has(path)) throw new Error('exists');
    local.set(path, body);
    return;
  }
  await put(path, body, {
    access: 'private', contentType: 'application/json',
    addRandomSuffix: false, allowOverwrite: overwrite, cacheControlMaxAge: 60,
  });
}

export async function listPaths(prefix) {
  if (local) return [...local.keys()].filter((k) => k.startsWith(prefix));
  const out = [];
  let cursor;
  do {
    const r = await list({ prefix, cursor, limit: 1000 });
    out.push(...r.blobs.map((b) => b.pathname));
    cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor);
  return out;
}

export async function removePaths(paths) {
  if (!paths.length) return;
  if (local) { paths.forEach((p) => local.delete(p)); return; }
  await del(paths);
}
