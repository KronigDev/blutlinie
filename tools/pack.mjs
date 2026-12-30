// Packt Spiel, Schrift und WASM in eine einzige Datei, die per Doppelklick läuft.
import { readFileSync as read, writeFileSync, mkdirSync } from 'node:fs';
const web = new URL('../web/', import.meta.url), txt = (f) => read(new URL(f, web), 'utf8'), b64 = (f) => read(new URL(f, web)).toString('base64');
const css = txt('style.css').replace(/url\((fonts\/[^)]+)\)/g, (_, f) => `url(data:font/woff2;base64,${b64(f)})`);
// Module in Abhängigkeitsreihenfolge in je einen Block hüllen; nur `export`/`import` auflösen.
const names = {};
const wrap = (file) => {
  const src = txt(file), out = [...src.matchAll(/^export (?:async )?(?:const|function|class) (\w+)(?:.*?, (H) = )?/gm)].flatMap((m) => m[2] ? [m[1], m[2]] : [m[1]]);
  const id = 'm_' + file.replace('.js', ''); names[file] = id;
  const body = src.replace(/^import \* as (\w+) from '\.\/(.+?)';$/gm, (_, n, f) => `const ${n} = ${names[f]};`)
    .replace(/^import (\{.+?\}) from '\.\/(.+?)';$/gm, (_, n, f) => `const ${n} = ${names[f]};`).replace(/^export /gm, '');
  return file === 'main.js' ? body : `const ${id} = (() => {\n${body}\nreturn { ${out.join(', ')} };\n})();`;
};
const js = ['engine.js', 'text.js', 'audio.js', 'render.js', 'main.js'].map(wrap).join('\n');
const html = txt('index.html').replace('<link rel="stylesheet" href="style.css">', () => `<style>${css}</style>`)
  .replace('<script type="module" src="main.js"></script>', () => `<script type="text/plain" id="wasm">${b64('td.wasm')}</script>\n<script type="module">\n${js}\n</script>`);
mkdirSync(new URL('../dist/', import.meta.url), { recursive: true });
writeFileSync(new URL('../dist/blutlinie.html', import.meta.url), html);
console.log(`dist/blutlinie.html: ${(html.length / 1024).toFixed(0)} KB`);
