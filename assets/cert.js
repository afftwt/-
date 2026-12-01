// 종목 상세: 연도별 합격률 차트 + 목차 하이라이트
// 데이터는 페이지 안 <script type="application/json" id="cert-data"> 에서 읽습니다 (build.mjs 가 생성).
if (new URLSearchParams(location.search).has('memo')) document.body.classList.add('show-memo');

const el = document.getElementById('chart');
const raw = document.getElementById('cert-data');
if (el && raw) {
  const { name, years: rounds, labels = rounds, k1 = '필기', k2 = '실기', unit = '년', unitName = '연도', w, p } = JSON.parse(raw.textContent);
  const data = { w: { name: k1, ...w }, p: { name: k2, ...p } };
  let cur = 'w';
  const tip = document.getElementById('tip');
  function draw() {
    const d = data[cur], W = 760, H = 280, m = { t: 28, r: 16, b: 34, l: 40 };
    const iw = W - m.l - m.r, ih = H - m.t - m.b;
    const max = Math.max(60, Math.ceil(Math.max(...d.rate) / 10) * 10 + 10);
    const x = i => m.l + iw * (i / (rounds.length - 1)), y = v => m.t + ih * (1 - v / max);
    const avg = d.rate.reduce((a, b) => a + b, 0) / d.rate.length;
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${name} ${d.name} 연도별 합격률">`;
    s += '<g class="grid axis">';
    for (let v = 0; v <= max; v += 10) s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}"/><text x="${m.l - 8}" y="${y(v) + 4}" text-anchor="end">${v}%</text>`;
    s += '</g><g class="axis">' + rounds.map((r, i) => `<text x="${x(i)}" y="${H - 10}" text-anchor="middle">${r}</text>`).join('') + '</g>';
    s += `<line class="avg" x1="${m.l}" x2="${W - m.r}" y1="${y(avg)}" y2="${y(avg)}"/>`;
    s += `<line class="cross" id="cross" y1="${m.t}" y2="${m.t + ih}"/>`;
    s += `<path class="ln" d="${d.rate.map((v, i) => (i ? 'L' : 'M') + x(i) + ' ' + y(v)).join(' ')}"/>`;
    s += d.rate.map((v, i) => `<circle class="pt" cx="${x(i)}" cy="${y(v)}" r="5"/>`).join('');
    const li = d.rate.length - 1, hi = d.rate.indexOf(Math.max(...d.rate));
    [...new Set([hi, li])].forEach(i => { s += `<text class="lbl" x="${x(i)}" y="${y(d.rate[i]) - 12}" text-anchor="middle">${d.rate[i].toFixed(1)}%</text>`; });
    s += rounds.map((r, i) => `<rect data-i="${i}" x="${x(i) - iw / (rounds.length - 1) / 2}" y="${m.t}" width="${iw / (rounds.length - 1)}" height="${ih}" fill="transparent"/>`).join('');
    s += '</svg>';
    el.innerHTML = s; el.appendChild(tip);
    const svg = el.querySelector('svg'), cross = svg.querySelector('#cross');
    svg.querySelectorAll('rect[data-i]').forEach(rc => {
      rc.addEventListener('mousemove', () => {
        const i = +rc.dataset.i, sc = svg.getBoundingClientRect().width / W;
        cross.setAttribute('x1', x(i)); cross.setAttribute('x2', x(i)); cross.style.display = 'block';
        tip.innerHTML = `${labels[i]} ${d.name}<b>${d.rate[i].toFixed(1)}%</b>응시자 ${d.n[i].toLocaleString()}명 · 합격자 ${d.pass[i].toLocaleString()}명`;
        tip.style.display = 'block';
        const left = x(i) * sc;
        tip.style.left = Math.min(Math.max(left - tip.offsetWidth / 2, 0), el.clientWidth - tip.offsetWidth) + 'px';
        tip.style.top = (y(d.rate[i]) * sc - tip.offsetHeight - 14) + 'px';
      });
      rc.addEventListener('mouseleave', () => { tip.style.display = 'none'; cross.style.display = 'none'; });
    });
    document.querySelector('.chart-sub').textContent = '점선은 ' + rounds.length + unit + ' 평균 ' + avg.toFixed(1) + '%';
    document.getElementById('ctitle').textContent = `${name} ${d.name} 합격률`;
    document.getElementById('ctable').innerHTML = '<thead><tr><th>' + unitName + '</th><th style="text-align:right">응시자</th><th style="text-align:right">합격자</th><th style="text-align:right">합격률</th></tr></thead><tbody>' +
      labels.map((r, i) => `<tr><td>${r}</td><td class="num">${d.n[i].toLocaleString()}명</td><td class="num">${d.pass[i].toLocaleString()}명</td><td class="num">${d.rate[i].toFixed(1)}%</td></tr>`).reverse().join('') + '</tbody>';
  }
  document.getElementById('seg').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; cur = b.dataset.k;
    document.querySelectorAll('#seg button').forEach(x => x.classList.toggle('on', x === b)); draw();
  });
  draw();
}

// 목차 하이라이트
const links = [...document.querySelectorAll('#toc a')];
const io = new IntersectionObserver(es => es.forEach(en => {
  if (en.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + en.target.id));
}), { rootMargin: '-130px 0px -60% 0px' });
links.forEach(a => { const t = document.querySelector(a.getAttribute('href')); if (t) io.observe(t); });
