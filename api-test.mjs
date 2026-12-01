// 공공데이터포털 승인 API 3종 호출 테스트
// 사용법: 같은 폴더의 .env 파일에 DATA_GO_KR_KEY=<일반 인증키(Decoding)> 한 줄을 넣고
//         node api-test.mjs  를 실행합니다. 응답 원본은 api-samples/ 폴더에 저장됩니다.
// 인증키는 화면에 출력하지 않습니다. .env 파일은 다른 사람과 공유하지 마세요.
import fs from 'node:fs';

const env = fs.existsSync('.env') ? fs.readFileSync('.env', 'utf8') : '';
const key = (env.match(/^DATA_GO_KR_KEY=(.+)$/m) || [])[1]?.trim();
if (!key) { console.error('.env 파일에 DATA_GO_KR_KEY=인증키 를 넣어 주세요.'); process.exit(1); }
const k = encodeURIComponent(key);

const year = new Date().getFullYear();
const calls = [
  {
    name: '1_시험일정_국가기술자격',
    url: `https://apis.data.go.kr/B490007/qualExamSchd/getQualExamSchdList?serviceKey=${k}&numOfRows=50&pageNo=1&dataFormat=json&implYy=${year}&qualgbCd=T`,
  },
  {
    name: '2_종목목록',
    url: `http://openapi.q-net.or.kr/api/service/rest/InquiryListNationalQualifcationSVC/getList?serviceKey=${k}`,
  },
  {
    name: '3_통계_연도별응시합격',
    url: `http://openapi.q-net.or.kr/api/service/rest/InquiryStatSVC/getTotExamList?serviceKey=${k}&baseYY=${year - 1}`,
  },
];

fs.mkdirSync('api-samples', { recursive: true });
for (const c of calls) {
  try {
    const res = await fetch(c.url);
    const text = await res.text();
    const ext = text.trimStart().startsWith('{') ? 'json' : 'xml';
    fs.writeFileSync(`api-samples/${c.name}.${ext}`, text);
    const err = text.match(/<returnAuthMsg>([^<]*)|<resultMsg>([^<]*)|"resultMsg"\s*:\s*"([^"]*)"/);
    console.log(`${c.name}: HTTP ${res.status}, ${text.length} bytes, 결과 메시지: ${err ? (err[1] || err[2] || err[3]) : '(없음)'}`);
  } catch (e) {
    console.log(`${c.name}: 호출 실패 - ${e.message}`);
  }
}
