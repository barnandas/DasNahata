import { readJson, writeJson, listPaths, removePaths } from './_lib/store.js';
import { FIELDS, checkEvent, describe, repliesOpen, calendar } from './_lib/event.js';
import { makeConfig, passcodeOk, sessionCookie, signedIn, paused, miss } from './_lib/auth.js';
import { invitePage, notFoundPage } from './_lib/invite.js';
import { hostPage } from './_lib/host.js';

// Test replies on preview links never mix with real ones.
const ENV = process.env.VERCEL_ENV || 'development';
const REPLIES = `${ENV}/replies/`;
const EVENT = `${ENV}/event.json`;
const HOST = 'config/host.json';
const MAX_REPLIES = 200;

const loadEvent = async () => (await readJson(EVENT)) || JSON.parse(process.env.PARTY_EVENT);
const loadReplies = async () => {
  const all = await Promise.all((await listPaths(REPLIES)).map(readJson));
  return all.filter(Boolean).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
};
const isId = (id) => typeof id === 'string' && /^[a-f0-9]{32}$/.test(id);
const count = (n) => (Number.isInteger(n) && n >= 0 && n <= 9 ? n : null);

function checkReply(b) {
  if (!isId(b.id)) return { error: 'Something went wrong. Reload the page and try again.' };
  if (!['yes', 'maybe', 'no'].includes(b.answer)) return { error: 'Choose yes, maybe or no.' };
  const family = String(b.family ?? '').trim().slice(0, 80);
  if (!family) return { error: "Add your family's name." };
  const kids = b.answer === 'no' ? 0 : count(b.kids), adults = b.answer === 'no' ? 0 : count(b.adults);
  if (kids === null || adults === null) return { error: 'Check the number of people coming.' };
  if (b.answer !== 'no' && kids + adults === 0) return { error: 'Add at least one person, or choose no.' };
  return { reply: { id: b.id, answer: b.answer, family, kids, adults, note: String(b.note ?? '').trim().slice(0, 500) } };
}

const csvCell = (v) => {
  let s = String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; // stops spreadsheets running it as a formula
  return '"' + s.replace(/"/g, '""') + '"';
};

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  const html = (status, body) => { res.statusCode = status; res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.end(body); };
  const json = (status, body) => { res.statusCode = status; res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(body)); };

  try {
    const url = new URL(req.url, 'http://x');
    const code = url.searchParams.get('code');
    if (!process.env.PARTY_CODE || code !== process.env.PARTY_CODE) {
      return req.method === 'GET' ? html(404, notFoundPage()) : json(404, { error: 'This invitation link is not right.' });
    }

    if (req.method === 'GET') {
      const view = url.searchParams.get('view');
      const event = await loadEvent();
      if (view === 'invite') {
        const origin = `https://${req.headers['x-forwarded-host'] || req.headers.host}`;
        return html(200, invitePage(event, describe(event), { code, origin, open: repliesOpen(event) }));
      }
      if (view === 'ics') {
        res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
        res.setHeader('Content-Disposition', 'inline; filename="party.ics"');
        return res.end(calendar(event, code));
      }
      const cfg = await readJson(HOST);
      const ok = signedIn(cfg, req);
      if (view === 'csv') {
        if (!ok) return html(403, notFoundPage());
        const rows = [['Family', 'Answer', 'Kids', 'Adults', 'Note', 'Replied'],
          ...(await loadReplies()).map((r) => [r.family, r.answer, r.kids, r.adults, r.note, r.createdAt])];
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', 'attachment; filename="party-replies.csv"');
        return res.end('\ufeff' + rows.map((r) => r.map(csvCell).join(',')).join('\r\n'));
      }
      if (view === 'host') {
        // The passcode can only be created on a preview link, which Vercel keeps private.
        const mode = ok ? 'in' : cfg ? 'login' : ENV === 'production' ? 'wait' : 'setup';
        return html(200, hostPage(event, describe(event), mode === 'in' ? await loadReplies() : [], { code, mode }));
      }
      return html(404, notFoundPage());
    }

    if (req.method !== 'POST' || !/^application\/json/.test(req.headers['content-type'] || '')) return json(405, { error: 'Not allowed.' });
    const b = req.body && typeof req.body === 'object' ? req.body : {};

    if (b.action === 'reply') {
      const { reply, error } = checkReply(b);
      if (error) return json(400, { error });
      const event = await loadEvent();
      if (!repliesOpen(event)) return json(403, { error: `Replies have closed. Please reach ${event.contact} at ${event.phone}.` });
      const path = REPLIES + reply.id + '.json';
      const before = await readJson(path);
      if (!before && (await listPaths(REPLIES)).length >= MAX_REPLIES) return json(403, { error: `Please reach ${event.contact} at ${event.phone} to reply.` });
      const now = new Date().toISOString();
      const saved = { ...reply, createdAt: before?.createdAt || now, updatedAt: now };
      await writeJson(path, saved);
      return json(200, { reply: saved });
    }
    if (b.action === 'load') {
      return json(200, { reply: isId(b.id) ? await readJson(REPLIES + b.id + '.json') : null });
    }

    const cfg = await readJson(HOST);
    if (b.action === 'setup') {
      if (cfg || ENV === 'production') return json(403, { error: 'The passcode is already set.' });
      if (typeof b.passcode !== 'string' || b.passcode.length < 8 || b.passcode.length > 100) return json(400, { error: 'Use at least 8 characters.' });
      const made = makeConfig(b.passcode);
      await writeJson(HOST, made, { overwrite: false });
      res.setHeader('Set-Cookie', sessionCookie(made));
      return json(200, { ok: true });
    }
    if (b.action === 'login') {
      if (paused()) return json(429, { error: 'Too many tries. Wait 15 minutes.' });
      if (!cfg || String(b.passcode ?? '').length > 100 || !passcodeOk(cfg, b.passcode ?? '')) { miss(); return json(403, { error: "That passcode isn't right." }); }
      res.setHeader('Set-Cookie', sessionCookie(cfg));
      return json(200, { ok: true });
    }

    if (!signedIn(cfg, req)) return json(403, { error: 'Sign in again to do that.' });
    if (b.action === 'edit') {
      const { event, error } = checkEvent(b.event);
      if (error) return json(400, { error });
      await writeJson(EVENT, event);
      return json(200, { ok: true });
    }
    if (b.action === 'remove') {
      if (!isId(b.id)) return json(400, { error: 'That reply was not found.' });
      await removePaths([REPLIES + b.id + '.json']);
      return json(200, { ok: true });
    }
    if (b.action === 'removeAll') {
      await removePaths(await listPaths(REPLIES));
      return json(200, { ok: true });
    }
    return json(400, { error: 'Not allowed.' });
  } catch (e) {
    console.error('party error', e?.name, e?.message);
    if (req.method === 'GET') return html(500, notFoundPage('This page could not load. Please try again in a minute.'));
    return json(500, { error: 'That did not save. Check your connection and try again.' });
  }
}
