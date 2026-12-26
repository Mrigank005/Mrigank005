// Renders the README artwork (about card, headers, project cards, buttons, tech panels, footer) to PNG.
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
  ['projects', 'Projects', YELLOW, 'rocket'],
  ['connect', 'Connect with me', PINK, 'bolt'],
  ['stack', 'Tech stack', GREEN, 'code'],
  ['stats', 'My stats', ORANGE, 'burst'],
];
// <b> marks the highlighted words. Keep the alt text in README.md in step with this.
const ABOUT = [
  'Specializing in <b>AI/ML</b> while exploring <b>FullStack Development and Cloud Engineering</b>',
  'Ask me about <b>DSA</b>, <b>Python</b>, <b>AI/ML</b>, or <b>Full Stack Development</b>',
  'I enjoy coding with some <b>chill music</b>',
  'Ping me for a <b>Table Tennis match!</b>',
  '<b>Night owl</b> - my best code happens after <b>10 PM</b>',
  'Coffee addiction level: <b>console.log("extreme")</b>',
  'Personal philosophy: <b>"It\'s not a bug - it\'s an undocumented feature."</b>',
  'Portfolio: <b>mrigank.is-a.dev</b>',
];
// file, name, colour, drawing, description, credit (optional), tech, call to action. Laid out in pairs, like the panels.
const PROJECTS = [
  ['portage', 'Portage', BLUE, 'card', 'A plugin that lets a coding agent add PayPal to an app built on Stripe, then makes a real sandbox payment and refund to show it works.', 'PayPal AI Hackathon 2026, with Lakshita Deopura (UI/UX)', ['TypeScript', 'MCP', 'Claude Code'], 'See it live'],
  ['tellus', 'Tellus', GREEN, 'globe', 'Ask how the climate is changing somewhere. Tellus answers from 45 years of NASA data and tells you if the trend is real or just weather.', 'NASA Space Apps 2026, with team Numero Uno', ['React', 'FastAPI', 'MapLibre'], 'See it live'],
  ['slm', 'Small model, new languages', PINK, 'languages', 'What happens when you tune a 3B model on English, then use it in other languages? I ran it on one Colab GPU to find out.', 'Paper accepted at BHASHA 2026, an ICON workshop', ['Qwen2.5', 'QLoRA', 'PyTorch'], 'Read the code'],
  ['lexibot', 'LexiBot', ORANGE, 'scales', 'A legal assistant for everyday questions on Indian consumer, traffic and harassment law. It answers from six Acts and names the one it used.', '', ['LangChain', 'Pinecone', 'Gemini'], 'See it live'],
  ['tola', 'Tola', YELLOW, 'gold', 'The same gram of gold has five prices on MCX. Tola shows why, then helps you pick the cheapest contract for what you want to buy.', "20th nationally, Hack in Hills '26, with Lakshita Deopura", ['Python', 'pandas', 'React'], 'See it live'],
  ['security', 'Security-review skill', RED, 'shield', 'Teaches a coding agent to spot risky dependencies, leaked secrets and unsafe data flow. It suggests fixes and never applies them on its own.', 'Accepted into github/awesome-copilot', ['Agent Skills', 'AppSec'], 'See the PR'],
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

// Drawings for the project covers, centred on 0,0 and about 110 tall.
const line = (d, w = 6, c = K) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const text = (x, y, t, size = 34) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Bangers, 'Nirmala UI', 'Segoe UI', sans-serif" font-weight="700" font-size="${size}">${t}</text>`;
const circle = (x, y, r, f, q = 5) => `<circle cx="${x + q}" cy="${y + q}" r="${r + 2}" fill="${K}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${K}" stroke-width="5"/>`;
ART.rocket = `<g transform="rotate(48) scale(.92)">${ink('M-12 32L0 62L12 32Z', ORANGE)}${ink('M-18 6L-36 32L-14 28ZM18 6L36 32L14 28Z', RED)}${ink('M0 -58C26 -34 24 8 14 32H-14C-24 8 -26 -34 0 -58Z', '#fff')}<circle cy="-14" r="9" fill="${BLUE}" stroke="${K}" stroke-width="5"/></g>`;
const COVER = {
  card: `<g transform="translate(-26 4) rotate(-8)">${ink('M-62 -38H62V38H-62Z', '#fff')}<path d="M-62 -20H62V-2H-62Z" fill="${K}"/><path d="M-48 18H-6" stroke="${K}" stroke-width="7"/><path d="M34 14H50V26H34Z" fill="${PINK}" stroke="${K}" stroke-width="4"/></g><g transform="translate(66 8)">${ink(spikes(0, 0, 42, 30, 11, 0.1), GREEN)}${line('M-15 1L-4 13L17 -11', 9)}</g>`,
  globe: `<ellipse cx="4" cy="6" rx="92" ry="20" transform="rotate(-16)" fill="none" stroke="${K}" stroke-width="6"/>${circle(0, 0, 48, BLUE)}<path d="M-34 -30C-18 -46 6 -40 4 -24S-12 -14 -14 0S-30 8 -44 -4ZM14 6C26 -4 42 0 45 8C42 28 26 42 14 42C4 34 2 16 14 6Z" fill="${YELLOW}" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>${line('M-88 28A92 20 -16 0 0 92 -20', 6)}<g transform="translate(92 -26) rotate(20)">${ink('M-10 -9H10V9H-10Z', '#fff', 4, 3)}<path d="M-28 -6H-12V6H-28ZM12 -6H28V6H12Z" fill="${RED}" stroke="${K}" stroke-width="4"/></g>`,
  languages: `<g transform="translate(-68 -8)">${ink('M-36 -34H36V22H4L-14 42L-14 22H-36Z', '#fff')}${text(0, 8, 'A', 40)}</g><g transform="translate(74 -8)">${ink('M-36 -34H36V22H14V42L-4 22H-36Z', YELLOW)}${text(0, 8, 'ع', 38)}</g><g transform="translate(3 14)">${ink('M-34 -34H34V24H8L0 40L-8 24H-34Z', GREEN)}${text(0, 9, 'अ', 38)}</g>`,
  scales: `${line('M5 -41V49M-29 53H39', 9)}${ink('M-34 44H34V54H-34Z', '#fff', 5, 4)}${ink('M-5 -42H5V44H-5Z', '#fff', 5, 4)}${ink('M-70 -34L70 -46V-36L-70 -24Z', YELLOW, 5, 4)}${line('M-64 -26L-88 16M-64 -26L-40 16M64 -38L40 4M64 -38L88 4', 4)}${ink('M-94 16H-34C-38 40 -90 40 -94 16Z', BLUE, 5, 4)}${ink('M34 4H94C90 28 38 28 34 4Z', RED, 5, 4)}${circle(0, -46, 9, '#fff', 3)}`,
  gold: `${[[-46, 18], [46, 18], [0, -24]].map(([x, y]) => `<g transform="translate(${x} ${y})">${ink('M-28 -18H28L42 20H-42Z', ORANGE)}<path d="M-20 -8H16" stroke="#fff" stroke-width="6" stroke-linecap="round"/></g>`).join('')}${star(82, -30, 15, '#fff')}${star(-78, -26, 12, '#fff', 0.2)}`,
  shield: `${ink('M0 -56L46 -40V-4C46 28 22 46 0 56C-22 46 -46 28 -46 -4V-40Z', '#fff', 6, 6)}<path d="M0 -40L32 -29V-4C32 18 16 32 0 40Z" fill="${BLUE}"/>${line('M-20 -2L-5 15L23 -17', 11)}${star(-84, -8, 15, YELLOW)}${star(84, 16, 15, GREEN, 0.1)}`,
};

const header = ([id, title, fill, art]) => `<div class="shot header" id="header-${id}" style="background:${fill}">
  <svg class="bg" viewBox="0 0 820 116" preserveAspectRatio="xMidYMid slice">${dots(820, 380, 116, '#fff', 6)}${dots(0, 150, 116, '#fff', 5)}<g transform="translate(700 54) scale(.9)">${ART[art]}</g>${star(596, 40, 17, '#fff')}${star(790, 88, 13, YELLOW, 0.2)}</svg>
  <b>${title}</b></div>`;
const about = (id, w) => `<div class="shot about ${id}" id="${id}" style="width:${w}px"><div class="top"><svg class="bg" viewBox="0 0 ${w} 104" preserveAspectRatio="xMaxYMid slice">${dots(w, w * 0.45, 104, '#fff', 6)}<g transform="translate(${w - (w > 500 ? 110 : 62)} 50) scale(${w > 500 ? 0.9 : 0.62})">${ART.bubble}</g>${w > 500 ? star(596, 40, 17, '#fff') + star(780, 82, 13, YELLOW, 0.2) : ''}</svg><strong>About me</strong></div>
  <ul>${ABOUT.map((t, i) => `<li><svg viewBox="-20 -20 40 40">${star(0, 0, 14, [YELLOW, PINK, BLUE, GREEN][i % 4])}</svg><span>${t}</span></li>`).join('')}</ul></div>`;
const project = ([id, name, fill, art, desc, credit, tech, cta]) => `<div class="shot panel" id="project-${id}"><div class="body card"><div class="cover" style="background:${fill}"><svg class="bg" viewBox="0 0 370 146" preserveAspectRatio="xMidYMid slice">${rays(185, 73, '#ffffff66', 12)}${dots(0, 90, 146, '#ffffffb3')}${dots(370, 280, 146, '#ffffffb3')}<g transform="translate(185 73)">${COVER[art]}</g></svg></div>
  <h4>${name}</h4><p>${desc}</p>${credit ? `<p class="credit">${credit}</p>` : ''}<div class="tags">${tech.map((t) => `<i>${t}</i>`).join('')}</div><div class="cta">${cta}<svg viewBox="0 0 30 20"><path d="M2 10H26M17 2L26 10L17 18" fill="none" stroke="${YELLOW}" stroke-width="4"/></svg></div></div></div>`;
const button = ([id, label, fill, icon]) => `<div class="shot sticker" id="btn-${id}"><div class="btn" style="background:${fill}">${ic(icon)}<span>${label}</span></div></div>`;
const panel = ([id, title, fill, items, art]) => `<div class="shot panel" id="stack-${id}"><div class="body" style="background:${fill}"><svg class="bg" viewBox="0 0 400 400" preserveAspectRatio="xMaxYMin slice">${dots(400, 150, 400, '#ffffffa6', 5)}</svg>
  <h3>${title}</h3><div class="chips">${Object.entries(items).map(([n, s]) => `<span>${ic(s)}${n}</span>`).join('')}</div>${art ? `<svg class="art" viewBox="-150 -56 300 112">${ART[art]}</svg>` : ''}</div></div>`;

const puffs = [[10, 176, 44], [66, 196, 46], [140, 200, 52], [214, 190, 40], [280, 208, 48], [600, 206, 46], [668, 190, 42], [738, 196, 50], [806, 176, 46]];
const footer = `<div class="shot footer" id="footer"><svg class="bg" viewBox="0 0 820 190" preserveAspectRatio="xMidYMid slice">${rays(410, 90, ORANGE)}${dots(0, 210, 190, RED)}${dots(820, 610, 190, RED)}
  ${puffs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + 5}" fill="${K}"/>`).join('')}${puffs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${SKY}"/>`).join('')}
  <g transform="translate(112 74) scale(.95)">${ART.bolt}</g><g transform="translate(712 72)">${ART.code}</g>${star(214, 46, 18, GREEN)}${star(640, 126, 14, '#fff', 0.1)}${star(618, 36, 13, BLUE, 0.3)}</svg><b>To be continued...</b></div>`;

const greeting = `<div class="shot sticker" id="greeting"><div class="hello">Hi everyone, I'm <em>Mrigank Singh!</em></div></div>`;

const page = () => `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bangers&family=Comic+Neue:wght@700&display=block"><style>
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
.about{border:6px solid ${K};background:#fff;font:700 24px/32px 'Comic Neue'}
.about .top{position:relative;height:104px;background:${BLUE};border-bottom:6px solid ${K};overflow:hidden}
.about strong{position:absolute;left:26px;top:12px;font:400 54px/1 Bangers;letter-spacing:2px;background:#fff;border:5px solid ${K};box-shadow:7px 7px 0 ${K};padding:9px 20px 5px;transform:rotate(-1.5deg)}
.about ul{list-style:none;padding:24px 28px 20px}.about li{display:flex;gap:12px;margin-bottom:10px}.about li svg{width:32px;height:32px;flex:none}
.about b{background:linear-gradient(transparent 58%,${YELLOW} 58%,${YELLOW} 94%,transparent 94%)}
.about-phone{font-size:21px;line-height:27px}.about-phone strong{left:14px;top:18px;font-size:42px}.about-phone ul{padding:20px 14px 12px}.about-phone li{gap:9px;margin-bottom:12px}.about-phone li svg{width:27px;height:27px}
.panel .card{display:flex;flex-direction:column;background:#fff;padding:0;font:700 19px/25px 'Comic Neue'}
.cover{position:relative;height:146px;border-bottom:5px solid ${K};overflow:hidden}
.card h4{font:400 34px/1 Bangers;letter-spacing:1.2px;padding:17px 16px 8px}.card p{padding:0 16px}
.card .credit{font-size:16.5px;line-height:21px;margin:11px 16px 0;padding:0 0 0 10px;border-left:6px solid ${RED}}
.tags{display:flex;flex-wrap:wrap;gap:8px;padding:14px 16px 16px;margin-top:auto}.tags i{font:400 18px/1 Bangers;letter-spacing:.8px;border:3px solid ${K};background:${YELLOW};padding:5px 8px 3px}
.cta{background:${K};color:${YELLOW};font:400 25px/1 Bangers;letter-spacing:1.2px;padding:11px 16px 8px;display:flex;justify-content:space-between;align-items:center}.cta svg{width:30px;height:20px;margin-top:-3px}
.footer{width:820px;height:190px;border:6px solid ${K};background:${YELLOW};overflow:hidden}
.footer b{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-2deg);font:400 46px/1 Bangers;letter-spacing:2px;white-space:nowrap;background:#fff;border:5px solid ${K};box-shadow:8px 8px 0 ${K};padding:14px 22px 9px}
</style>${greeting}${about('about', 820)}${about('about-phone', 400)}${HEADERS.map(header).join('')}${BUTTONS.map(button).join('')}<div class="grid">${PROJECTS.map(project).join('')}</div><div class="grid">${PANELS.map(panel).join('')}</div>${footer}`;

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
  const ok = await evaluate(`new Promise(r=>{const go=()=>document.readyState==='complete'?Promise.all(['24px Bangers','700 24px "Comic Neue"'].map(f=>document.fonts.load(f))).then(f=>r(f.every(x=>x.length))):setTimeout(go,50);go()})`);
  if (!ok) throw new Error('Web fonts did not load');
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
