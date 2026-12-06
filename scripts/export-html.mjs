import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const dist = new URL('../dist/', import.meta.url);
const assetType = { webp: 'image/webp', woff2: 'font/woff2' };
const assetPath = /(?:\.\/|\/)?assets\/[\w.-]+\.(webp|woff2)\b/g;
const inlined = new Map();

function readAsset(path) {
  return readFileSync(new URL(path.replace(/^\/?(?:\.\/)?/, ''), dist));
}

function inlineAssets(source) {
  return source.replace(assetPath, (path, extension) => {
    if (!inlined.has(path)) {
      inlined.set(path, `data:${assetType[extension]};base64,${readAsset(path).toString('base64')}`);
    }
    return inlined.get(path);
  });
}

const licenses = [
  '@fontsource-variable/bricolage-grotesque/LICENSE',
  '@fontsource-variable/dm-sans/LICENSE',
  'lucide-react/LICENSE',
  'react/LICENSE',
  'react-dom/LICENSE',
  'react-router/LICENSE.md',
  'react-router-dom/LICENSE.md',
  'scheduler/LICENSE',
].map(path => `${path}\n${readFileSync(new URL(`../node_modules/${path}`, import.meta.url), 'utf8')}`)
  .join('\n\n').replaceAll('-->', '--&gt;');

const index = readFileSync(new URL('index.html', dist), 'utf8');
const standalone = index
  .replace('<html lang="pt-BR">', `<html lang="pt-BR" data-offline="true">\n<!-- Licenças das dependências\n${licenses}\n-->`)
  .replace(/\s*<link rel="preload"[^>]+>/g, '')
  .replace(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/, (_, path) => {
    return `<style>\n${inlineAssets(readAsset(path).toString('utf8'))}\n</style>`;
  })
  .replace(/<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/, (_, path) => {
    const script = inlineAssets(readAsset(path).toString('utf8')).replace(/<(?=\/script)/gi, '\\x3c');
    return `<script type="module">\n${script}\n</script>`;
  });

const destination = resolve(process.argv[2] ?? 'dist/amajaton-previa.html');
writeFileSync(destination, standalone);
console.log(`Prévia HTML gravada em ${destination}`);
