// 종목별 연도별 필기·실기 통계 호출 테스트
// 사용법: node api-test-jm.mjs <종목코드> <기준년도>   예) node api-test-jm.mjs 1431 2025
import fs from 'node:fs';
const key = (fs.readFileSync('.env', 'utf8').match(/^DATA_GO_KR_KEY=(.+)$/m) || [])[1]?.trim();
if (!key) { console.error('.env 파일에 DATA_GO_KR_KEY 가 없습니다.'); process.exit(1); }
const [jm = '1431', yy = String(new Date().getFullYear() - 1)] = process.argv.slice(2);
const base = 'http://openapi.q-net.or.kr/api/service/rest/InquiryStatSVC';
fs.mkdirSync('api-samples', { recursive: true });
for (const op of ['getEventYearPiList', 'getEventYearSiList']) {
  const res = await fetch(`${base}/${op}?serviceKey=${encodeURIComponent(key)}&jmCd=${jm}&baseYY=${yy}`);
  const text = await res.text();
  const file = `api-samples/4_${op}_${jm}_${yy}.xml`;
  fs.writeFileSync(file, text);
  const msg = (text.match(/<resultMsg>([^<]*)/) || [])[1] || '(없음)';
  console.log(`${op}: HTTP ${res.status}, ${text.length} bytes, ${msg} -> ${file}`);
}
