import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root = fileURLToPath(new URL('..', import.meta.url));
const output = path.join(root, 'dist');
fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output);
for (const name of ['index.html','about.html','pricing.html','privacy.html','features.html','admin.html','landing.css','content.css','navigation.css','product-motion.css','support.css','styles.css','pages.css','landing.js','product-motion.js','script.js','logo.png','favicon.ico','apple-touch-icon.png','robots.txt','sitemap.xml','images','en','app','listing','verified','verify-error','.well-known']) {
 fs.cpSync(path.join(root,name),path.join(output,name),{recursive:true});
}
console.log('Packaged public site into dist.');

// Both localized pages use the same Expo application, even without client JS.
if (process.env.NESTD_WEB_URL) {
  const origin = new URL(process.env.NESTD_WEB_URL);
  if (origin.protocol !== 'https:' || origin.username || origin.password ||
      origin.pathname !== '/' || origin.search || origin.hash) {
    throw Error('NESTD_WEB_URL must be an HTTPS origin');
  }
  for (const [file, lang] of [['index.html','nl'], ['en/index.html','en']]) {
    const target = path.join(output, file);
    const page = fs.readFileSync(target, 'utf8');
    const href = new URL('/welcome?lang=' + lang, origin);
    const nl = 'Waar wil je wonen?';
    const en = 'Where do you want to live?';
    const result = page
      .replace(/<h1>[\s\S]*?<\/h1>/, `<h1 data-nl="${nl}" data-en="${en}">${lang === 'nl' ? nl : en}</h1>`)
      .replace(/class="search-entry" hidden(?:="")?/, 'class="search-entry"')
      .replace(/data-search-link="([a-zA-Z]+)"/g, (attr, city) => {
        const url = new URL(href);
        if (city !== 'all') url.searchParams.set('city', city);
        return attr + ' href="' + url.href.replaceAll('&','&amp;') + '"';
      });
    if (!result.includes('href="' + href + '"')) throw Error('Missing web search CTA in ' + file);
    fs.writeFileSync(target, result);
  }
}
