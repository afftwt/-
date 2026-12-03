// 네이버 카페 타이틀 배너(cafe/title.html)를 PNG로 만듭니다 → assets/cafe/title.png (1080×240)
// 준비: 로컬 미리보기 서버(http://localhost:4180) 실행 중. 사용법: node tools/make-cafe-title.mjs
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';

const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
for (const [scale, name] of [[1, 'title.png'], [2, 'title@2x.png']]) {
  execFileSync(EDGE, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--force-device-scale-factor=${scale}`,
    '--window-size=1080,240', '--virtual-time-budget=4000', `--user-data-dir=${path.join(os.tmpdir(), 'edge-title')}`,
    `--screenshot=${path.resolve('assets/cafe', name)}`, 'http://localhost:4180/cafe/title.html'], { stdio: 'ignore' });
  console.log('assets/cafe/' + name);
}
