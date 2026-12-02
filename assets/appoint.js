// 선임 기준 자가진단
//  탭 1) 내 자격증으로 선임될 수 있는 곳
//  탭 2) 사업장 기준 안전관리자 인원 (산업안전보건법 시행령 별표 3, 개정 2024.6.25)
if (new URLSearchParams(location.search).has('memo')) document.body.classList.add('show-memo');

// 탭 전환
document.querySelectorAll('.ap-tabs button').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('.ap-tabs button').forEach(x => x.setAttribute('aria-selected', x === b));
  document.querySelectorAll('.ap-pane').forEach(p => { p.hidden = p.id !== b.dataset.pane; });
}));

const ok = t => `<li class="y">${t}</li>`, cond = t => `<li class="c">${t}</li>`, no = t => `<li class="n">${t}</li>`;
const out1 = document.getElementById('ap1-out');

// ---------- 탭 1: 자격증 → 선임 가능 범위 ----------
function byCert(slug, exp) {
  const L = [];
  switch (slug) {
    case 'industrial-safety-engineer':
      L.push(ok('<b>안전관리자</b> · 제조업·서비스업 등 상시근로자 50명 이상 사업장 (500명 이상 사업장에서 꼭 포함해야 하는 1명도 될 수 있어요)'));
      L.push(ok('<b>안전관리자</b> · 건설업 공사금액 50억 원 이상 현장'));
      L.push(exp >= 7 ? ok('<b>건설 1,500억 원 이상 현장의 "산업안전지도사등"</b> · 취득 후 건설안전 업무 7년 이상 충족') : cond(`<b>건설 1,500억 원 이상 현장의 "산업안전지도사등"</b> · 취득 후 건설안전 업무 7년 필요 (현재 ${exp}년)`));
      break;
    case 'industrial-safety-industrial-engineer':
      L.push(ok('<b>안전관리자</b> · 제조업 등 상시근로자 50~499명, 서비스업 등 50~999명 사업장'));
      L.push(cond('<b>500명 이상 제조업 등</b> · 선임은 가능하지만, 꼭 포함해야 하는 1명은 산업안전기사 이상 등이어야 해요'));
      L.push(ok('<b>안전관리자</b> · 건설업 공사금액 50억 원 이상 현장'));
      L.push(exp >= 10 ? ok('<b>건설 1,500억 원 이상 현장의 "산업안전지도사등"</b> · 취득 후 건설안전 업무 10년 이상 충족') : cond(`<b>건설 1,500억 원 이상 현장의 "산업안전지도사등"</b> · 취득 후 건설안전 업무 10년 필요 (현재 ${exp}년)`));
      break;
    case 'construction-safety-engineer':
      L.push(ok('<b>안전관리자</b> · 건설업 공사금액 50억 원 이상 현장'));
      L.push(ok('<b>안전관리자</b> · 농업·도소매·숙박·부동산 등 서비스업 계열(별표 3의 제28호, 제30~46호) 사업장'));
      L.push(no('<b>제조업(별표 3의 제1~27호)</b> · 건설안전 자격만으로는 선임 대상에서 빠져요. 산업안전기사를 함께 따는 경우가 많아요'));
      L.push(exp >= 7 ? ok('<b>건설 1,500억 원 이상 현장의 "산업안전지도사등"</b> · 취득 후 건설안전 업무 7년 이상 충족') : cond(`<b>건설 1,500억 원 이상 현장의 "산업안전지도사등"</b> · 취득 후 건설안전 업무 7년 필요 (현재 ${exp}년)`));
      break;
    case 'construction-safety-industrial-engineer':
      L.push(ok('<b>안전관리자</b> · 건설업 공사금액 50억 원 이상 현장'));
      L.push(ok('<b>안전관리자</b> · 서비스업 계열(별표 3의 제28호, 제30~46호) 사업장'));
      L.push(no('<b>제조업(별표 3의 제1~27호)</b> · 건설안전 자격만으로는 선임 대상에서 빠져요'));
      L.push(exp >= 10 ? ok('<b>건설 1,500억 원 이상 현장의 "산업안전지도사등"</b> · 취득 후 건설안전 업무 10년 이상 충족') : cond(`<b>건설 1,500억 원 이상 현장의 "산업안전지도사등"</b> · 취득 후 건설안전 업무 10년 필요 (현재 ${exp}년)`));
      break;
    case 'electrical-engineer':
      L.push(exp >= 2 ? ok('<b>전기안전관리자</b> · 모든 전기설비(전압·용량 제한 없음) · 실무 2년 충족') : cond(`<b>전기안전관리자 · 모든 전기설비</b> · 취득 후 실무 2년 필요 (현재 ${exp}년)`));
      L.push(exp >= 1 ? ok('<b>전기안전관리자</b> · 10만V 미만, 용량 2,000kW 미만 설비') : cond('<b>10만V 미만, 2,000kW 미만 설비</b> · 취득 후 실무 1년 필요'));
      L.push(ok('<b>전기안전관리자</b> · 10만V 미만, 용량 1,500kW 미만 설비 (경력 없이 가능)'));
      break;
    case 'electrical-industrial-engineer':
      L.push(exp >= 4 ? ok('<b>전기안전관리자</b> · 10만V 미만 모든 용량 설비 · 실무 4년 충족') : cond(`<b>10만V 미만 모든 용량 설비</b> · 취득 후 실무 4년 필요 (현재 ${exp}년)`));
      L.push(exp >= 2 ? ok('<b>전기안전관리자</b> · 10만V 미만, 용량 2,000kW 미만 설비') : cond(`<b>10만V 미만, 2,000kW 미만 설비</b> · 취득 후 실무 2년 필요 (현재 ${exp}년)`));
      L.push(ok('<b>전기안전관리자</b> · 10만V 미만, 용량 1,500kW 미만 설비 (경력 없이 가능)'));
      L.push(no('<b>10만V 이상 설비</b> · 전기기사·전기기능장(실무 2년) 또는 기술사가 필요해요'));
      break;
    case 'electrical-construction-engineer':
    case 'electrical-construction-industrial-engineer':
      L.push(no('<b>전기안전관리자</b> · 선임 자격 기준(전기안전관리법 시행규칙 별표 8)에 전기공사 자격은 포함되지 않아요'));
      L.push(cond('<b>전기공사</b> · 전기공사업체의 시공·견적 기술인력으로 주로 활용돼요. 전기안전관리자까지 하려면 전기기사·전기산업기사를 함께 준비해요'));
      break;
    case 'fire-protection-engineer-electrical':
    case 'fire-protection-engineer-mechanical':
      L.push(ok('<b>1급 소방안전관리자</b> · 자격증 발급 후 1급·2급·3급 대상물 (11층 이상, 연면적 1만5천㎡ 이상 건물 등)'));
      L.push(exp >= 5 ? ok('<b>특급 소방안전관리자</b> · 1급 대상물 소방안전관리자 근무 5년 이상 충족 (30층 이상·연면적 10만㎡ 이상 등)') : cond(`<b>특급 소방안전관리자</b> · 1급 대상물 소방안전관리자로 근무한 경력 5년 필요 (현재 ${exp}년)`));
      L.push(cond('<b>소방시설관리사</b> · 2027년부터 소방설비기사 보유자는 경력 없이 응시할 수 있게 될 예정이에요'));
      break;
    case 'fire-protection-industrial-engineer-electrical':
    case 'fire-protection-industrial-engineer-mechanical':
      L.push(ok('<b>1급 소방안전관리자</b> · 자격증 발급 후 1급·2급·3급 대상물'));
      L.push(exp >= 7 ? ok('<b>특급 소방안전관리자</b> · 1급 대상물 소방안전관리자 근무 7년 이상 충족') : cond(`<b>특급 소방안전관리자</b> · 1급 대상물 소방안전관리자로 근무한 경력 7년 필요 (현재 ${exp}년)`));
      break;
    case 'fire-facility-manager':
      L.push(ok('<b>특급 소방안전관리자</b> · 자격증 발급 후 특급 이하 모든 대상물 (50층 이상 아파트, 30층 이상 건물, 연면적 10만㎡ 이상 등)'));
      L.push(ok('<b>소방시설 점검</b> · 소방시설관리업의 주된 기술인력으로 종합·작동 점검을 맡아요'));
      break;
    case 'hazardous-materials-industrial-engineer':
      L.push(ok('<b>위험물안전관리자</b> · 규모 제한 없이 모든 제조소·저장소·취급소 (위험물안전관리법 시행령 별표 6)'));
      L.push(ok('<b>2급 소방안전관리자</b> · 자격증 발급 후 2급·3급 대상물 (스프링클러·옥내소화전 설치 건물, 공동주택 등)'));
      break;
    case 'information-processing-engineer':
    case 'plant-protection-engineer':
      L.push(no('<b>법정 선임 의무 자격은 아니에요</b> · 사업장이 반드시 두어야 하는 관리자 자격 기준에는 해당하지 않아요'));
      L.push(cond(slug === 'plant-protection-engineer' ? '<b>활용</b> · 농약·방제 업계 취업과 나무의사 응시 요건 준비에 주로 쓰여요' : '<b>활용</b> · 공공기관·IT 기업 채용 우대와 정보통신 분야 경력 인정에 주로 쓰여요'));
      break;
    case 'tree-doctor':
      L.push(ok('<b>나무병원 인력</b> · 생활권 수목 진료는 나무의사만 할 수 있고, 나무병원 등록에 나무의사가 필요해요'));
      break;
  }
  return L.join('');
}

document.getElementById('ap1').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target, sel = f.cert.selectedOptions[0];
  const exp = Math.max(0, Number(f.exp.value) || 0);
  out1.innerHTML = `<div class="ap-res"><b class="st">${sel.textContent}(으)로 선임될 수 있는 곳</b><ul>${byCert(f.cert.value, exp)}</ul>
    <p class="fine"><span class="lg y">가능</span> <span class="lg c">조건 필요</span> <span class="lg n">해당 없음</span> · 실제 선임은 사업장 업종·규모와 자격증 발급 여부에 따라 달라요.</p>
    <a class="btn" href="../consult/?cert=${encodeURIComponent(sel.textContent)}&from=appointment">${sel.textContent} 취득 상담</a></div>`;
  out1.hidden = false; out1.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
});

// ---------- 탭 2: 사업장 → 안전관리자 인원 ----------
const f2 = document.getElementById('ap2'), out2 = document.getElementById('ap2-out');
function sync2() {
  const con = f2.ind.value === 'con';
  f2.querySelector('.w-people').hidden = con;
  f2.querySelector('.w-amount').hidden = !con;
}
f2.addEventListener('change', sync2); sync2();

// 건설업 공사금액 구간(억 원): [하한, 상한, 인원, 전·후 15% 기간 인원, 필수 구성]
const CON = [
  [800, 1500, 2, 1, '1명 이상은 산업안전지도사, 산업안전산업기사 이상, 건설안전산업기사 이상 등(별표 4 제1~3호)'],
  [1500, 2200, 3, 2, '산업안전지도사등(산업안전지도사·건설안전기술사, 건설·산업안전기사+7년, 산업기사+10년) 1명 이상'],
  [2200, 3000, 4, 2, '산업안전지도사등 1명 이상'],
  [3000, 3900, 5, 3, '산업안전지도사등 2명 이상'],
  [3900, 4900, 6, 3, '산업안전지도사등 2명 이상'],
  [4900, 6000, 7, 4, '산업안전지도사등 2명 이상'],
  [6000, 7200, 8, 4, '산업안전지도사등 2명 이상'],
  [7200, 8500, 9, 5, '산업안전지도사등 3명 이상'],
  [8500, 10000, 10, 5, '산업안전지도사등 3명 이상'],
];
f2.addEventListener('submit', e => {
  e.preventDefault();
  const ind = f2.ind.value;
  let head, items = [];
  if (ind === 'con') {
    const a = Math.max(0, Number(f2.amount.value) || 0), sub = f2.sub.checked, civil = f2.civil.checked;
    const min = sub ? 100 : 50, small = civil ? 150 : 120;
    if (a < min) { head = '안전관리자 선임 의무 대상이 아니에요'; items.push(no(`공사금액 ${min}억 원 미만${sub ? '(관계수급인 기준)' : ''}은 별표 3의 선임 대상에 해당하지 않아요`)); }
    else if (a < 800) { head = '안전관리자 1명 이상'; items.push(ok(a < small ? '산업안전·건설안전 산업기사 이상 등 별표 4 제1~7호, 제10~12호 중에서 선임' : '산업안전·건설안전 산업기사 이상 등 별표 4 제1~7호, 제10호 중에서 선임')); }
    else if (a < 10000) { const r = CON.find(x => a >= x[0] && a < x[1]); head = `안전관리자 ${r[2]}명 이상`; items.push(ok(`공사 시작·종료 전 각 15% 기간에는 ${r[3]}명 이상`)); items.push(cond(r[4])); }
    else { const n = 11 + Math.floor((Math.min(a, 20000) - 10000) / 2000) + Math.max(0, Math.floor((a - 20000) / 3000)); head = `안전관리자 ${n}명 이상`; items.push(ok(`공사 시작·종료 전 각 15% 기간에는 ${Math.ceil(n / 2)}명 이상`)); items.push(cond('산업안전지도사등 3명 이상')); }
  } else {
    const p = Math.max(0, Number(f2.people.value) || 0);
    const minP = ind === 'svc100' ? 100 : 50;
    if (p < minP) { head = '안전관리자 선임 의무 대상이 아니에요'; items.push(no(`상시근로자 ${minP}명 미만 사업장은 별표 3의 선임 대상이 아니에요 (업종에 따라 안전보건관리담당자 등 별도 제도가 있어요)`)); }
    else if (ind === 'mfg') {
      if (p < 500) { head = '안전관리자 1명 이상'; items.push(ok('산업안전기사·산업안전산업기사 보유자 등에서 선임 (건설안전 자격은 이 업종에서 제외)')); }
      else { head = '안전관리자 2명 이상'; items.push(ok('산업안전기사·산업안전산업기사 보유자 등에서 선임')); items.push(cond('그중 1명 이상은 산업안전지도사, 산업안전기사 이상 등이어야 해요 (산업안전산업기사는 이 1명에서 제외)')); }
    } else {
      if (p < 1000) { head = '안전관리자 1명 이상'; items.push(ok('산업안전·건설안전 산업기사 이상 보유자 등에서 선임')); }
      else { head = '안전관리자 2명 이상'; items.push(ok('산업안전·건설안전 산업기사 이상 보유자 등에서 선임')); items.push(cond('그중 1명 이상은 산업안전지도사, 산업안전산업기사 이상 등이어야 해요')); }
    }
  }
  out2.innerHTML = `<div class="ap-res"><b class="st">${head}</b><ul>${items.join('')}</ul><p class="fine">산업안전보건법 시행령 별표 3(개정 2024. 6. 25.) 기준의 요약이에요. 업종 분류와 전담 여부 등 세부 기준은 원문으로 확인하세요.</p></div>`;
  out2.hidden = false; out2.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
});
