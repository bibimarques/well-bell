// Gera o site público do Well Bell (privacidade, termos, bem-estar e exclusão de conta)
// a partir dos mesmos textos do app (src/i18n/*.json, chaves legal.* e deleteAccount.*).
// Uso: SITE_SUPPORT_EMAIL=contato@exemplo.com node scripts/build-site.mjs
// Saída: site-dist/ (fora do git). Publicado pelo GitHub Pages (.github/workflows/site.yml).
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'site-dist');
const read = (path) => readFileSync(join(root, path), 'utf8');

const email = (
  process.env.SITE_SUPPORT_EMAIL ||
  process.env.EXPO_PUBLIC_SUPPORT_EMAIL ||
  ''
).trim();
if (!email) {
  console.error('Defina SITE_SUPPORT_EMAIL (o e-mail de contato mostrado no site).');
  process.exit(1);
}

const updatedOn = read('src/features/legal/legal.ts').match(/LEGAL_UPDATED_ON = '([\d-]+)'/)?.[1];
if (!updatedOn) throw new Error('LEGAL_UPDATED_ON não encontrado em src/features/legal/legal.ts');

const site = JSON.parse(read('scripts/site/strings.json'));
const languages = [
  { code: 'pt-BR', dir: '', app: JSON.parse(read('src/i18n/pt-BR.json')) },
  { code: 'en', dir: 'en', app: JSON.parse(read('src/i18n/en.json')) },
];

const mark = read('assets/brand/mark.svg')
  .replace(/\swidth="\d+"/, '')
  .replace(/\sheight="\d+"/, '')
  .replace('<svg ', '<svg aria-hidden="true" class="mark" ');
const favicon = `data:image/svg+xml,${encodeURIComponent(read('assets/brand/mark.svg'))}`;

const escape = (text) =>
  String(text).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const mailto = `<a href="mailto:${escape(email)}">${escape(email)}</a>`;
/** Escapa o texto e troca {{email}} pelo link de e-mail. */
const fill = (text) => escape(text).replaceAll('{{email}}', mailto);

const css = `
:root{--bg:#FBF4F7;--surface:rgba(255,255,255,.72);--border:#E8DAE6;--text:#2B2140;--muted:#655A7A;--primary:#A8467E;--top:#EEE6FA}
@media (prefers-color-scheme:dark){:root{--bg:#1B1530;--surface:rgba(255,255,255,.06);--border:#3A3052;--text:#F4EEF8;--muted:#B9AECB;--primary:#F59CC4;--top:#2A2148}}
*{box-sizing:border-box}
body{margin:0;font:17px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--text);background:linear-gradient(180deg,var(--top),var(--bg) 420px) no-repeat var(--bg);min-height:100vh}
main{max-width:720px;margin:0 auto;padding:24px 20px 64px}
header{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:32px}
.brand{display:flex;align-items:center;gap:10px;color:var(--text);text-decoration:none;font:500 22px/1 Georgia,"Times New Roman",serif}
.mark{width:36px;height:36px}
.lang{color:var(--muted);font-size:15px}
h1{font:400 clamp(30px,6vw,42px)/1.2 Georgia,"Times New Roman",serif;margin:0 0 12px}
h2{font:600 19px/1.3 system-ui,sans-serif;margin:32px 0 6px}
p,li{color:var(--text)}
.muted{color:var(--muted);font-size:15px}
a{color:var(--primary)}
.card{background:var(--surface);border:1px solid var(--border);border-radius:20px;padding:20px 22px;margin:20px 0}
.card ul{margin:0;padding-left:20px}
.docs{list-style:none;padding:0;margin:0}
.docs li{padding:8px 0;border-bottom:1px solid var(--border)}
.docs li:last-child{border-bottom:0}
footer{margin-top:48px;color:var(--muted);font-size:14px}
`;

function page({ lang, title, path, body }) {
  const strings = site[lang.code];
  const depth = path.split('/').length - 1;
  const up = depth ? '../'.repeat(depth) : './';
  const other = languages.find((l) => l !== lang);
  const fileName = path.split('/').pop();
  const otherHref = `${up}${other.dir ? `${other.dir}/` : ''}${fileName}`;
  const homeHref = `${up}${lang.dir ? `${lang.dir}/` : ''}index.html`;
  return `<!DOCTYPE html>
<html lang="${strings.htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)}</title>
<meta name="description" content="${escape(strings.description)}">
<link rel="icon" href="${favicon}">
<style>${css}</style>
</head>
<body>
<main>
<header>
<a class="brand" href="${homeHref}">${mark}Well Bell</a>
<a class="lang" href="${otherHref}" hreflang="${other.code}">${escape(strings.otherLanguage)}</a>
</header>
${body}
<footer>${escape(strings.footer)} · ${mailto}</footer>
</main>
</body>
</html>
`;
}

function write(path, html) {
  const file = join(out, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}

rmSync(out, { recursive: true, force: true });

for (const lang of languages) {
  const strings = site[lang.code];
  const prefix = lang.dir ? `${lang.dir}/` : '';
  const updated = new Intl.DateTimeFormat(lang.code, { dateStyle: 'long' }).format(
    new Date(`${updatedOn}T12:00:00`),
  );
  const updatedLine = `<p class="muted">${escape(lang.app.legal.updated.replace('{{date}}', updated))}</p>`;
  const back = `<p><a href="index.html">${escape(strings.backHome)}</a></p>`;

  const docLinks = [
    ['privacy.html', strings.docs.privacy],
    ['terms.html', strings.docs.terms],
    ['wellbeing.html', strings.docs.wellbeing],
    ['delete-account.html', strings.docs.deleteAccount],
  ];

  write(
    `${prefix}index.html`,
    page({
      lang,
      title: `Well Bell · ${strings.tagline}`,
      path: `${prefix}index.html`,
      body: `<h1>${escape(strings.tagline)}</h1>
<p>${escape(strings.description)}</p>
<div class="card"><ul>${strings.features.map((f) => `<li>${escape(f)}</li>`).join('')}</ul></div>
<h2>${escape(strings.linksTitle)}</h2>
<ul class="docs">${docLinks.map(([href, label]) => `<li><a href="${href}">${escape(label)}</a></li>`).join('')}</ul>
<h2>${escape(strings.contactTitle)}</h2>
<p>${fill(strings.contactBody)}</p>`,
    }),
  );

  for (const doc of ['privacy', 'terms', 'wellbeing']) {
    const content = lang.app.legal[doc];
    const showsDate = doc !== 'wellbeing';
    write(
      `${prefix}${doc}.html`,
      page({
        lang,
        title: `${content.title} · Well Bell`,
        path: `${prefix}${doc}.html`,
        body: `<h1>${escape(content.title)}</h1>
${showsDate ? updatedLine : ''}
<p>${escape(content.intro)}</p>
${content.sections.map((s) => `<h2>${escape(s.title)}</h2>\n<p>${fill(s.body)}</p>`).join('\n')}
${back}`,
      }),
    );
  }

  const del = strings.deleteAccount;
  write(
    `${prefix}delete-account.html`,
    page({
      lang,
      title: `${strings.docs.deleteAccount} · Well Bell`,
      path: `${prefix}delete-account.html`,
      body: `<h1>${escape(strings.docs.deleteAccount)}</h1>
<p>${escape(del.intro)}</p>
<h2>${escape(del.inAppTitle)}</h2>
<ol>${del.inAppSteps.map((s) => `<li>${escape(s)}</li>`).join('')}</ol>
<h2>${escape(del.emailTitle)}</h2>
<p>${fill(del.emailBody)}</p>
<h2>${escape(del.whatTitle)}</h2>
<p>${escape(lang.app.deleteAccount.items)}</p>
<h2>${escape(del.retentionTitle)}</h2>
<p>${escape(del.retentionBody)}</p>
${back}`,
    }),
  );
}

write('.nojekyll', '');
console.log(`Site gerado em ${out}`);
