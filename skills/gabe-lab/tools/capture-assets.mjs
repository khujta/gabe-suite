/* gabe-lab capture: copy the images and fonts a capture refers to into <lab>/capture/assets/.
 * A reference becomes  assets/<basename>-<sha1(ref)[0:8]>.<ext>  where ref is the site-relative reference
 * (pathname + search for http, the path relative to the app folder for file://), so the name is the same on
 * every machine. Cross-origin and data: references are left alone (the caller keeps the original string). */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const EXT_TYPE = {
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif',
  '.webp': 'image/webp', '.avif': 'image/avif', '.ico': 'image/x-icon', '.bmp': 'image/bmp',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.otf': 'font/otf', '.eot': 'application/vnd.ms-fontobject',
};
const TYPE_EXT = {
  'image/svg+xml': '.svg', 'image/png': '.png', 'image/jpeg': '.jpg', 'image/gif': '.gif', 'image/webp': '.webp',
  'image/avif': '.avif', 'image/x-icon': '.ico', 'image/vnd.microsoft.icon': '.ico', 'image/bmp': '.bmp',
  'font/woff': '.woff', 'font/woff2': '.woff2', 'font/ttf': '.ttf', 'font/otf': '.otf',
  'application/font-woff': '.woff', 'application/font-woff2': '.woff2', 'application/x-font-ttf': '.ttf',
};

const sha8 = (s) => createHash('sha1').update(s).digest('hex').slice(0, 8);

export function createAssets({ outDir, appDir, request }) {
  const cache = new Map(); // abs url -> 'assets/<name>' | '' (not an asset)
  const written = [];
  let origin = null;

  function nameFor(refKey, ext) {
    const base = path.basename(refKey.split('?')[0], path.extname(refKey.split('?')[0])).replace(/[^\w-]/g, '_').slice(0, 40) || 'asset';
    return base + '-' + sha8(refKey) + ext;
  }
  function save(name, body) {
    mkdirSync(path.join(outDir, 'assets'), { recursive: true });
    writeFileSync(path.join(outDir, 'assets', name), body);
    written.push(name);
    return 'assets/' + name;
  }

  /** kind: 'src' (any element that loads a file), 'css' (url() in a stylesheet), 'link' (<a href>, <area href>) */
  async function resolve(abs, kind) {
    const key = kind === 'link' ? 'link:' + abs : abs;
    if (cache.has(key)) return cache.get(key) || null;
    cache.set(key, '');
    let u;
    try { u = new URL(abs); } catch (e) { return null; }
    let result = null;
    try {
      if (u.protocol === 'file:') {
        const file = fileURLToPath(u);
        const ext = path.extname(file).toLowerCase();
        if (EXT_TYPE[ext] && existsSync(file)) {
          const rel = appDir && !path.relative(appDir, file).startsWith('..') ? path.relative(appDir, file).split(path.sep).join('/') : path.basename(file);
          result = save(nameFor(rel, ext), readFileSync(file));
        }
      } else if ((u.protocol === 'http:' || u.protocol === 'https:') && request && (!origin || u.origin === origin)) {
        const ext0 = path.extname(u.pathname).toLowerCase();
        if (kind === 'link' && !EXT_TYPE[ext0]) { cache.set(key, ''); return null; }
        const res = await request.get(abs).catch(() => null);
        const type = ((res && res.headers()['content-type']) || '').split(';')[0].trim().toLowerCase();
        if (res && res.ok() && (/^(image|font)\//.test(type) || TYPE_EXT[type] || EXT_TYPE[ext0])) {
          const ext = EXT_TYPE[ext0] ? ext0 : TYPE_EXT[type] || (type.includes('svg') ? '.svg' : '.png');
          result = save(nameFor(u.pathname + u.search, ext), await res.body());
        }
      }
    } catch (e) { result = null; }
    cache.set(key, result || '');
    return result;
  }

  return {
    resolve,
    setOrigin(o) { origin = o; },
    written,
  };
}
