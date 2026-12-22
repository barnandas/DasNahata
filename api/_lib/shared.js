export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const scriptJson = (v) => JSON.stringify(v).replace(/</g, '\\u003c').replace(/\u2028|\u2029/g, '');

export const head = (title, extra = '') => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#D3C1F5">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
${extra}<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Caprasimo&family=Figtree:wght@400;500;600;700&display=swap">
<style>
*{box-sizing:border-box}
html{background:#D3C1F5;-webkit-text-size-adjust:100%}
body{margin:0;color:#3A1B5C;font-family:Figtree,system-ui,sans-serif;font-size:18px;line-height:26px}
[hidden]{display:none!important}
h1,h2,p{margin:0}
h1{font-family:Caprasimo,Georgia,serif;font-weight:400;font-size:44px;line-height:48px;text-wrap:balance}
h1:focus{outline:none}
a{color:inherit}
button,input,textarea{font:inherit;color:inherit}
button{cursor:pointer}
:focus-visible{outline:3px solid #3A1B5C;outline-offset:3px}
.col{position:relative;width:100%;max-width:440px;margin:0 auto}
.btn{display:block;width:100%;min-height:58px;padding:14px 20px;border:0;border-radius:29px;background:#3A1B5C;color:#fff;font-size:19px;line-height:30px;font-weight:700;text-align:center;text-decoration:none}
.btn.light{background:#fff;color:#3A1B5C}
.btn:disabled{opacity:.6;cursor:default}
.link{display:block;margin:0 auto;min-height:48px;padding:10px 12px;border:0;background:none;font-size:18px;font-weight:700;text-decoration:underline;text-align:center}
label{display:block;font-weight:700}
input,textarea{display:block;width:100%;margin-top:8px;padding:13px 16px;border:0;border-radius:12px;background:#fff;font-size:18px;line-height:28px;font-weight:500;appearance:none}
input::placeholder,textarea::placeholder{color:#75608F;opacity:1}
.error{padding:12px 16px;border-radius:12px;background:#fff;color:#A3163F;font-weight:700}
@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}
</style>
`;

export const flower = (x, y, scale, petal, middle, turn = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${scale})"><g fill="${petal}"><circle cy="-24" r="19"/><circle cx="23" cy="-7" r="19"/><circle cx="14" cy="19" r="19"/><circle cx="-14" cy="19" r="19"/><circle cx="-23" cy="-7" r="19"/></g><circle r="13" fill="${middle}"/></g>`;
