// 시험일정: 오늘 날짜 기준 상태 표시 · 다음 일정 D-day · 캘린더(.ics) 저장
if (new URLSearchParams(location.search).has('memo')) document.body.classList.add('show-memo');

const rounds = JSON.parse(document.getElementById('sch-data').textContent);
const today = new Date(); today.setHours(0, 0, 0, 0);
const d = s => new Date(+s.slice(0, 4), +s.slice(4, 6) - 1, +s.slice(6, 8));
const fmt = s => `${+s.slice(4, 6)}월 ${+s.slice(6, 8)}일(${'일월화수목금토'[d(s).getDay()]})`;
const dday = s => Math.round((d(s) - today) / 864e5);

// 1) 표의 각 칸에 상태 배지
document.querySelectorAll('[data-from]').forEach(td => {
  const from = td.dataset.from, to = td.dataset.to || from;
  const b = document.createElement('span');
  if (dday(to) < 0) { b.className = 'st done'; b.textContent = '완료'; }
  else if (dday(from) <= 0) { b.className = 'st now'; b.textContent = '진행 중'; }
  else { b.className = 'st soon'; b.textContent = `D-${dday(from)}`; }
  td.appendChild(b);
});

// 2) 다음 일정
const events = [];
for (const r of rounds) {
  (r.docReg || []).forEach(([a, b], i) => events.push({ r, t: i ? '필기 빈자리 추가접수' : '필기 원서접수', from: a, to: b }));
  if (r.docExamStartDt) events.push({ r, t: '필기시험', from: r.docExamStartDt, to: r.docExamEndDt || r.docExamStartDt });
  if (r.docPassDt) events.push({ r, t: '필기 합격자 발표', from: r.docPassDt, to: r.docPassDt });
  (r.pracReg || []).forEach(([a, b], i) => events.push({ r, t: i ? '실기 빈자리 추가접수' : '실기 원서접수', from: a, to: b }));
  if (r.pracExamStartDt) events.push({ r, t: '실기시험', from: r.pracExamStartDt, to: r.pracExamEndDt || r.pracExamStartDt });
  if (r.pracPassDt) events.push({ r, t: '최종 합격자 발표', from: r.pracPassDt, to: r.pracPassDt });
}
const next = events.filter(e => dday(e.to) >= 0).sort((a, b) => a.from.localeCompare(b.from)).slice(0, 4);
const box = document.getElementById('sch-next');
if (box) box.innerHTML = next.length
  ? next.map(e => { const n = dday(e.from); return `<div class="nx"><span class="dd">${n <= 0 ? '진행 중' : 'D-' + n}</span><b>${e.t}</b><span>${e.r.label} · ${fmt(e.from)}${e.to !== e.from ? ' ~ ' + fmt(e.to) : ''}</span></div>`; }).join('')
  : '<p class="muted">등록된 다가오는 일정이 없어요. 다음 해 일정이 공고되면 업데이트됩니다.</p>';

// 3) 캘린더 파일(.ics) 저장
const esc = s => s.replace(/[,;\\]/g, m => '\\' + m);
const plus1 = s => { const x = d(s); x.setDate(x.getDate() + 1); return `${x.getFullYear()}${String(x.getMonth() + 1).padStart(2, '0')}${String(x.getDate()).padStart(2, '0')}`; };
document.querySelectorAll('[data-ics]').forEach(btn => btn.addEventListener('click', () => {
  const r = rounds.find(x => x.key === btn.dataset.ics);
  const evs = events.filter(e => e.r === r);
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//jagyeok-insight//schedule//KO', 'CALSCALE:GREGORIAN',
    ...evs.flatMap((e, i) => ['BEGIN:VEVENT', `UID:${r.key}-${i}@jagyeok-insight`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
      `DTSTART;VALUE=DATE:${e.from}`, `DTEND;VALUE=DATE:${plus1(e.to)}`, `SUMMARY:${esc(r.label + ' ' + e.t)}`,
      'DESCRIPTION:자격 인사이트 시험일정. 정확한 시간과 장소는 큐넷 공고를 확인하세요.', 'END:VEVENT']),
    'END:VCALENDAR'];
  const url = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: `${r.label}.ics` });
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}));
