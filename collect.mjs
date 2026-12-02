// 자격 인사이트 데이터 수집: Q-Net 종목별 연도별 통계 + 국가자격 시험일정
// 사용법: node collect.mjs [기준년도]   (기본값: 작년)
// 결과: data/stats.json, data/schedule.json  (호출 수: 종목 16개 x 2 + 일정 페이지 수)
import fs from 'node:fs';

const key = (fs.readFileSync('.env', 'utf8').match(/^DATA_GO_KR_KEY=(.+)$/m) || [])[1]?.trim();
if (!key) { console.error('.env 파일에 DATA_GO_KR_KEY 가 없습니다.'); process.exit(1); }
const K = encodeURIComponent(key);
const baseYY = Number(process.argv[2] || new Date().getFullYear() - 1);

// 우리 사이트 분야 → Q-Net 종목코드 (나무의사는 Q-Net 미제공이라 제외)
const CERTS = [
  ['safety', '1431', '산업안전기사'], ['safety', '2381', '산업안전산업기사'], ['safety', '1440', '건설안전기사'], ['safety', '2390', '건설안전산업기사'],
  ['electric', '1150', '전기기사'], ['electric', '2140', '전기산업기사'], ['electric', '1160', '전기공사기사'], ['electric', '2150', '전기공사산업기사'],
  ['fire', '1910', '소방설비기사(전기분야)'], ['fire', '1900', '소방설비기사(기계분야)'], ['fire', '2910', '소방설비산업기사(전기분야)'], ['fire', '2900', '소방설비산업기사(기계분야)'],
  ['fire', '9658', '소방시설관리사'],
  ['it', '1320', '정보처리기사'], ['chem', '2121', '위험물산업기사'], ['agri', '1562', '식물보호기사'],
];

const sleep = ms => new Promise(r => setTimeout(r, ms));
async function get(url) {
  for (let i = 0; i < 3; i++) {
    try { const r = await fetch(url); if (r.ok) return await r.text(); } catch {}
    await sleep(800);
  }
  throw new Error('호출 실패: ' + url.replace(K, '***'));
}
const num = (x, tag) => { const m = x.match(new RegExp(`<${tag}>([0-9]+)<`)); return m ? Number(m[1]) : null; };

// 1) 종목별 연도별 필기·실기 통계 (응답 1번 항목 = 기준년도, 2~5번 = 그 이전 연도)
const stats = { fetchedAt: new Date().toISOString(), baseYY, source: '한국산업인력공단 국가기술자격 통계 정보 (공공데이터포털)', certs: [] };
for (const [field, jmCd, name] of CERTS) {
  const out = { field, jmCd, name, years: [] };
  const part = {};
  for (const [kind, op] of [['written', 'getEventYearPiList'], ['practical', 'getEventYearSiList']]) {
    const x = await get(`http://openapi.q-net.or.kr/api/service/rest/InquiryStatSVC/${op}?serviceKey=${K}&jmCd=${jmCd}&baseYY=${baseYY}`);
    part[kind] = x.includes('<item>') ? x : null;
    await sleep(150);
  }
  for (let i = 1; i <= 5; i++) {
    const y = { year: baseYY - i + 1 };
    for (const kind of ['written', 'practical']) {
      const x = part[kind];
      if (!x) continue;
      const applied = num(x, `ilrcnt${i}`), examined = num(x, `ilecnt${i}`), passed = num(x, `ilpcnt${i}`);
      y[kind] = { applied, examined, passed, passRate: examined ? Math.round(passed / examined * 1000) / 10 : null };
    }
    out.years.push(y);
  }
  out.hasData = Boolean(part.written || part.practical);
  stats.certs.push(out);
  const w = out.years[0].written;
  console.log(`${name.padEnd(16)} ${out.hasData ? `${baseYY} 필기 응시 ${w?.examined ?? '-'}명, 합격률 ${w?.passRate ?? '-'}%` : '통계 없음'}`);
}

// 2) 시험일정: 국가기술자격(T)·국가전문자격(S), 올해와 내년, 전체 페이지
const schedule = { fetchedAt: stats.fetchedAt, source: '한국산업인력공단 국가자격 시험일정 조회 서비스 (공공데이터포털)', rounds: [] };
const thisYear = new Date().getFullYear();
for (const yy of [thisYear, thisYear + 1]) {
  for (const gb of ['T', 'S']) {
    let page = 1, total = Infinity, got = 0;
    while (got < total && page <= 10) {
      const t = await get(`https://apis.data.go.kr/B490007/qualExamSchd/getQualExamSchdList?serviceKey=${K}&numOfRows=50&pageNo=${page}&dataFormat=json&implYy=${yy}&qualgbCd=${gb}`);
      let j; try { j = JSON.parse(t); } catch { break; }
      const b = j.body || j.response?.body; if (!b) break;
      total = Number(b.totalCount || 0);
      const it = b.items?.item ?? b.items ?? [];
      const arr = Array.isArray(it) ? it : [it];
      if (!arr.length) break;
      schedule.rounds.push(...arr);
      got += arr.length; page++;
      await sleep(150);
    }
  }
}
// 같은 회차가 접수기간만 다르게 여러 줄 오는 경우 → 하나로 묶고 접수기간을 목록으로 보관
const grouped = new Map();
for (const r of schedule.rounds) {
  const k = `${r.qualgbCd}|${r.description}`;
  const g = grouped.get(k) || { ...r, docReg: [], pracReg: [] };
  if (r.docRegStartDt) g.docReg.push([r.docRegStartDt, r.docRegEndDt]);
  if (r.pracRegStartDt) g.pracReg.push([r.pracRegStartDt, r.pracRegEndDt]);
  grouped.set(k, g);
}
schedule.rounds = [...grouped.values()].map(({ docRegStartDt, docRegEndDt, pracRegStartDt, pracRegEndDt, ...rest }) => ({
  ...rest,
  docReg: [...new Set(rest.docReg.map(String))].map(s => s.split(',')).sort(),
  pracReg: [...new Set(rest.pracReg.map(String))].map(s => s.split(',')).sort(),
}));

fs.mkdirSync('data', { recursive: true });
fs.writeFileSync('data/stats.json', JSON.stringify(stats, null, 1));
// API 장애(HTTP 에러 등)로 일정이 하나도 안 오면 기존 파일을 덮어쓰지 않습니다.
if (schedule.rounds.length) fs.writeFileSync('data/schedule.json', JSON.stringify(schedule, null, 1));
else console.warn('\n시험일정 API 응답이 비어 있어 기존 data/schedule.json 을 유지합니다. 잠시 후 다시 실행해 보세요.');
console.log(`\n일정 ${schedule.rounds.length}개 회차 저장 → data/schedule.json, 통계 → data/stats.json`);
