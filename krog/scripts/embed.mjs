// Zgradi enodatotečni predogled (vse vgrajeno v en HTML) za ogled znotraj Claude.
// Uporaba: npm run build:embed -> dist-embed/krog-predogled.html
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const dir = 'dist-embed';
let html = readFileSync(join(dir, 'index.html'), 'utf8');
const assets = readdirSync(join(dir, 'assets'));
const js = assets.find((f) => f.endsWith('.js'));
const css = assets.find((f) => f.endsWith('.css'));
const jsCode = readFileSync(join(dir, 'assets', js), 'utf8').replace(/<\/script/gi, '<\\/script');
const cssCode = readFileSync(join(dir, 'assets', css), 'utf8');

html = html
  .replace(/<script type="module"[^>]*src="[^"]+"[^>]*><\/script>/, '')
  .replace(/<link rel="stylesheet"[^>]*href="[^"]+\.css"[^>]*>/, '')
  .replace(/<link rel="(manifest|icon|apple-touch-icon)"[^>]*>\n?/g, '')
  .replace(/<meta name="(apple-mobile-web-app[^"]*|mobile-web-app-capable)"[^>]*>\n?/g, '')
  .replace(/<!doctype html>\s*/i, '')
  .replace(/<\/?html[^>]*>\s*/g, '')
  .replace(/<\/?head>\s*/g, '')
  .replace(/<\/?body>\s*/g, '')
  .replace(/<meta charset[^>]*>\s*/, '')
  .replace(/<meta name="viewport"[^>]*>\s*/, '')
  .replace('<title>Friends</title>', '<title>Friends app</title>\n<meta name="claude:viewport-fit-sides" content="cover">');

html += `\n<style>${cssCode}</style>\n<script type="module">${jsCode}</script>\n`;
writeFileSync(join(dir, 'krog-predogled.html'), html);
console.log('dist-embed/krog-predogled.html', Math.round(html.length / 1024), 'KB');
