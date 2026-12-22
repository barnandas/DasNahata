// Party details. They live in the PARTY_EVENT environment variable (and any
// edits made on the host page live in private storage), never in this repo.
const TZ = 'America/Los_Angeles';
export const FIELDS = ['name', 'date', 'start', 'end', 'venue', 'street', 'city', 'region', 'replyBy', 'contact', 'phone'];

const noon = (d) => new Date(d + 'T12:00:00Z');
export const longDate = (d, year) => new Intl.DateTimeFormat('en-US', {
  weekday: 'long', month: 'long', day: 'numeric', ...(year ? { year: 'numeric' } : {}), timeZone: 'UTC',
}).format(noon(d));

const clock = (t) => {
  const [h, m] = t.split(':').map(Number);
  return { text: (h % 12 || 12) + (m ? ':' + String(m).padStart(2, '0') : ''), half: h < 12 ? 'am' : 'pm' };
};
export function timeRange(start, end) {
  const a = clock(start), b = clock(end);
  return a.half === b.half ? `${a.text} to ${b.text} ${b.half}` : `${a.text} ${a.half} to ${b.text} ${b.half}`;
}

// Today's date in California as YYYY-MM-DD.
export const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date());
export const repliesOpen = (e) => today() <= e.replyBy;

export function describe(e) {
  return {
    dateLong: longDate(e.date, true),
    dateShort: longDate(e.date, false),
    time: timeRange(e.start, e.end),
    replyBy: longDate(e.replyBy, false),
    streetCity: `${e.street}, ${e.city}`,
    cityRegion: `${e.city}, ${e.region}`,
    maps: 'https://www.google.com/maps/search/?api=1&query=' +
      encodeURIComponent(`${e.venue}, ${e.street}, ${e.city}, ${e.region}`),
    tel: 'tel:' + e.phone.replace(/[^\d+]/g, '').replace(/^(\d{10})$/, '+1$1'),
  };
}

export function checkEvent(input) {
  const e = {};
  for (const f of FIELDS) {
    const v = String(input?.[f] ?? '').trim().slice(0, 120);
    if (!v) return { error: 'Fill in every box before you save.' };
    e[f] = v;
  }
  const isDate = (d) => /^\d{4}-\d\d-\d\d$/.test(d) && !isNaN(noon(d));
  const isTime = (t) => /^([01]\d|2[0-3]):[0-5]\d$/.test(t);
  if (!isDate(e.date) || !isDate(e.replyBy)) return { error: 'Check the dates.' };
  if (!isTime(e.start) || !isTime(e.end) || e.end <= e.start) return { error: 'The end time must be after the start time.' };
  if (e.replyBy > e.date) return { error: 'The reply date must be on or before the party.' };
  return { event: e };
}

const icsText = (s) => s.replace(/\\/g, '\\\\').replace(/([;,])/g, '\\$1').replace(/\r?\n/g, '\\n');
export function calendar(e, code) {
  const at = (t) => e.date.replace(/-/g, '') + 'T' + t.replace(':', '') + '00';
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//dasnahata//party//EN', 'METHOD:PUBLISH',
    'BEGIN:VTIMEZONE', 'TZID:' + TZ,
    'BEGIN:DAYLIGHT', 'TZOFFSETFROM:-0800', 'TZOFFSETTO:-0700', 'TZNAME:PDT', 'DTSTART:20070311T020000', 'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU', 'END:DAYLIGHT',
    'BEGIN:STANDARD', 'TZOFFSETFROM:-0700', 'TZOFFSETTO:-0800', 'TZNAME:PST', 'DTSTART:20071104T020000', 'RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU', 'END:STANDARD',
    'END:VTIMEZONE',
    'BEGIN:VEVENT', 'UID:party-' + code + '@dasnahata.com',
    'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d+/g, ''),
    `DTSTART;TZID=${TZ}:${at(e.start)}`, `DTEND;TZID=${TZ}:${at(e.end)}`,
    'SUMMARY:' + icsText(`${e.name}'s birthday party`),
    'LOCATION:' + icsText(`${e.venue}, ${e.street}, ${e.city}, ${e.region}`),
    'DESCRIPTION:' + icsText(`Questions? Reach ${e.contact} at ${e.phone}`),
    'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n');
}
