// Renders the README artwork (headers, buttons, tech panels, footer) to PNG.
// Usage: node assets/src/build.mjs   (Node 22+, Google Chrome; needs internet for fonts and icons)
// Set CHROME to the browser path if it isn't in the default Windows location.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const K = '#0c0c0c', YELLOW = '#ffd21f', ORANGE = '#ff9f1c', RED = '#ff4b3e', BLUE = '#5fd4ff', PINK = '#ff8ac4', GREEN = '#8cf06a', SKY = '#bdeaff';

// ---- content: edit here ----
const HEADERS = [
  ['about', 'About me', BLUE, 'bubble'],
  ['connect', 'Connect with me', PINK, 'bolt'],
  ['stack', 'Tech stack', GREEN, 'code'],
  ['stats', 'My stats', ORANGE, 'burst'],
];
const BUTTONS = [ // file, label, colour, simple-icons slug or built-in glyph
  ['resume', 'Resume', RED, 'googledrive'],
  ['gmail', 'Gmail', RED, 'gmail'],
  ['linkedin', 'LinkedIn', BLUE, 'linkedin'],
  ['instagram', 'Instagram', PINK, 'instagram'],
  ['hackerrank', 'HackerRank', GREEN, 'hackerrank'],
  ['leetcode', 'LeetCode', ORANGE, 'leetcode'],
  ['portfolio', 'Portfolio', YELLOW, '*globe'],
];
// Panels sit side by side in pairs, so each pair is rendered at the same height.
const PANELS = [
  ['languages', 'Programming languages', BLUE, { C: 'c', 'C++': 'cplusplus', Java: 'openjdk', Python: 'python', JavaScript: 'javascript', TypeScript: 'typescript' }],
  ['data', 'Data science & analytics', PINK, { NumPy: 'numpy', Pandas: 'pandas', Matplotlib: '*chart', Seaborn: '*chart', Plotly: 'plotly', SHAP: '*chart' }],
  ['web', 'Web development', GREEN, { HTML5: 'html5', CSS3: 'css3', React: 'react', 'Next.js': 'nextdotjs', Tailwind: 'tailwindcss', ShadCN: 'shadcnui', Vite: 'vite', FastAPI: 'fastapi', 'Node.js': 'nodedotjs', Figma: 'figma' }],
  ['ai', 'AI & machine learning', ORANGE, { 'LLM API': '*spark', HuggingFace: 'huggingface', LangChain: 'langchain', LangGraph: 'langgraph', TensorFlow: 'tensorflow', PyTorch: 'pytorch', 'scikit-learn': 'scikitlearn', spaCy: '*quote', Ollama: 'ollama' }],
  ['databases', 'Databases & storage', RED, { PostgreSQL: 'postgresql', Neo4j: 'neo4j', Pinecone: '*spark', Supabase: 'supabase', MySQL: '*db', MongoDB: 'mongodb', 'AWS S3': 'amazons3' }],
  ['tools', 'Tools & others', YELLOW, { Git: 'git', GitHub: 'github', 'VS Code': 'visualstudiocode', 'Google Colab': 'googlecolab', Unity: 'unity', Jupyter: 'jupyter' }],
  ['cloud', 'Cloud & DevOps', SKY, { AWS: 'amazonwebservices', Vercel: 'vercel', Render: 'render', 'HuggingFace Spaces': 'huggingface', Docker: 'docker' }],
  ['mobile', 'Mobile development', PINK, { 'React Native': 'react', Expo: 'expo' }, 'phone'],
];
// ---- end content ----

const GLYPH = {
  '*globe': '<path d="M12 1a11 11 0 1 0 0 22 11 11 0 0 0 0-22ZM2 12h20M12 1.5c-7 6-7 15 0 21M12 1.5c7 6 7 15 0 21" fill="none" stroke="#0c0c0c" stroke-width="2.2"/>',
  '*chart': '<path d="M2 13h5v9H2zM9.500 7h5v15h-5zM17 2h5v20h-5z"/>',
  '*quote': '<path d="M1 2h22v15H12l-6 6v-6H1z"/><path d="M5 7h14M5 12h9" stroke="#fff" stroke-width="2.2"/>',
  '*db': '<path d="M2 5c0-5 20-5 20 0v14c0 5-20 5-20 0z"/><path d="M2 6c0 4 20 4 20 0M2 13c0 4 20 4 20 0" fill="none" stroke="#fff" stroke-width="1.8"/>',
  '*spark': '<path d="M12 0l3 9 9 3-9 3-3 9-3-9-9-3 9-3z"/>',
};
const icons = {};
async function loadIcon(slug) {
  if (slug in GLYPH) return GLYPH[slug];
  // Some brands (AWS, LinkedIn, VS Code...) exist only in older simple-icons releases.
  for (const v of ['13.21.0', '11.0.0', '15.0.0']) {
    const r = await fetch(`https://cdn.jsdelivr.net/npm/simple-icons@${v}/icons/${slug}.svg`);
    if (r.ok) return `<path d="${(await r.text()).match(/ d="([^"]+)"/)[1]}"/>`;
  }
  throw new Error(`No icon for ${slug}`);
}
const ic = (s, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24">${icons[s]}</svg>`;

const poly = (pts) => 'M' + pts.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join('L') + 'Z';
const spikes = (x, y, R, r, n, t = 0, sx = 1) => poly(Array.from({ length: n * 2 }, (_, i) => {
  const a = (i * Math.PI) / n + t, q = i % 2 ? r : R;
  return [x + q * sx * Math.cos(a), y + q * Math.sin(a)];
}));
const ink = (d, fill, w = 5, q = 5) => `<path d="${d}" transform="translate(${q} ${q})" fill="${K}" stroke="${K}" stroke-width="${w}"/><path d="${d}" fill="${fill}" stroke="${K}" stroke-width="${w}" stroke-linejoin="round"/>`;
const star = (x, y, R, f, t = -0.3) => ink(spikes(x, y, R, R * 0.46, 5, t), f, 4, 4);
const rays = (cx, cy, fill, n = 14) => Array.from({ length: n }, (_, i) => {
  const a = (i * 2 * Math.PI) / n, b = a + Math.PI / n, R = 1400;
  return `<path d="${poly([[cx, cy], [cx + R * Math.cos(a), cy + R * Math.sin(a)], [cx + R * Math.cos(b), cy + R * Math.sin(b)]])}" fill="${fill}"/>`;
}).join('');
// Halftone dots that shrink from x0 (largest) towards x1.
const dots = (x0, x1, h, fill, max = 5, s = 14) => {
  let o = '';
  const lo = Math.min(x0, x1), hi = Math.max(x0, x1);
  for (let x = lo; x <= hi; x += s) for (let y = 0, k = 0; y <= h + s; y += s, k++) {
    const r = max * (1 - Math.abs(x - x0) / Math.abs(x1 - x0));
    if (r > 0.6) o += `<circle cx="${x + (k % 2 ? s / 2 : 0)}" cy="${y}" r="${r.toFixed(2)}" fill="${fill}"/>`;
  }
  return o;
};
const BOLT = 'M34 -40L-22 14H8L-14 60L52 -6H20L46 -40Z';
const ART = {
  bubble: ink('M-52 -30H52V22H2L-22 44L-18 22H-52Z', '#fff') + [-26, 0, 26].map((x) => `<circle cx="${x}" cy="-4" r="7" fill="${K}"/>`).join(''),
  bolt: ink(spikes(0, 0, 54, 36, 12, 0.1, 1.2), '#fff') + `<g transform="translate(-9 -5) scale(.62)">${ink(BOLT, YELLOW, 7, 6)}</g>`,
  code: `<g transform="rotate(-7)">${ink('M-52 -36H52V36H-52Z', '#fff')}<path d="M-52 -17H52" stroke="${K}" stroke-width="5"/><circle cx="-40" cy="-27" r="4"/><circle cx="-27" cy="-27" r="4"/><path d="M-20 -5L-34 9L-20 23M20 -5L34 9L20 23M7 -8L-7 26" fill="none" stroke="${K}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g>`,
  phone: ink(spikes(0, 0, 50, 35, 14, 0.1, 2.3), YELLOW) + `<g transform="rotate(8)">${ink('M-20 -36H20V36H-20Z', '#fff')}<path d="M-20 -24H20M-20 22H20" stroke="${K}" stroke-width="4"/><circle cy="29" r="3"/></g><g transform="translate(-3 -2) scale(.3)">${ink(BOLT, BLUE, 9, 0)}</g>` + star(-126, 22, 15, GREEN) + star(126, -20, 14, '#fff', 0.2),
  burst: ink('M-50 34V4H-24V34ZM-14 34V-16H12V34ZM22 34V-38H48V34Z', '#fff'),
};

const header = ([id, title, fill, art]) => `<div class="shot header" id="header-${id}" style="background:${fill}">
  <svg class="bg" viewBox="0 0 820 116" preserveAspectRatio="xMidYMid slice">${dots(820, 380, 116, '#fff', 6)}${dots(0, 150, 116, '#fff', 5)}<g transform="translate(700 54) scale(.9)">${ART[art]}</g>${star(596, 40, 17, '#fff')}${star(790, 88, 13, YELLOW, 0.2)}</svg>
  <b>${title}</b></div>`;
const button = ([id, label, fill, icon]) => `<div class="shot sticker" id="btn-${id}"><div class="btn" style="background:${fill}">${ic(icon)}<span>${label}</span></div></div>`;
const panel = ([id, title, fill, items, art]) => `<div class="shot panel" id="stack-${id}"><div class="body" style="background:${fill}"><svg class="bg" viewBox="0 0 400 400" preserveAspectRatio="xMaxYMin slice">${dots(400, 150, 400, '#ffffffa6', 5)}</svg>
  <h3>${title}</h3><div class="chips">${Object.entries(items).map(([n, s]) => `<span>${ic(s)}${n}</span>`).join('')}</div>${art ? `<svg class="art" viewBox="-150 -56 300 112">${ART[art]}</svg>` : ''}</div></div>`;

const puffs = [[10, 176, 44], [66, 196, 46], [140, 200, 52], [214, 190, 40], [280, 208, 48], [600, 206, 46], [668, 190, 42], [738, 196, 50], [806, 176, 46]];
const footer = `<div class="shot footer" id="footer"><svg class="bg" viewBox="0 0 820 190" preserveAspectRatio="xMidYMid slice">${rays(410, 90, ORANGE)}${dots(0, 210, 190, RED)}${dots(820, 610, 190, RED)}
  ${puffs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + 5}" fill="${K}"/>`).join('')}${puffs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${SKY}"/>`).join('')}
  <g transform="translate(112 74) scale(.95)">${ART.bolt}</g><g transform="translate(712 72)">${ART.code}</g>${star(214, 46, 18, GREEN)}${star(640, 126, 14, '#fff', 0.1)}${star(618, 36, 13, BLUE, 0.3)}</svg><b>To be continued...</b></div>`;

const greeting = `<div class="shot sticker" id="greeting"><div class="hello">Hi everyone, I'm <em>Mrigank Singh!</em></div></div>`;

const page = () => `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bangers&family=Archivo+Black&display=block"><style>
*{box-sizing:border-box;margin:0}body{width:860px;padding:10px;color:${K};font:400 24px/1 Bangers}
.shot{margin-bottom:20px;position:relative}.bg{position:absolute;inset:0;width:100%;height:100%}
.header{width:820px;height:116px;border:6px solid ${K};overflow:hidden}
.header b{position:absolute;left:26px;top:12px;font:400 54px/1 Bangers;letter-spacing:2px;background:#fff;border:5px solid ${K};box-shadow:7px 7px 0 ${K};padding:9px 20px 5px;transform:rotate(-1.5deg)}
/* a thin white die-cut edge keeps ink outlines and shadows visible on GitHub's dark theme */
.sticker{width:max-content;padding:9px 15px 15px 9px;background:linear-gradient(#fff,#fff) 5px 5px/calc(100% - 10px) calc(100% - 10px) no-repeat}
.sticker>div{border:4px solid ${K};box-shadow:6px 6px 0 ${K};display:flex;align-items:center;white-space:nowrap}
.btn{height:56px;width:206px;justify-content:center;gap:11px;font-size:30px;letter-spacing:1px}.btn span{padding-top:4px}
.ic{width:20px;height:20px;fill:${K};flex:none}.btn .ic{width:27px;height:27px}
.hello{background:#fff;font-size:58px;letter-spacing:2px;padding:12px 22px 8px;gap:14px}.hello em{font-style:normal;background:${YELLOW};border:4px solid ${K};padding:6px 12px 2px;transform:rotate(-1.5deg)}
.grid{display:grid;grid-template-columns:400px 400px;gap:20px;margin-bottom:20px}
.panel{margin:0;padding:8px 14px 14px 8px;background:linear-gradient(#fff,#fff) 4px 4px/calc(100% - 8px) calc(100% - 8px) no-repeat;display:flex}
.body{position:relative;flex:1;border:5px solid ${K};box-shadow:6px 6px 0 ${K};padding:0 13px 20px;overflow:hidden}
.panel .body{overflow:visible}
h3{position:relative;display:inline-block;margin:0 0 16px -13px;background:${K};color:${YELLOW};font:400 27px/1 Bangers;letter-spacing:1.2px;padding:10px 16px 7px}
.chips{position:relative;display:flex;flex-wrap:wrap;gap:12px 11px}
.chips span{display:flex;align-items:center;gap:8px;background:#fff;border:3px solid ${K};box-shadow:4px 4px 0 ${K};font-size:23px;letter-spacing:.8px;padding:7px 10px 5px;white-space:nowrap}
.chips .ic{margin-top:-2px}
.art{position:absolute;left:50%;bottom:12px;width:260px;margin-left:-130px}
.footer{width:820px;height:190px;border:6px solid ${K};background:${YELLOW};overflow:hidden}
.footer b{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-2deg);font:400 46px/1 Bangers;letter-spacing:2px;white-space:nowrap;background:#fff;border:5px solid ${K};box-shadow:8px 8px 0 ${K};padding:14px 22px 9px}
</style>${greeting}${HEADERS.map(header).join('')}${BUTTONS.map(button).join('')}<div class="grid">${PANELS.map(panel).join('')}</div>${footer}`;

const slugs = new Set([...BUTTONS.map((b) => b[3]), ...PANELS.flatMap((p) => Object.values(p[3]))]);
await Promise.all([...slugs].map(async (s) => { icons[s] = await loadIcon(s); }));

const dir = mkdtempSync(join(tmpdir(), 'readme-art-'));
writeFileSync(join(dir, 'page.html'), page());
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${join(dir, 'profile')}`, '--no-first-run', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
try {
  const ws = await new Promise((res, rej) => {
    let buf = '';
    chrome.stderr.on('data', (d) => { const m = (buf += d).match(/ws:\/\/\S+/); if (m) res(new WebSocket(m[0])); });
    chrome.on('error', rej);
    setTimeout(() => rej(new Error('Chrome did not start')), 20000).unref();
  });
  await new Promise((r) => { ws.onopen = r; });
  let id = 0; const wait = new Map();
  ws.onmessage = (e) => { const m = JSON.parse(e.data); wait.get(m.id)?.(m); wait.delete(m.id); };
  let sessionId;
  const send = (method, params = {}) => new Promise((res, rej) => {
    wait.set(++id, (m) => (m.error ? rej(new Error(`${method}: ${m.error.message}`)) : res(m.result)));
    ws.send(JSON.stringify({ id, method, params, sessionId }));
  });
  const evaluate = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result.value;
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  sessionId = (await send('Target.attachToTarget', { targetId, flatten: true })).sessionId;
  await send('Page.navigate', { url: 'file:///' + join(dir, 'page.html').replaceAll('\\', '/') });
  const ok = await evaluate(`new Promise(r=>{const go=()=>document.readyState==='complete'?document.fonts.load('24px Bangers').then(f=>r(f.length>0)):setTimeout(go,50);go()})`);
  if (!ok) throw new Error('Bangers font did not load');
  await send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
  const boxes = await evaluate(`[...document.querySelectorAll('.shot')].map(e=>{const b=e.getBoundingClientRect();return{id:e.id,x:b.x+scrollX,y:b.y+scrollY,width:b.width,height:b.height}})`);
  for (const { id: name, ...clip } of boxes) {
    const { data } = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { ...clip, scale: 2 } });
    writeFileSync(join(OUT, `${name}.png`), Buffer.from(data, 'base64'));
    console.log(name, Math.round(clip.width), Math.round(clip.height));
  }
  await send('Browser.close').catch(() => {});
} finally {
  await new Promise((r) => { if (chrome.exitCode !== null) r(); chrome.on('exit', r); setTimeout(() => { chrome.kill(); r(); }, 5000).unref(); });
  try { rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* temp folder, the OS will clear it */ }
}
