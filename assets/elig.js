// 응시자격 자가진단 (기사·산업기사)
// 기준: 국가기술자격 응시자격 일반 원칙. 종목별 관련학과·동일 직무분야 인정 여부는 큐넷에서 최종 확인해야 합니다.
if (new URLSearchParams(location.search).has('memo')) document.body.classList.add('show-memo');

const form = document.getElementById('ec');
const certs = JSON.parse(document.getElementById('elig-certs').textContent);
const out = document.getElementById('ec-out');
const $ = n => form.elements[n];

// 학력에 따라 전공 질문 보이기
function syncFields() {
  const edu = $('edu').value;
  document.getElementById('ec-major').hidden = !['c2', 'c3', 'u4'].includes(edu);
  const c = certs.find(x => x.slug === $('cert').value);
  document.getElementById('ec-special').hidden = !(c && c.special);
  document.getElementById('ec-main').hidden = Boolean(c && c.special);
}
form.addEventListener('change', syncFields);
syncFields();

const n = v => Math.max(0, Number(v) || 0);

function judge({ grade, edu, major, credits, held, exp, anyMajor }) {
  const rel = anyMajor ? 'y' : major;            // 정보처리 분야: 학과 제한 없음
  const yes = [], maybe = [], ways = [];
  if (grade === '기사') {
    if (edu === 'u4' && rel === 'y') yes.push(anyMajor && major !== 'y' ? '4년제 대학 졸업(예정) · 정보처리 분야는 학과 제한 없음' : '관련학과 4년제 대학 졸업(예정)');
    if (edu === 'u4' && rel === '?') maybe.push('전공이 관련학과라면 4년제 졸업(예정)으로 바로 응시할 수 있어요');
    if (edu === 'c3' && rel === 'y' && exp >= 1) yes.push('관련학과 3년제 전문대 졸업 + 동일·유사 분야 실무 1년');
    if (edu === 'c2' && rel === 'y' && exp >= 2) yes.push('관련학과 2년제 전문대 졸업 + 동일·유사 분야 실무 2년');
    if (credits >= 106) yes.push('학점은행제 106학점 이상 인정(관련 전공 학습자 등록 기준)');
    if (held === 'eng') yes.push('동일·유사 직무분야의 다른 기사 자격 보유');
    if (held === 'ind' && exp >= 1) yes.push('산업기사 취득 + 동일·유사 분야 실무 1년');
    if (held === 'craft' && exp >= 3) yes.push('기능사 취득 + 동일·유사 분야 실무 3년');
    if (exp >= 4) yes.push('동일·유사 직무분야 실무 4년');
    // 방법 제안
    if (edu === 'u4' && rel === 'n') ways.push('학점은행제에서 관련 전공으로 학습자 등록 후 타전공 학점(약 48학점)을 이수하면 응시할 수 있어요.');
    if (edu === 'c3') ways.push(rel === 'y' ? `실무 경력 ${Math.max(0, 1 - exp)}년을 더 쌓거나, 학점은행제로 106학점을 채우면 응시할 수 있어요. 3년제 졸업 학점은 최대 120학점까지 인정되어 의무 18학점만 추가하면 되는 경우가 많아요.` : '학점은행제로 106학점을 채우면 응시할 수 있어요. 3년제 졸업 학점은 최대 120학점까지 인정되어 의무 18학점만 추가하면 되는 경우가 많아요.');
    if (edu === 'c2') ways.push(rel === 'y' ? `실무 경력 ${Math.max(0, 2 - exp)}년을 더 쌓거나, 학점은행제로 106학점을 채우면 응시할 수 있어요. 2년제 졸업 학점은 최대 80학점까지 인정되어 약 26학점을 추가하면 돼요.` : '학점은행제로 106학점을 채우면 응시할 수 있어요. 2년제 졸업 학점은 최대 80학점까지 인정되어 약 26학점을 추가하면 돼요.');
    if (edu === 'drop') ways.push('대학에서 이수한 학점을 학점은행제로 옮기면(4년제 중퇴 최대 140학점 인정) 의무 18학점 등 일부만 추가해 106학점을 채울 수 있어요.');
    if (edu === 'hs') ways.push(`학점은행제로 106학점을 채우면 응시할 수 있어요${credits ? ` (현재 ${credits}학점, ${Math.max(0, 106 - credits)}학점 부족)` : ''}. 자격증 학점과 온라인 수업을 함께 쓰면 기간을 줄일 수 있어요.`);
    if (held === 'ind' && exp < 1) ways.push(`보유한 산업기사로 응시하려면 동일·유사 분야 실무 경력이 ${1 - exp}년 더 필요해요.`);
    if (held === 'craft' && exp < 3) ways.push(`보유한 기능사로 응시하려면 동일·유사 분야 실무 경력이 ${3 - exp}년 더 필요해요.`);
  } else {
    if (['c2', 'c3', 'u4'].includes(edu) && rel === 'y') yes.push('관련학과 전문대 이상 졸업(예정)');
    if (['c2', 'c3', 'u4'].includes(edu) && rel === '?') maybe.push('전공이 관련학과라면 전문대 이상 졸업(예정)으로 바로 응시할 수 있어요');
    if (credits >= 41) yes.push('학점은행제 41학점 이상 인정(관련 전공 학습자 등록 기준)');
    if (held === 'eng' || held === 'ind') yes.push('동일·유사 직무분야의 다른 산업기사 이상 자격 보유');
    if (held === 'craft' && exp >= 1) yes.push('기능사 취득 + 동일·유사 분야 실무 1년');
    if (exp >= 2) yes.push('동일·유사 직무분야 실무 2년');
    if (edu === 'hs' || edu === 'drop' || rel === 'n') ways.push(`학점은행제로 41학점을 채우면 응시할 수 있어요${credits && credits < 41 ? ` (현재 ${credits}학점, ${41 - credits}학점 부족)` : ''}.`);
    if (held === 'craft' && exp < 1) ways.push('보유한 기능사로 응시하려면 동일·유사 분야 실무 경력이 1년 필요해요.');
  }
  return { yes, maybe, ways: yes.length ? [] : ways };
}

form.addEventListener('submit', e => {
  e.preventDefault();
  const c = certs.find(x => x.slug === $('cert').value);
  if (!c) return;
  const cta = `<a class="btn" href="../consult/?cert=${encodeURIComponent(c.name)}&from=eligibility">${c.name} 응시자격 무료 상담</a>`;
  if (c.special) {
    out.innerHTML = `<div class="ec-res maybe"><b class="st">별도 요건 자격이에요</b><p>${c.name}은(는) 국가전문자격이라 기사·산업기사와 응시 요건이 달라요. <a href="../certs/${c.slug}/">${c.name} 페이지</a>에서 요건을 확인하거나 상담으로 확인해 보세요.</p>${cta}</div>`;
    out.hidden = false; out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    return;
  }
  const r = judge({ grade: c.grade, edu: $('edu').value, major: $('major').value, credits: n($('credits').value), held: $('held').value, exp: n($('exp').value), anyMajor: c.anyMajor });
  const li = a => a.map(x => `<li>${x}</li>`).join('');
  let html;
  if (r.yes.length) html = `<div class="ec-res ok"><b class="st">${c.name} 응시 가능해요</b><p>아래 조건으로 응시자격을 갖춘 것으로 보여요.</p><ul>${li(r.yes)}</ul><p class="fine">동일·유사 직무분야 인정 여부와 관련학과는 원서 접수 전 큐넷에서 꼭 확인하세요.</p>${cta}</div>`;
  else if (r.maybe.length) html = `<div class="ec-res maybe"><b class="st">전공 확인이 필요해요</b><ul>${li(r.maybe)}</ul><p class="fine">관련학과는 큐넷 [응시자격 자가진단]에서 학과명으로 확인할 수 있어요. 관련학과가 아니어도 학점은행제로 응시자격을 만들 수 있어요.</p>${cta}</div>`;
  else html = `<div class="ec-res no"><b class="st">아직 응시자격이 부족해요</b><p>이렇게 하면 응시자격을 갖출 수 있어요.</p><ul>${li(r.ways.length ? r.ways : ['학력·경력에 맞는 방법을 상담으로 안내해 드려요.'])}</ul>${cta}</div>`;
  out.innerHTML = html; out.hidden = false;
  out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
});
