// Host passcode: stored only as a salted scrypt hash; sessions are signed cookies.
import { randomBytes, scryptSync, timingSafeEqual, createHmac } from 'node:crypto';

const COOKIE = 'party_host';
const DAYS = 30;
const same = (a, b) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && timingSafeEqual(x, y); };

export function makeConfig(passcode) {
  const salt = randomBytes(16).toString('hex');
  return { salt, hash: scryptSync(passcode, salt, 32).toString('hex'), secret: randomBytes(32).toString('hex') };
}
export const passcodeOk = (cfg, passcode) => same(scryptSync(String(passcode), cfg.salt, 32).toString('hex'), cfg.hash);

export function sessionCookie(cfg) {
  const exp = String(Date.now() + DAYS * 864e5);
  const sig = createHmac('sha256', cfg.secret).update(exp).digest('hex');
  return `${COOKIE}=${exp}.${sig}; Path=/; Max-Age=${DAYS * 86400}; HttpOnly; Secure; SameSite=Strict`;
}
export function signedIn(cfg, req) {
  const m = new RegExp(`(?:^|; )${COOKIE}=(\\d+)\\.([a-f0-9]{64})`).exec(req.headers.cookie || '');
  if (!cfg || !m || Number(m[1]) < Date.now()) return false;
  return same(m[2], createHmac('sha256', cfg.secret).update(m[1]).digest('hex'));
}

// Slows down guessing: ten wrong tries in 15 minutes pauses sign-in.
let misses = [];
export const paused = () => (misses = misses.filter((t) => t > Date.now() - 9e5)).length >= 10;
export const miss = () => { misses.push(Date.now()); };
