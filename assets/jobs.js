// 취업·진로: 나에게 맞는 자격 찾기 (간단한 규칙 기반 추천)
if (new URLSearchParams(location.search).has('memo')) document.body.classList.add('show-memo');

const certs = JSON.parse(document.getElementById('jobs-certs').textContent);
const form = document.getElementById('jf'), out = document.getElementById('jf-out');
const byName = n => certs.find(c => c.name === n);

// 일하고 싶은 곳 × 목표 → 추천 자격(우선순위 순)
const PLACE = {
  site: ['산업안전기사', '건설안전기사', '산업안전산업기사', '건설안전산업기사'],
  building: ['소방설비기사(기계)', '소방설비기사(전기)', '전기산업기사', '위험물산업기사'],
  power: ['전기기사', '전기산업기사', '전기공사기사', '전기공사산업기사'],
  office: ['정보처리기사'],
  chem: ['위험물산업기사', '산업안전기사'],
  green: ['식물보호기사', '나무의사'],
};
const GOAL_BOOST = {
  fast: ['산업안전산업기사', '위험물산업기사', '전기산업기사', '소방설비산업기사(기계)'],
  public: ['전기기사', '정보처리기사', '산업안전기사', '소방설비기사(전기)'],
  pro: ['소방시설관리사', '나무의사', '건설안전기사', '전기기사'],
};
const WHY = {
  site: '제조·건설 현장은 법으로 안전관리자를 두어야 해서 수요가 꾸준해요.',
  building: '건물·시설은 소방안전관리자와 전기안전관리자를 선임해야 해서 시설관리 채용이 많아요.',
  power: '전기설비가 있는 곳은 용량에 맞는 전기안전관리자가 필요하고, 공사·감리 분야도 넓어요.',
  office: 'IT 개발·운영 직무와 공공기관 전산직 채용에서 대표적으로 보는 자격이에요.',
  chem: '위험물을 저장·취급하는 시설은 위험물안전관리자를 반드시 선임해야 해요.',
  green: '아파트·공원·학교 수목 관리와 병해충 방제 분야로 진로가 이어져요.',
};

form.addEventListener('submit', e => {
  e.preventDefault();
  const place = form.place.value, goal = form.goal.value;
  const score = new Map();
  PLACE[place].forEach((n, i) => score.set(n, (score.get(n) || 0) + 10 - i));
  GOAL_BOOST[goal].forEach(n => { if (score.has(n)) score.set(n, score.get(n) + 3); });
  if (goal === 'pro' && place === 'building') score.set('소방시설관리사', 12);
  if (goal === 'pro' && place === 'green') score.set('나무의사', 12);
  const top = [...score.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([n]) => byName(n)).filter(Boolean);
  out.innerHTML = `<div class="ap-res"><b class="st">이런 자격을 추천해요</b><p class="fine">${WHY[place]}</p><ul>${top.map((c, i) =>
    `<li class="y"><b>${i + 1}. <a href="../certs/${c.slug}/" style="text-decoration:underline">${c.name}</a></b> · ${c.desc}</li>`).join('')}</ul>
    <p class="fine">응시자격이 되는지 먼저 확인해 보세요. <a href="../eligibility/" style="text-decoration:underline">응시자격 자가진단</a> · <a href="../appointment/" style="text-decoration:underline">선임 기준</a></p>
    <a class="btn" href="../consult/?cert=${encodeURIComponent(top[0]?.name || '')}&from=jobs">${top[0]?.name || '자격'} 준비 상담</a></div>`;
  out.hidden = false; out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
});
