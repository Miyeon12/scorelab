const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch(); const svg = fs.readFileSync('mark.svg', 'utf8');
  for (const [n, s] of [['icon-512', 512], ['icon-192', 192], ['m-48', 48], ['m-72', 72], ['m-96', 96], ['m-144', 144], ['m-192', 192], ['preview', 512]]) {
    const p = await b.newPage({ viewport: { width: s, height: s } });
    await p.setContent(`<html><body style="margin:0;background:transparent">${svg.replace('<svg ', `<svg width="${s}" height="${s}" `)}</body></html>`);
    await p.screenshot({ path: n + '.png', omitBackground: true }); await p.close(); }
  await b.close(); })();
