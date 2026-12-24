// Records the promo video. Run 'npm run build && npx vite preview --port 4173' first, then:
//   node scripts/record-demo.cjs 1920 1080 ./out-wide wide      (16:9, 60 fps)
//   node scripts/record-demo.cjs 540 960 ./out-tall tall 2      (9:16 Reel at 1080x1920)
//   node scripts/record-demo.cjs 540 960 ./out-short shorts 2   (35 s YouTube Short, captions kept clear of the Shorts buttons)
// Then encode: ffmpeg -f concat -safe 0 -i ./out-wide/list.txt -vf fps=60,format=yuv420p -c:v libx264 -crf 18 -movflags +faststart demo.mp4
const { chromium } = require('playwright');
const fs = require('fs');
const [,, W, H, OUT, MODE, DPR = '1'] = process.argv; // MODE: wide | tall
const w = +W, h = +H, dpr = +DPR;
const dir = OUT + '/frames'; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });

const CURSOR = `
(() => {
  const s = document.createElement('style');
  s.textContent = \`
  *{backdrop-filter:none!important}
  :root{--panel:rgba(17,17,27,.93)!important}
  :root[data-theme=light]{--panel:rgba(255,255,255,.93)!important}
  #fx-cur{position:fixed;left:0;top:0;width:26px;height:26px;z-index:99999;pointer-events:none;transform:translate(-100px,-100px);transition:transform .0s}
  #fx-cur svg{filter:drop-shadow(0 3px 6px rgba(0,0,0,.5))}
  .fx-ring{position:fixed;z-index:99998;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;border:2px solid #a78bfa;pointer-events:none;animation:fxr .6s ease-out forwards}
  @keyframes fxr{from{transform:scale(.3);opacity:1}to{transform:scale(1.6);opacity:0}}
  #fx-card.fade{animation:fxf .8s ease both}@keyframes fxf{from{opacity:0}}
  #fx-card{position:fixed;inset:0;z-index:99990;display:grid;place-items:center;text-align:center;background:radial-gradient(1200px 700px at 50% 40%,#1b1233,#07070d);color:#f4f2fb;font-family:"Space Grotesk",Inter,sans-serif;transition:opacity .9s ease}
  #fx-card .in>*{opacity:0;transform:translateY(24px);animation:fxu .9s cubic-bezier(.22,1,.36,1) forwards}
  #fx-card .in>*:nth-child(2){animation-delay:.18s}#fx-card .in>*:nth-child(3){animation-delay:.36s}#fx-card .in>*:nth-child(4){animation-delay:.54s}
  @keyframes fxu{to{opacity:1;transform:none}}
  #fx-card .logo{width:84px;height:84px;margin:0 auto 26px;border-radius:24px;display:grid;place-items:center;background:linear-gradient(135deg,#8b5cf6,#14b8a6);box-shadow:0 20px 60px -10px #8b5cf6}
  #fx-card h1{font-size:var(--t,88px);margin:0;letter-spacing:-.03em;line-height:1.02}
  #fx-card h1 span{background:linear-gradient(90deg,#8b5cf6,#14b8a6);-webkit-background-clip:text;color:transparent}
  #fx-card p{font:500 var(--p,26px)/1.4 Inter,sans-serif;color:#9b97ad;margin:18px 0 0}
  #fx-card .chips{display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-top:30px}
  #fx-card .chips b{font:600 var(--c,18px) Inter,sans-serif;padding:10px 18px;border-radius:99px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.05)}
  #fx-cap{position:fixed;left:50%;bottom:var(--cb,48px);z-index:99980;transform:translate(-50%,20px);opacity:0;padding:14px 26px;border-radius:16px;background:rgba(10,10,18,.82);backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,.12);color:#fff;font:600 var(--cf,24px) Inter,sans-serif;white-space:nowrap;transition:all .45s cubic-bezier(.22,1,.36,1);box-shadow:0 20px 50px -10px rgba(0,0,0,.6)}
  #fx-cap.on{opacity:1;transform:translate(-50%,0)}
  #fx-cap.top{bottom:auto;top:var(--ct,18%)}
  #fx-cover{position:fixed;inset:0;z-index:99995;background:#07070d;transition:opacity .45s ease}
  #fx-cap i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:12px;background:linear-gradient(135deg,#8b5cf6,#14b8a6);vertical-align:middle}
  \`;
  const c = document.createElement('div'); c.id = 'fx-cur';
  c.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24"><path d="M4 2l15 9-6.5 1.6L9 19z" fill="#fff" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/></svg>';
  const cap = document.createElement('div'); cap.id = 'fx-cap';
  addEventListener('DOMContentLoaded', () => { document.head.appendChild(s); document.body.append(c, cap); });
  addEventListener('mousemove', e => c.style.transform = 'translate(' + (e.clientX - 3) + 'px,' + (e.clientY - 2) + 'px)', true);
  addEventListener('mousedown', e => { const r = document.createElement('div'); r.className = 'fx-ring'; r.style.left = e.clientX + 'px'; r.style.top = e.clientY + 'px'; document.body.appendChild(r); setTimeout(() => r.remove(), 700); }, true);
  window.fxCaption = (t) => { cap.classList.remove('on'); setTimeout(() => { if (t) { cap.innerHTML = '<i></i>' + t; cap.classList.add('on'); } }, t ? 250 : 0); };
  window.fxCard = (html, fadeIn) => { let k = document.getElementById('fx-card'); if (!html) { if (k) { k.style.opacity = 0; setTimeout(() => k.remove(), 1000); } return; }
    k = document.createElement('div'); k.id = 'fx-card'; k.innerHTML = '<div class="in">' + html + '</div>'; if (fadeIn) k.classList.add('fade'); document.body.appendChild(k); };
})();`;

const LOGO = '<div class="logo"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"><path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/></svg></div>';

(async () => {
  const b = await chromium.launch({ args: dpr > 1 ? [`--force-device-scale-factor=${dpr}`] : [] });
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr });
  await ctx.addInitScript(CURSOR);
  await ctx.addInitScript(() => { try { localStorage.setItem('pulse-theme', 'dark'); } catch {} });
  const p = await ctx.newPage();
  const cdp = await ctx.newCDPSession(p);
  const frames = [];
  cdp.on('Page.screencastFrame', async (f) => {
    const n = frames.length; const file = `${dir}/f${String(n).padStart(5, '0')}.jpg`;
    fs.writeFileSync(file, Buffer.from(f.data, 'base64'));
    frames.push({ file, t: f.metadata.timestamp });
    cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
  });

  let mx = w / 2, my = h / 2;
  const sleep = (ms) => p.waitForTimeout(ms);
  const ease = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  async function glide(x, y, ms = 700) {
    const sx = mx, sy = my, t0 = Date.now();
    for (;;) { const r = Math.min(1, (Date.now() - t0) / ms), k = ease(r); await p.mouse.move(sx + (x - sx) * k, sy + (y - sy) * k); if (r >= 1) break; await sleep(10); }
    mx = x; my = y;
  }
  const box = async (sel) => (await p.locator(sel).first().boundingBox());
  async function to(sel, fx = .5, fy = .5, ms) { const r = await box(sel); await glide(r.x + r.width * fx, r.y + r.height * fy, ms); }
  async function click(sel, fx, fy, ms) { await to(sel, fx, fy, ms); await sleep(120); await p.mouse.down(); await sleep(70); await p.mouse.up(); }
  const caption = (t) => p.evaluate((t) => window.fxCaption(t), t);
  const card = (html, fade) => p.evaluate(([html, fade]) => window.fxCard(html, fade), [html, fade]);
  async function scrollTo(y, ms = 1000) { await p.evaluate(([y, ms]) => new Promise(res => { const s = scrollY, t0 = performance.now(); const e = t => t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t+2,3)/2; (function f(now){ const k = Math.min(1,(now-t0)/ms); scrollTo(0, s + (y - s) * e(k)); k < 1 ? requestAnimationFrame(f) : res(); })(t0); }), [y, ms]); }

  async function scrollToEl(sel, off = 90, ms = 1100) { const y = await p.evaluate(([sel, off]) => document.querySelector(sel).getBoundingClientRect().top + scrollY - off, [sel, off]); await scrollTo(Math.max(0, y), ms); }
  if (MODE === 'shorts') {
    await p.goto('http://localhost:4173/?' + Date.now(), { waitUntil: 'domcontentloaded' });
    await p.evaluate(() => document.fonts.ready);
    await p.evaluate(() => { const r = document.documentElement.style; r.setProperty('--t','64px'); r.setProperty('--p','19px'); r.setProperty('--c','14px'); r.setProperty('--cf','19px'); r.setProperty('--ct','14.5%');
      document.getElementById('fx-cap').classList.add('top'); const c = document.createElement('div'); c.id = 'fx-cover'; document.body.appendChild(c); });
    await sleep(400);
    // Remount the overview behind the cover, then reveal it and start capturing on the same beat
    await p.evaluate(() => [...document.querySelectorAll('.nav-item')].find(b => b.textContent.includes('Analytics'))?.click());
    await sleep(250);
    await p.evaluate(() => { [...document.querySelectorAll('.nav-item')].find(b => b.textContent.includes('Overview'))?.click(); document.getElementById('fx-cover').remove(); });
    await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: w * dpr, maxHeight: h * dpr, everyNthFrame: 1 });
    await caption('A React dashboard where everything moves');
    await sleep(3000);
    await caption('Tap a range — charts morph');
    await click('.segmented button >> nth=0', .5, .5, 500); await sleep(1500);
    await click('.segmented button >> nth=2', .5, .5, 400); await sleep(1500);
    await caption('Drag for live tooltips');
    await scrollToEl('.revenue', 70, 900);
    const c = await box('.revenue .chart');
    await glide(c.x + c.width * .08, c.y + c.height * .5, 450);
    await glide(c.x + c.width * .92, c.y + c.height * .5, 2200);
    await glide(w * .85, h * .92, 350);
    await caption('Live sales feed');
    await scrollToEl('.feed', 60, 900); await sleep(2600);
    await caption('Every chart reacts');
    await scrollToEl('.bars', 190, 900);
    const bars = await p.locator('.bar-col').all();
    for (const bc of bars.slice(1, 5)) { const r = await bc.boundingBox(); await glide(r.x + r.width / 2, r.y + r.height * .75, 220); await sleep(150); }
    await scrollToEl('.donut', 200, 800);
    const d = await box('.donut'); const R = d.width * .35, cx = d.x + d.width / 2, cy = d.y + d.height / 2;
    for (const a of [-60, 60, 200]) { const rad = a * Math.PI / 180; await glide(cx + Math.cos(rad) * R, cy + Math.sin(rad) * R, 350); await sleep(450); }
    await caption('Sort — rows glide into place');
    await scrollToEl('.products', 210, 900); await sleep(200);
    await click('.th button >> nth=3', .5, .5, 500); await sleep(1300);
    await click('.th button >> nth=2', .5, .5, 400); await sleep(1300);
    await caption('Dark and light mode');
    await scrollTo(0, 1000);
    await click('[aria-label="Toggle theme"]', .5, .5, 500); await sleep(1800);
    await click('[aria-label="Toggle theme"]', .5, .5, 300); await sleep(1300);
    await caption('');
    await card(LOGO + '<h1><span>Pulse</span></h1><p>Animated React Dashboard</p><div class="chips"><b>pixeliftstudio.uk</b></div>', true);
    await sleep(2800);
  } else {
  const tall = MODE === 'tall';
  // Load the page under the intro card, so the dashboard's own entrance plays when the card fades
  await p.goto('http://localhost:4173/?' + Date.now(), { waitUntil: 'domcontentloaded' });
  await p.evaluate(() => document.fonts.ready);
  await card(LOGO + '<h1>Pulse</h1><p>An animated analytics dashboard<br>built in React</p><div class="chips"><b>React 19</b><b>Framer Motion</b><b>Dark + light</b></div>');
  await p.evaluate(() => document.querySelector('#fx-card .in').style.cssText = '');
  if (tall) await p.evaluate(() => { const r = document.documentElement.style; r.setProperty('--t','64px'); r.setProperty('--p','19px'); r.setProperty('--c','14px'); r.setProperty('--cb','44px'); r.setProperty('--cf','16px'); });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: w * dpr, maxHeight: h * dpr, everyNthFrame: 1 });
  await sleep(2600);
  // Reload behind the card so entrance animations run as it fades
  await p.evaluate(() => { const k = document.getElementById('fx-card'); k.id = 'fx-card-old'; k.style.transition = 'opacity .9s'; });
  // Re-trigger the app's entrance by switching page away and back (instant) — simpler: reload is not possible mid-recording, so remount the overview
  await p.evaluate(() => [...document.querySelectorAll('.nav-item, .sidebar .nav-item')].find(b => b.textContent.includes('Analytics'))?.click());
  await sleep(300);
  await p.evaluate(() => [...document.querySelectorAll('.nav-item')].find(b => b.textContent.includes('Overview'))?.click());
  await sleep(150);
  await p.evaluate(() => { const k = document.getElementById('fx-card-old'); k.style.opacity = 0; setTimeout(() => k.remove(), 1000); });
  await sleep(2600);

  if (!tall) {
    await caption('Numbers count up, sparklines draw themselves');
    await to('.kpi >> nth=0', .5, .55, 900); await sleep(500);
    await to('.kpi >> nth=1', .5, .55, 450); await sleep(350);
    await to('.kpi >> nth=2', .5, .55, 450); await sleep(350);
    await to('.kpi >> nth=3', .5, .55, 450); await sleep(600);

    await caption('Spring-smooth tooltip that follows your cursor');
    const c = await box('.revenue .chart');
    await glide(c.x + c.width * .08, c.y + c.height * .4, 700);
    await glide(c.x + c.width * .92, c.y + c.height * .45, 3000);
    await glide(c.x + c.width * .45, c.y + c.height * .5, 1100);
    await sleep(400);

    await caption('Switch ranges — the chart morphs, not redraws');
    await click('.segmented button >> nth=0', .5, .5, 800); await sleep(1700);
    await click('.segmented button >> nth=2', .5, .5, 500); await sleep(1700);
    await click('.segmented button >> nth=1', .5, .5, 500); await sleep(1300);

    await caption('Live activity streams in — hover to pause');
    await to('.feed .feed-list', .5, .3, 900); await sleep(2200);
    await glide(mx - 300, my + 120, 600);

    await caption('Every chart reacts on hover');
    await scrollTo(560, 1100);
    const bars = await p.locator('.bar-col').all();
    for (const bc of bars.slice(0, 5)) { const r = await bc.boundingBox(); await glide(r.x + r.width / 2, r.y + r.height * .75, 260); await sleep(180); }
    const d = await box('.donut');
    const R = d.width * .35, cx = d.x + d.width / 2, cy = d.y + d.height / 2;
    for (const a of [-60, 30, 150, 255]) { const rad = a * Math.PI / 180; await glide(cx + Math.cos(rad) * R, cy + Math.sin(rad) * R, 450); await sleep(550); }
    await to('.goal >> nth=1', .3, .5, 700); await sleep(500);

    await caption('Sort the table — rows glide into place');
    await scrollTo(1100, 1000); await sleep(300);
    await click('.th button >> nth=1', .5, .5, 800); await sleep(1300);
    await click('.th button >> nth=3', .5, .5, 600); await sleep(1300);
    await click('.th button >> nth=2', .5, .5, 600); await sleep(1100);
    await scrollTo(0, 1100);

    await caption('⌘K command palette');
    await to('.search', .5, .5, 800); await sleep(200);
    await p.keyboard.press('Control+k'); await sleep(700);
    for (const ch of 'theme') { await p.keyboard.type(ch); await sleep(110); }
    await sleep(500); await p.keyboard.press('Enter');
    await caption('Dark and light themes built in'); await sleep(2000);
    await caption('Smooth page transitions');
    await click('.nav-item >> nth=2', .5, .5, 900); await sleep(1500);
    await click('.nav-item >> nth=0', .5, .5, 600); await sleep(2400);
    await click('.btn.grad >> text=Export', .5, .5, 900); await sleep(1800);
    await caption('');
  } else {
    // Phone layout: show the mobile version
    await caption('Built for every screen'); await sleep(1600);
    await caption('Switch ranges — everything morphs');
    await click('.segmented button >> nth=0', .5, .5, 700); await sleep(1700);
    await click('.segmented button >> nth=2', .5, .5, 500); await sleep(1700);
    await click('.segmented button >> nth=1', .5, .5, 500); await sleep(900);
    await caption('Drag across the chart');
    await scrollToEl('.revenue', 70);
    const c = await box('.revenue .chart');
    await glide(c.x + c.width * .08, c.y + c.height * .45, 600);
    await glide(c.x + c.width * .92, c.y + c.height * .45, 2600);
    await glide(w * .85, h * .9, 400);
    await caption('Live activity feed');
    await scrollToEl('.feed', 60); await sleep(3200);
    await caption('Animated charts');
    await scrollToEl('.bars', 150); await sleep(600);
    const bars = await p.locator('.bar-col').all();
    for (const bc of bars.slice(1, 5)) { const r = await bc.boundingBox(); await glide(r.x + r.width / 2, r.y + r.height * .75, 260); await sleep(200); }
    await scrollToEl('.donut', 140); await sleep(400);
    const d = await box('.donut'); const R = d.width * .35, cx = d.x + d.width / 2, cy = d.y + d.height / 2;
    for (const a of [-60, 60, 200]) { const rad = a * Math.PI / 180; await glide(cx + Math.cos(rad) * R, cy + Math.sin(rad) * R, 400); await sleep(550); }
    await caption('Progress goals');
    await scrollToEl('.goals', 140); await sleep(1500);
    await caption('Sortable tables');
    await scrollToEl('.products', 40); await sleep(500);
    await click('.th button >> nth=3', .5, .5, 700); await sleep(1400);
    await click('.th button >> nth=2', .5, .5, 500); await sleep(1300);
    await scrollTo(0, 1500);
    await caption('Slide-out menu');
    await click('.menu-btn', .5, .5, 800); await sleep(1300);
    await click('.sidebar.mobile .nav-item >> nth=0', .5, .5, 700); await sleep(1000);
    await caption('Dark and light themes');
    await click('[aria-label="Toggle theme"]', .5, .5, 700); await sleep(2300);
    await caption('');
  }

  await card(LOGO + '<h1><span>Pulse</span></h1><p>Animated React Dashboard</p><div class="chips"><b>pixeliftstudio.uk</b></div>', true);
  await sleep(3400);
  }
  const stopT = Date.now() / 1000;
  await cdp.send('Page.stopScreencast');
  // concat list with real frame durations
  let list = '';
  for (let i = 0; i < frames.length; i++) {
    const dur = i < frames.length - 1 ? frames[i + 1].t - frames[i].t : Math.max(0.5, stopT - frames[i].t);
    list += `file '${frames[i].file}'\nduration ${dur.toFixed(4)}\n`;
  }
  list += `file '${frames[frames.length - 1].file}'\n`;
  fs.writeFileSync(OUT + '/list.txt', list);
  console.log('frames', frames.length, 'seconds', (frames.at(-1).t - frames[0].t).toFixed(1));
  await b.close();
})();
