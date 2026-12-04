// 카페 대문 배너(cafe/hero.html)를 움직이는 WebP로 만듭니다 → assets/cafe/hero-mentor.webp
// 준비: 로컬 미리보기 서버(http://localhost:4180)가 실행 중이어야 하고, sharp 가 필요합니다.
// 사용법: node tools/make-cafe-hero.mjs
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import sharp from 'sharp';

const run = promisify(execFile);
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const LOOP = 6, FPS = 10, SCALE = 1.5, W = 860, H = 340;
const N = LOOP * FPS;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cafe-hero-'));

async function shot(i) {
  const out = path.join(dir, `f${String(i).padStart(3, '0')}.png`);
  await run(EDGE, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--force-device-scale-factor=${SCALE}`,
    `--window-size=${W},${H}`, '--virtual-time-budget=4000', `--user-data-dir=${path.join(dir, 'p' + (i % 4))}`,
    `--screenshot=${out}`, `http://localhost:4180/cafe/hero.html?t=${(i / FPS).toFixed(2)}`]);
  return out;
}

const files = [];
for (let i = 0; i < N; i += 4) files.push(...await Promise.all([0, 1, 2, 3].filter(k => i + k < N).map(k => shot(i + k))));
files.sort();
const frames = await Promise.all(files.map(f => sharp(f).resize(Math.round(W * SCALE), Math.round(H * SCALE)).png().toBuffer()));
await sharp(frames, { join: { animated: true } })
  .webp({ quality: 82, effort: 6, loop: 0, delay: Array(N).fill(1000 / FPS) })
  .toFile('assets/cafe/hero-mentor.webp');
// 움직임이 안 보이는 환경용 정지 이미지(모든 말풍선이 보이는 4초 지점)
await sharp(frames[4 * FPS]).png({ compressionLevel: 9 }).toFile('assets/cafe/hero.png');
fs.rmSync(dir, { recursive: true, force: true });
console.log('frames', N, 'size', fs.statSync('assets/cafe/hero-mentor.webp').size);
