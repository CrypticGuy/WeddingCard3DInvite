// Regenerates public/pdf/v1.pdf to v5.pdf from src/config.js.
// Needs the dev server on :5173 and Chrome: npm run dev, then node scripts/make-pdfs.mjs
import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
const b = await chromium.launch({ channel: 'chrome' });
for (const v of ['v1', 'v2', 'v3', 'v4', 'v5']) {
  const p = await b.newPage();
  await p.goto(`http://localhost:${process.env.PORT ?? 5173}/share/?v=${v}`, { waitUntil: 'networkidle' });
  await p.waitForFunction(() => window.shareInvite);
  const [b64, titles] = await p.evaluate(async () => {
    const { DESIGNS, FORMATS, exportFile, invite } = window.shareInvite;
    const f = await exportFile(DESIGNS.find((d) => d.id === 'invitation'), FORMATS.find((x) => x.pdf));
    const buf = new Uint8Array(await f.arrayBuffer());
    let s = ''; for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000));
    return [btoa(s), invite.events.map((e) => e.title).join(', ')];
  });
  writeFileSync(`public/pdf/${v}.pdf`, Buffer.from(b64, 'base64'));
  console.log(v, titles);
  await p.close();
}
await b.close();
