// SVG를 PNG로 찍어 겹침·넘침을 눈으로 확인한다.
// 사용: node preview.js <svg 파일...>   → 같은 위치에 <이름>.preview.png
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ deviceScaleFactor: 1 });
  for (const f of process.argv.slice(2)) {
    await p.setContent(`<body style="margin:0;background:#ddd">${fs.readFileSync(f, 'utf8')}</body>`);
    await (await p.$('svg')).screenshot({ path: f.replace(/\.svg$/, '.preview.png') });
    console.log('ok', f);
  }
  await b.close();
})();
