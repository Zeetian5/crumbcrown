// main.ts — Crumbcrown's hand-in program (Node 22, standard library only).
// Copies game/ and screenshots/ beside this file into the output
// directory and writes dossier.json with the vendored make.fun library.
// Before copying, it measures every screenshot against the competition
// harness gate (3-4 images, each at most 256 KiB, long side at most
// 1280 px, short side at least 480 px) and refuses to hand in an entry
// that would fail it, so a bad screenshot can never silently replace a
// live entry. Both runs write identical bytes: file order is sorted and
// nothing time-based is emitted.

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const GATE = {
  minShots: 3,
  maxShots: 4,
  maxBytes: 256 * 1024,
  maxLongSide: 1280,
  minShortSide: 480,
};

// Read pixel dimensions from a PNG IHDR or a JPEG start-of-frame marker.
function imageSize(bytes: Uint8Array): { width: number; height: number } | null {
  const isPng = bytes.length > 24
    && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  if (isPng) {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    return { width: view.getUint32(16), height: view.getUint32(20) };
  }
  const isJpeg = bytes.length > 4 && bytes[0] === 0xff && bytes[1] === 0xd8;
  if (isJpeg) {
    let i = 2;
    while (i + 9 < bytes.length) {
      if (bytes[i] !== 0xff) { i++; continue; }
      const marker = bytes[i + 1];
      const length = (bytes[i + 2] << 8) | bytes[i + 3];
      // Start-of-frame markers carry height then width.
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        return {
          height: (bytes[i + 5] << 8) | bytes[i + 6],
          width: (bytes[i + 7] << 8) | bytes[i + 8],
        };
      }
      i += 2 + length;
    }
  }
  return null;
}

function checkScreenshotGate(shotsDir: string): string[] {
  const names = readdirSync(shotsDir)
    .filter((name) => !name.startsWith('.'))
    .sort();
  if (names.length < GATE.minShots || names.length > GATE.maxShots) {
    throw new Error(
      `screenshot gate: screenshots/ holds ${names.length} images, need ${GATE.minShots}-${GATE.maxShots}`,
    );
  }
  const report: string[] = [];
  for (const name of names) {
    const path = join(shotsDir, name);
    const bytes = readFileSync(path);
    if (bytes.length > GATE.maxBytes) {
      throw new Error(`screenshot gate: ${name} is ${bytes.length} bytes, over ${GATE.maxBytes}`);
    }
    const size = imageSize(bytes);
    if (!size) {
      throw new Error(`screenshot gate: ${name} is not a readable PNG or JPEG`);
    }
    const longSide = Math.max(size.width, size.height);
    const shortSide = Math.min(size.width, size.height);
    if (longSide > GATE.maxLongSide) {
      throw new Error(`screenshot gate: ${name} long side ${longSide}px over ${GATE.maxLongSide}px`);
    }
    if (shortSide < GATE.minShortSide) {
      throw new Error(`screenshot gate: ${name} short side ${shortSide}px under ${GATE.minShortSide}px`);
    }
    report.push(`${name} ${size.width}x${size.height} ${bytes.length}B`);
  }
  return report;
}

function copyTree(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  for (const name of readdirSync(from).sort()) {
    const src = join(from, name);
    const dst = join(to, name);
    if (statSync(src).isDirectory()) copyTree(src, dst);
    else cpSync(src, dst);
  }
}

function main(): void {
  const gameDir = join(here, 'game');
  const shotsDir = join(here, 'screenshots');
  if (!existsSync(join(gameDir, 'index.html'))) {
    throw new Error('game/index.html is missing');
  }
  const shotReport = checkScreenshotGate(shotsDir);

  mkdirSync(outDir, { recursive: true });
  for (const name of ['game', 'screenshots', 'dossier.json']) {
    rmSync(join(outDir, name), { recursive: true, force: true });
  }
  copyTree(gameDir, join(outDir, 'game'));
  copyTree(shotsDir, join(outDir, 'screenshots'));

  const dossier = buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: GATE.maxShots, max_bytes: GATE.maxBytes },
  });
  writeFileSync(join(outDir, 'dossier.json'), dossier);

  console.log(`Crumbcrown hand-in written to ${outDir}`);
  for (const line of shotReport) console.log(`  screenshot ${line} (gate ok)`);
  console.log(`  dossier.json ${dossier.length} bytes`);
}

main();
