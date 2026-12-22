import { esc, scriptJson, head } from './shared.js';

const css = `<style>
.page{padding:36px 24px 40px;min-height:100vh;min-height:100svh;display:flex;flex-direction:column;gap:24px}
.total{margin-top:14px;font-size:24px;line-height:32px;font-weight:700}
.list{list-style:none;margin:0;padding:4px 18px;background:#fff;border-radius:14px}
.list li{padding:13px 0;font-size:16px;line-height:23px;overflow-wrap:anywhere}
.list li + li{border-top:2px solid #E9DFFB}
.top{display:flex;justify-content:space-between;gap:12px;font-size:18px;line-height:25px;font-weight:700}
.rm{min-height:44px;margin:0 0 -10px -8px;padding:0 8px;border:0;background:none;font-size:16px;font-weight:600;text-decoration:underline}
.btns{display:grid;gap:10px}
form{display:grid;gap:18px}
.two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
input{min-width:0;min-height:54px}
</style>
`;
const many = (n, one) => `${n} ${n === 1 ? one : one + 's'}`;

export function hostPage(e, d, replies, { code, mode }) {
  const top = head('Host page') + css + '</head><body><main class="col page">';
  const end = (body) => top + body + script(e, d, code) + '</main></body></html>';

  if (mode === 'wait') return end(`<h1>Almost ready</h1><p>Create your host passcode on the private preview first. Then come back here and sign in.</p>`);
  if (mode === 'setup' || mode === 'login') {
    const setup = mode === 'setup';
    return end(`<h1>${setup ? 'Create your host passcode' : 'Who’s coming'}</h1>
<p>${setup ? 'You’ll use it to see replies and change the party details. Use at least 8 characters, and one you don’t use anywhere else.' : 'Enter your host passcode to see the replies.'}</p>
<form id="pass" data-action="${mode}"><div><label for="passcode">Passcode</label><input id="passcode" type="password" autocomplete="${setup ? 'new-password' : 'current-password'}" required></div>
<p class="error" role="alert" hidden></p><button class="btn">${setup ? 'Save passcode' : 'Sign in'}</button></form>`);
  }

  const by = (a) => replies.filter((r) => r.answer === a);
  const sum = (k) => by('yes').reduce((t, r) => t + r[k], 0);
  const people = (r) => [r.kids && many(r.kids, 'kid'), r.adults && many(r.adults, 'adult')].filter(Boolean).join(', ');
  const label = { yes: 'Yes', maybe: 'Maybe', no: 'No' };
  const maybe = by('maybe').length, no = by('no').length;
  const field = (id, text, type = 'text') => `<div><label for="${id}">${text}</label><input id="${id}" name="${id}" type="${type}" value="${esc(e[id])}" required maxlength="120"></div>`;

  return end(`<div id="view" class="btns" style="gap:24px">
<div><h1>Who’s coming</h1>
<p class="total">${replies.length ? `${many(sum('kids'), 'kid')} and ${many(sum('adults'), 'adult')}` : 'No replies yet'}</p>
${replies.length ? `<p>${maybe} said maybe, and ${no} can’t come.</p>` : '<p>Replies show up here as families send them. Reload the page to check.</p>'}</div>
${replies.length ? `<ul class="list">${replies.map((r) => `<li><div class="top"><span>${esc(r.family)}</span><span>${label[r.answer]}</span></div>
${r.answer === 'no' ? '' : `<div>${people(r)}</div>`}${r.note ? `<div>“${esc(r.note)}”</div>` : ''}<button class="rm" type="button" data-remove="${esc(r.id)}">Remove</button></li>`).join('')}</ul>` : ''}
<p class="error" role="alert" hidden></p>
<div class="btns"><button class="btn" type="button" id="copy">Copy reminder text</button>
<button class="btn light" type="button" id="edit">Edit party details</button>
${replies.length ? `<a class="link" href="/party/${esc(code)}/replies.csv">Download replies</a><button class="link" type="button" id="removeAll">Delete all replies</button>` : ''}</div></div>
<form id="details" hidden><h1>Party details</h1>
${field('name', 'Birthday child')}${field('date', 'Date', 'date')}<div class="two">${field('start', 'Starts', 'time')}${field('end', 'Ends', 'time')}</div>
${field('venue', 'Place')}${field('street', 'Street address')}${field('city', 'City')}${field('region', 'State and ZIP')}${field('replyBy', 'Reply by', 'date')}
${field('contact', 'Contact for questions')}${field('phone', 'Contact phone', 'tel')}
<p class="error" role="alert" hidden></p><button class="btn">Save details</button><button class="link" type="button" id="cancel">Cancel</button></form>`);
}

const script = (e, d, code) => `<script>
(() => {
  const P = ${scriptJson({ code, text: `Hi! A reminder that ${e.name}'s birthday party is ${d.dateShort}, ${d.time}, at ${e.venue}, ${d.streetCity}. If you haven't replied yet, please RSVP by ${d.replyBy}: ` })};
  const $ = (id) => document.getElementById(id);
  const run = async (body, near, btn) => {
    const box = near.querySelector('.error');
    box.hidden = true; if (btn) btn.disabled = true;
    try {
      const r = await fetch('/api/party?code=' + encodeURIComponent(P.code), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const j = await r.json();
      if (r.ok) { location.reload(); return; }
      box.textContent = j.error;
    } catch { box.textContent = 'That did not work. Check your connection and try again.'; }
    box.hidden = false; if (btn) btn.disabled = false;
  };
  $('pass')?.addEventListener('submit', (ev) => { ev.preventDefault(); run({ action: ev.target.dataset.action, passcode: $('passcode').value }, ev.target, ev.submitter); });
  const twice = (btn, ask, go) => btn?.addEventListener('click', () => {
    if (btn.dataset.sure) return go();
    const was = btn.textContent; btn.dataset.sure = 1; btn.textContent = ask;
    setTimeout(() => { delete btn.dataset.sure; btn.textContent = was; }, 5000);
  });
  document.querySelectorAll('[data-remove]').forEach((b) => twice(b, 'Tap again to remove this reply', () => run({ action: 'remove', id: b.dataset.remove }, $('view'), b)));
  twice($('removeAll'), 'Tap again to delete every reply', () => run({ action: 'removeAll' }, $('view'), $('removeAll')));
  $('copy')?.addEventListener('click', async () => {
    const text = P.text + location.origin + '/party/' + P.code;
    try { await navigator.clipboard.writeText(text); $('copy').textContent = 'Copied'; }
    catch { const box = $('view').querySelector('.error'); box.textContent = text; box.hidden = false; }
    setTimeout(() => { $('copy').textContent = 'Copy reminder text'; }, 2500);
  });
  const swap = (on) => { $('details').hidden = !on; $('view').hidden = on; scrollTo(0, 0); };
  $('edit')?.addEventListener('click', () => swap(true));
  $('cancel')?.addEventListener('click', () => swap(false));
  $('details')?.addEventListener('submit', (ev) => { ev.preventDefault(); run({ action: 'edit', event: Object.fromEntries(new FormData(ev.target)) }, ev.target, ev.submitter); });
})();
</script>`;
