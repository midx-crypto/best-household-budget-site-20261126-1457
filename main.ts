// The Pantry Ledger — make.fun program/v1 entrypoint (Node 22, stdlib only).
// It copies this repository's app/ and screenshots/ into the output directory
// and writes /output/dossier.json with the vendored make.fun library, so the
// judge can read the site's screenshots and source outline. The vendored
// library at vendor/makefun-frontend.ts is the kit's copy, left untouched.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   MAKEFUN_OUTPUT_DIR=/tmp/pantry-out node main.ts

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  APP_PATH_MAX_BYTES,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  INDEX_HTML_MAX_BYTES,
  buildDossier,
  type DossierCaps,
} from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps: only text_max_bytes shapes the bytes; the rest refuse
// an entry the scorer would refuse (more than 4 screenshots or one over
// 256 KiB; more than 993 files and directories in app/ or 16 MiB of app files).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(refusalReport(out, caps, err));
  process.exitCode = 1;
}

// ---- refusal reporting: every reason buildDossier would refuse, one line each ----

function refusalReport(dir: string, caps: DossierCaps, err: Error): string {
  const found: string[] = [];
  const n = (v: number): string => v.toLocaleString('en-US');

  const appDir = join(dir, 'app');
  try {
    if (!lstatSync(appDir).isDirectory()) {
      found.push('dossier: app/ is missing or not a directory');
    } else {
      let entries = 0;
      let total = 0;
      const stack: string[] = [''];
      while (stack.length > 0) {
        const rel = stack.pop()!;
        for (const e of readdirSync(rel === '' ? appDir : join(appDir, rel), { withFileTypes: true })) {
          const path = rel === '' ? e.name : `${rel}/${e.name}`;
          if (Buffer.byteLength(path) > APP_PATH_MAX_BYTES) {
            found.push(`dossier cap: app/${path} is a path of ${n(Buffer.byteLength(path))} bytes (max ${n(APP_PATH_MAX_BYTES)})`);
          }
          entries++;
          const st = lstatSync(join(appDir, path));
          if (st.isDirectory()) stack.push(path);
          else if (st.isFile()) total += st.size;
          else found.push(`dossier: app/${path} is a symbolic link or special file`);
        }
      }
      if (entries > (caps.app_max_files ?? Infinity)) {
        found.push(`dossier cap: app/ has ${n(entries)} files and directories (max ${n(caps.app_max_files!)})`);
      }
      if (total > (caps.app_max_bytes ?? Infinity)) {
        found.push(`dossier cap: app/'s files come to ${n(total)} bytes (max ${n(caps.app_max_bytes!)})`);
      }
      try {
        const indexBytes = lstatSync(join(appDir, 'index.html')).size;
        if (indexBytes > INDEX_HTML_MAX_BYTES) {
          found.push(`dossier cap: app/index.html is ${n(indexBytes)} bytes (max ${n(INDEX_HTML_MAX_BYTES)})`);
        }
      } catch {
        found.push('dossier: app/index.html is missing');
      }
    }
  } catch {
    found.push('dossier: app/ cannot be read');
  }

  const shotsDir = join(dir, 'screenshots');
  try {
    if (!lstatSync(shotsDir).isDirectory()) {
      found.push('dossier: screenshots/ is missing or not a directory');
    } else {
      const shots = readdirSync(shotsDir, { withFileTypes: true })
        .filter((e) => e.isFile() && !e.name.startsWith('.'))
        .map((e) => e.name)
        .sort();
      const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
      const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
      if (shots.length === 0) found.push('dossier: screenshots/ holds no image');
      if (shots.length > maxShots) {
        found.push(`dossier cap: screenshots/ has ${n(shots.length)} files (max ${n(maxShots)})`);
      }
      for (const name of shots) {
        if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
          found.push(`dossier: screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters, not starting with . or -`);
        }
        const bytes = lstatSync(join(shotsDir, name)).size;
        if (bytes > maxShotBytes) {
          found.push(`dossier cap: screenshots/${name} is ${n(bytes)} bytes (max ${n(maxShotBytes)})`);
        }
      }
    }
  } catch {
    found.push('dossier: screenshots/ cannot be read');
  }

  if (found.length === 0) return `main.ts: no dossier.json written: ${err.message}`;
  return [
    `main.ts: no dossier.json written: buildDossier refuses this entry (${found.length} reason${found.length === 1 ? '' : 's'}):`,
    ...found.map((line) => `  ${line}`),
    `(buildDossier stopped at the first it met: ${err.message})`,
  ].join('\n');
}
