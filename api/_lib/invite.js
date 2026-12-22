import { esc, scriptJson, head, flower } from './shared.js';

const css = `<style>
.screen{min-height:100vh;min-height:100svh;display:flex;flex-direction:column;isolation:isolate}
html.mint{background:#B7EBD6}
@media (min-width:441px){html,html.mint{background:#BDA3EC}.screen{background:#D3C1F5;overflow:hidden}#invite{overflow:clip}}
#envelope{justify-content:center;align-items:center;overflow:hidden;text-align:center;padding:48px 24px 140px}
#envelope h1{font-size:46px;line-height:50px;margin-bottom:clamp(40px,14vh,130px)}
.env{position:relative;display:block;width:340px;max-width:100%;height:240px;padding:0;border:0;background:none;color:#3A1B5C}
.env .back{position:absolute;inset:0;background:#7B4FC4;border-radius:10px}
.env .flap{position:absolute;inset:0 0 auto;height:150px;z-index:4;transform-origin:50% 0;transition:transform .45s ease-in}
.env svg{display:block;width:100%;height:100%}
.env .card{position:absolute;left:20px;right:20px;top:14px;height:210px;padding-top:16px;z-index:2;background:#FFF7FC;border-radius:8px;font-family:Caprasimo,Georgia,serif;transition:transform .7s ease-out .4s}
.env .card b{display:block;font-weight:400;font-size:min(64px,calc(420px/var(--n)));line-height:70px}
.env .card span{font-size:28px;line-height:34px}
.env .front{position:absolute;inset:0;z-index:3}
.env .seal{position:absolute;left:50%;top:92px;width:96px;height:96px;margin-left:-48px;z-index:5}
.env.open .flap{transform:scaleY(-1);z-index:1}
.env.open .card{transform:translateY(-130px)}
.env.open .seal{display:none}
.env.open + p{visibility:hidden}
#envelope h1{transition:opacity .3s}
#envelope:has(.open) h1{opacity:0}
#envelope p{margin-top:34px;font-size:20px;line-height:28px;font-weight:600}
.hills{position:absolute;left:0;right:0;bottom:0;width:100%;height:130px;display:block;z-index:-1}
#invite{min-height:max(100vh,800px);min-height:max(100svh,800px);text-align:center}
#invite .copy{padding:clamp(20px,6vh,50px) 24px 0}
#invite .lead{font-size:20px;font-weight:600}
#invite h1{margin-top:6px;font-size:min(42px,10.6vw);line-height:1.1}
#invite h1 b{display:block;font-weight:400;font-size:min(100px,25vw,calc(620px/var(--n)));line-height:.98}
#invite .facts{margin-top:clamp(14px,3vh,26px);font-size:min(20px,5.4vw);line-height:30px;font-weight:600}
.garden{position:absolute;left:0;right:0;bottom:70px;height:330px;width:100%;display:block;overflow:visible}
.bar{position:sticky;bottom:0;margin-top:auto;padding:0 24px max(10px,env(safe-area-inset-bottom));background:#7AD3B4}
.bar .btn{position:relative;z-index:1}
.bar svg{position:absolute;left:0;bottom:calc(100% - 1px);width:100%;height:56px;display:block;pointer-events:none}
.bar p{font-size:min(17px,4.6vw);line-height:24px;font-weight:600;margin-top:10px}
.ask,.bar .ask{margin:0;font-size:min(16px,4.3vw);line-height:44px;font-weight:600;text-align:center}
.ask a{display:inline-block;font-weight:700}
form{display:flex;flex-direction:column;gap:22px;padding:32px 24px}
.answers{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:0;padding:0;border:0;min-width:0}
.answers label{position:relative}
.answers input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer}
.answers span{display:block;line-height:60px;border-radius:30px;background:#fff;text-align:center;font-size:19px}
.answers input:checked + span{background:#3A1B5C;color:#fff}
.answers input:focus-visible + span{outline:3px solid #3A1B5C;outline-offset:3px}
.count{display:flex;align-items:center;justify-content:space-between;font-weight:700}
.count + .count{margin-top:12px}
.count div{display:flex;align-items:center;gap:6px}
.count button{width:48px;height:48px;padding:0;border:0;border-radius:24px;background:#fff;font-size:26px;line-height:48px;font-weight:700;touch-action:manipulation}
.count output{width:40px;text-align:center;font-size:24px}
textarea{height:104px;resize:vertical}
.fine{margin-top:14px;text-align:center;font-size:16px;line-height:23px}
.trap{position:absolute;left:-9999px}
#done{background:#B7EBD6}
#done .in{padding:44px 24px 10px;z-index:1}
#done h1{font-size:50px;line-height:53px}
#done .sum{margin-top:16px;font-size:20px;line-height:29px}
#done .where{margin-top:26px;font-size:20px;line-height:29px}
#done h2{font-size:20px;line-height:29px}
#done h2 + div + h2{margin-top:16px}
#done .btns{margin-top:26px;display:grid;gap:12px}
.meadow{margin-top:auto;position:relative;padding:74px 0 18px}
.meadow svg{position:absolute;left:0;bottom:0;width:100%;height:170px;overflow:visible}
.meadow .link{position:relative}
</style>
`;

export const notFoundPage = (msg = "This invitation link isn't right. Check the link in your message, or ask the family who invited you.") =>
  head('Invitation') + `</head><body><main class="col" style="padding:64px 24px"><h1>Hmm, nothing here</h1><p style="margin-top:16px;font-size:20px;line-height:30px">${esc(msg)}</p></main></body></html>`;

export function invitePage(e, d, { code, origin, open }) {
  const title = `${e.name}'s birthday party`;
  const n = Math.max(6, e.name.length + 2);
  const ask = `<p class="ask">Questions? Reach ${esc(e.contact)} at <a href="${esc(d.tel)}">${esc(e.phone)}</a></p>`;
  const og = `<meta name="description" content="You're invited! Tap to open your invitation and RSVP.">
<meta property="og:type" content="website">
<meta property="og:title" content="You're invited to ${esc(title)}">
<meta property="og:description" content="Tap to open your invitation and RSVP.">
<meta property="og:image" content="${esc(origin)}/party-assets/cover.png">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
`;
  return head(title, og) + css + `</head>
<body style="--n:${n}">
<noscript><style>#envelope{display:none!important}#invite[hidden]{display:flex!important}#invite .btn{display:none}</style></noscript>
<main>
<section id="envelope" class="screen col">
<h1 tabindex="-1">Something came for you</h1>
<button class="env" type="button" aria-label="Open the envelope">
<span class="back"></span>
<span class="flap"><svg aria-hidden="true" viewBox="0 0 340 150" preserveAspectRatio="none"><path d="M0 0H340L182 140Q170 150 158 140Z" fill="#9C74DE"/></svg></span>
<span class="card"><b>${esc(e.name)}'s</b><span>birthday party</span></span>
<span class="front"><svg aria-hidden="true" viewBox="0 0 340 240" preserveAspectRatio="none"><path d="M0 0L158 114Q170 123 182 114L340 0V230Q340 240 330 240H10Q0 240 0 230Z" fill="#B391EC"/><path d="M4 236L140 112M336 236L200 112" stroke="#9C74DE" stroke-width="3" stroke-linecap="round"/></svg></span>
<span class="seal"><svg aria-hidden="true" viewBox="-48 -48 96 96">${flower(0, 0, 1, '#F0648F', '#FFF7FC')}</svg></span>
</button>
<p>Tap the envelope to open it</p>
<svg class="hills" aria-hidden="true" viewBox="0 0 390 130" preserveAspectRatio="none"><path d="M0 60C80 0 150 10 215 45C280 75 330 40 390 20V130H0Z" fill="#B7EBD6"/><path d="M0 100C90 60 170 70 230 90C290 108 340 90 390 74V130H0Z" fill="#7AD3B4"/></svg>
</section>

<section id="invite" class="screen col" hidden>
<div class="copy">
<p class="lead">You're invited to</p>
<h1 tabindex="-1"><b>${esc(e.name)}'s</b>birthday party</h1>
<div class="facts"><div>${esc(d.dateLong)}</div><div>${esc(d.time)}</div><div>${esc(e.venue)}</div><div>${esc(d.streetCity)}</div></div>
</div>
<svg class="garden" aria-hidden="true" viewBox="0 30 390 330" preserveAspectRatio="xMidYMax slice">
<path d="M-60 190C0 170 20 160 60 145C120 122 170 150 215 175C280 215 330 170 390 140L450 120V430H-60Z" fill="#B7EBD6"/>
<g stroke="#2F8F74" stroke-width="7" stroke-linecap="round" fill="none"><path d="M54 380C48 260 60 190 56 112"/><path d="M118 380C124 280 108 240 116 186"/><path d="M334 380C344 240 326 170 338 78"/><path d="M268 380C262 290 276 250 268 206"/></g>
<g fill="#2F8F74"><path d="M53 230C20 226 8 200 6 180C34 182 54 200 53 230Z"/><path d="M54 196C82 192 94 170 96 152C70 154 54 172 54 196Z"/><path d="M334 200C300 196 288 172 286 152C314 154 334 172 334 200Z"/><path d="M336 160C366 156 378 134 380 116C354 118 336 134 336 160Z"/></g>
${flower(60, 100, 1.3, '#F0648F', '#FFF7FC')}${flower(116, 182, 0.8, '#FFF7FC', '#F0648F', 20)}${flower(338, 82, 1.1, '#F2694C', '#FFF7FC', 12)}${flower(268, 200, 0.9, '#8A5CD1', '#FFF7FC', -14)}
<g transform="translate(196 138) rotate(-10)"><path d="M0 0C-10-34-46-34-44-8C-43 8-20 12 0 4C-18 14-26 34-10 36C0 37 2 18 0 4Z" fill="#F2694C"/><path d="M0 0C10-34 46-34 44-8C43 8 20 12 0 4C18 14 26 34 10 36C0 37-2 18 0 4Z" fill="#F0648F"/><path d="M0-10V24" stroke="#3A1B5C" stroke-width="5" stroke-linecap="round"/></g>
</svg>
<div class="bar">
<svg aria-hidden="true" viewBox="0 0 390 56" preserveAspectRatio="none"><path d="M0 40C80 4 150 12 210 26C280 42 330 24 390 4V56H0Z" fill="#7AD3B4"/></svg>
${open ? `<button class="btn" type="button" id="toForm">RSVP</button><p>Please reply by ${esc(d.replyBy)}</p>` : '<p>Replies are now closed.</p>'}
${ask}
</div>
</section>

<section id="form" class="screen col" hidden>
<form novalidate>
<h1 tabindex="-1">Can you come?</h1>
<fieldset class="answers"><legend class="trap">Your answer</legend>
<label><input type="radio" name="answer" value="yes" checked><span>Yes!</span></label>
<label><input type="radio" name="answer" value="maybe"><span>Maybe</span></label>
<label><input type="radio" name="answer" value="no"><span>No</span></label>
</fieldset>
<div><label for="family">Your family's name</label><input id="family" name="family" maxlength="80" autocomplete="off" placeholder="The Lee family"></div>
<div id="counts">
<div class="count"><span>Kids coming</span><div><button type="button" data-step="kids:-1" aria-label="One fewer kid">−</button><output id="kids" aria-live="polite">1</output><button type="button" data-step="kids:1" aria-label="One more kid">+</button></div></div>
<div class="count"><span>Adults coming</span><div><button type="button" data-step="adults:-1" aria-label="One fewer adult">−</button><output id="adults" aria-live="polite">1</output><button type="button" data-step="adults:1" aria-label="One more adult">+</button></div></div>
</div>
<div><label for="note">A note for ${esc(e.name)}</label><textarea id="note" name="note" maxlength="500" placeholder="Optional"></textarea></div>
<div class="trap" aria-hidden="true"><label>Leave this empty<input name="website" tabindex="-1" autocomplete="off"></label></div>
<p class="error" id="error" role="alert" hidden></p>
<div><button class="btn" id="send">Send RSVP</button><p class="fine">Only ${esc(e.name)}'s family sees your answers.</p></div>
</form>
</section>

<section id="done" class="screen col" hidden>
<div class="in">
<h1 tabindex="-1" id="doneTitle"></h1>
<p class="sum" id="doneText"></p>
<div id="going">
<div class="where"><h2>${esc(d.dateLong)}</h2><div>${esc(d.time)}</div><h2>${esc(e.venue)}</h2><div>${esc(e.street)}<br>${esc(d.cityRegion)}</div></div>
<div class="btns"><a class="btn" id="cal" href="/party/${esc(code)}/calendar.ics">Add to calendar</a><a class="btn light" href="${esc(d.maps)}" target="_blank" rel="noopener">Get directions</a></div>
</div>
${ask}
</div>
<div class="meadow"><svg aria-hidden="true" viewBox="0 0 390 170" preserveAspectRatio="xMidYMax slice"><path d="M-60 100C0 80 40 55 90 55C150 55 180 70 215 82C280 104 330 72 450 40V170H-60Z" fill="#7AD3B4"/>${flower(46, 82, 0.9, '#F0648F', '#FFF7FC')}${flower(344, 56, 1.05, '#8A5CD1', '#FFF7FC', 14)}</svg>
${open ? '<button class="link" type="button" id="change">Change your RSVP</button>' : ''}</div>
</section>
</main>
<script>
(() => {
  const P = ${scriptJson({ code, open, replyBy: d.replyBy, gcal: googleCalendar(e, title) })};
  const $ = (id) => document.getElementById(id);
  const KEY = 'party-' + P.code;
  let store = {}; // this phone's reply; falls back to memory when storage is blocked
  try { store = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch {} };
  const screens = ['envelope', 'invite', 'form', 'done'];
  const show = (name, push = true) => {
    screens.forEach((s) => { $(s).hidden = s !== name; });
    document.documentElement.classList.toggle('mint', name === 'done');
    scrollTo(0, 0);
    $(name).querySelector('h1').focus({ preventScroll: true });
    if (push) history.pushState({ s: name }, ''); else history.replaceState({ s: name }, '');
  };
  addEventListener('popstate', (ev) => { if (ev.state?.s) show(ev.state.s, false); });

  const post = async (body) => {
    const r = await fetch('/api/party?code=' + encodeURIComponent(P.code), {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    });
    const j = await r.json();
    if (!r.ok) throw Object.assign(new Error(j.error), { said: true });
    return j;
  };

  const n = { kids: 1, adults: 1 };
  const form = document.querySelector('form');
  const sync = () => {
    for (const k in n) $(k).textContent = n[k];
    $('counts').hidden = form.answer.value === 'no';
  };
  form.addEventListener('change', sync);
  form.addEventListener('input', () => fail(''));
  form.addEventListener('click', (ev) => {
    const step = ev.target.dataset?.step?.split(':');
    if (!step) return;
    n[step[0]] = Math.min(9, Math.max(0, n[step[0]] + Number(step[1])));
    sync();
  });

  const fill = (r) => {
    form.answer.value = r.answer; form.family.value = r.family; form.note.value = r.note;
    if (r.answer !== 'no') { n.kids = r.kids; n.adults = r.adults; }
    sync();
  };
  const people = (r) => [r.kids && r.kids + (r.kids === 1 ? ' kid' : ' kids'), r.adults && r.adults + (r.adults === 1 ? ' adult' : ' adults')].filter(Boolean).join(' and ');
  const finish = (r, push) => {
    $('doneTitle').textContent = { yes: 'See you at the party!', maybe: 'We hope you can make it!', no: 'Thanks for letting us know' }[r.answer];
    $('doneText').textContent = r.answer === 'yes' ? 'Your RSVP is in for ' + people(r) + '.'
      : r.answer === 'maybe' ? "You're down as a maybe for " + people(r) + '. Please update your answer by ' + P.replyBy + '.'
      : "We'll miss you! If your plans change, you can update your answer until " + P.replyBy + '.';
    $('going').hidden = r.answer === 'no';
    show('done', push);
  };

  const fail = (msg) => { $('error').textContent = msg; $('error').hidden = !msg; if (msg) $('error').scrollIntoView({ block: 'center' }); };
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    if ($('send').disabled) return;
    fail('');
    if (form.website.value) return;
    if (!form.family.value.trim()) { fail("Add your family's name."); form.family.focus(); return; }
    if (form.answer.value !== 'no' && n.kids + n.adults === 0) { fail('Add at least one person, or choose no.'); return; }
    if (!store.id) {
      store.id = [...crypto.getRandomValues(new Uint8Array(16))].map((x) => x.toString(16).padStart(2, '0')).join('');
      keep(); // kept before sending, so a retry updates the same reply
    }
    $('send').disabled = true; $('send').textContent = 'Sending…';
    try {
      const { reply } = await post({ action: 'reply', id: store.id, answer: form.answer.value, family: form.family.value, kids: n.kids, adults: n.adults, note: form.note.value });
      store.sent = true; keep();
      finish(reply);
    } catch (err) {
      fail(err.said ? err.message : 'That did not send. Check your connection and try again.');
    }
    $('send').disabled = false; $('send').textContent = 'Send RSVP';
  });

  $('toForm')?.addEventListener('click', () => show('form'));
  $('change')?.addEventListener('click', () => show('form'));
  if (/Android/i.test(navigator.userAgent)) { $('cal').href = P.gcal; $('cal').target = '_blank'; $('cal').rel = 'noopener'; }

  const env = document.querySelector('.env');
  env.addEventListener('click', () => {
    if (env.classList.contains('open')) return;
    env.classList.add('open');
    setTimeout(() => show('invite'), matchMedia('(prefers-reduced-motion: reduce)').matches ? 250 : 1800);
  });
  history.replaceState({ s: 'envelope' }, '');

  // Families who already replied from this phone go straight to their answer.
  if (store.sent && store.id) post({ action: 'load', id: store.id }).then(({ reply }) => {
    if (reply) { fill(reply); if (!env.classList.contains('open')) finish(reply, false); }
  }).catch(() => {});
})();
</script>
</body>
</html>`;
}

function googleCalendar(e, title) {
  const at = (t) => e.date.replace(/-/g, '') + 'T' + t.replace(':', '') + '00';
  return 'https://calendar.google.com/calendar/render?' + new URLSearchParams({
    action: 'TEMPLATE', text: title, dates: at(e.start) + '/' + at(e.end), ctz: 'America/Los_Angeles',
    location: `${e.venue}, ${e.street}, ${e.city}, ${e.region}`, details: `Questions? Reach ${e.contact} at ${e.phone}`,
  });
}
