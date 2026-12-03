// 로고 원본(assets/brand/logo-original.png)에서 사이트용 로고·아이콘을 만듭니다.
// 사용법: npm i --no-save sharp && node tools/make-brand.mjs
// 결과: logo.png(투명 배경 가로형), mark-*.png(Ci 심볼 정사각), favicon.ico 대체 png, apple-touch-icon.png, og-default.png
import sharp from 'sharp';

const SRC = 'assets/brand/logo-original.png';
const OUT = 'assets/brand/';
const MARK = { left: 13, top: 13, width: 171, height: 153 }; // Ci 심볼 영역(원본 기준 픽셀)

// 미색 배경을 투명으로: 배경과의 색 차이를 알파로 쓰고, 가장자리 색을 배경에서 분리합니다.
async function transparent(input) {
  const { data, info } = await sharp(input).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const bg = [data[0], data[1], data[2]];
  const out = Buffer.alloc(info.width * info.height * 4);
  for (let i = 0, j = 0; i < data.length; i += 3, j += 4) {
    const d = Math.max(...[0, 1, 2].map(k => Math.abs(data[i + k] - bg[k])));
    const a = Math.min(1, Math.max(0, (d - 6) / 70));
    for (let k = 0; k < 3; k++) out[j + k] = a ? Math.round(Math.min(255, Math.max(0, (data[i + k] - bg[k] * (1 - a)) / a))) : 0;
    out[j + 3] = Math.round(a * 255);
  }
  return sharp(out, { raw: { width: info.width, height: info.height, channels: 4 } }).png();
}

const full = await (await transparent(SRC)).toBuffer();
await sharp(full).png({ compressionLevel: 9 }).toFile(OUT + 'logo.png');

const markRaw = await sharp(full).extract(MARK).toBuffer();
const side = Math.max(MARK.width, MARK.height);
const pad = Math.round(side * 0.08);
const square = await sharp(markRaw).extend({
  top: Math.floor((side - MARK.height) / 2) + pad, bottom: Math.ceil((side - MARK.height) / 2) + pad,
  left: Math.floor((side - MARK.width) / 2) + pad, right: Math.ceil((side - MARK.width) / 2) + pad,
  background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
for (const n of [32, 48, 192]) await sharp(square).resize(n, n).png().toFile(`${OUT}mark-${n}.png`);
// 홈 화면 아이콘은 투명 배경이 검게 보일 수 있어 흰 배경으로
await sharp(square).resize(180, 180).flatten({ background: '#ffffff' }).png().toFile(OUT + 'apple-touch-icon.png');
// 공유 미리보기(카카오톡·카페·SNS) 기본 이미지 1200×630
await sharp({ create: { width: 1200, height: 630, channels: 4, background: '#ffffff' } })
  .composite([{ input: await sharp(full).resize({ width: 760 }).toBuffer(), gravity: 'center' }]).png().toFile(OUT + 'og-default.png');
console.log('done');
