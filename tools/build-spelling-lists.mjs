// Builds spelling-quest/lists/ (overview) and spelling-quest/lists/grade-<id>/ (36 weekly lists each).
// Called from build-pages.mjs; returns the page URLs for the sitemap.
import fs from "node:fs";
import path from "node:path";
import { GRADES, expand } from "./spelling-lists.mjs";

// Same packing as the app's encodeList (js/game.js): a-z ' - space digits, base 42, as base 36.
const CH = "abcdefghijklmnopqrstuvwxyz'- 0123456789", NEXT = 40, END = 41, BASE = 42n;
export function encodeList(name, words) {
  const syms = [];
  for (const c of name.toLowerCase().trim().slice(0, 30)) { const i = CH.indexOf(c); if (i >= 0) syms.push(i + 1); }
  syms.push(END);
  words.forEach((w, k) => { if (k) syms.push(NEXT); for (const c of w.toLowerCase()) { const i = CH.indexOf(c); if (i >= 0) syms.push(i + 1); } });
  let n = 1n; for (const s of syms) n = n * BASE + BigInt(s);
  return "SPELL2-" + n.toString(36).toUpperCase();
}
export function decodeList(code) {
  const m = code.match(/SPELL2-([0-9A-Za-z]+)/i); if (!m) return null;
  let n = 0n; for (const ch of m[1].toLowerCase()) n = n * 36n + BigInt(parseInt(ch, 36));
  const syms = []; while (n >= BASE) { syms.unshift(Number(n % BASE)); n /= BASE; }
  let name = "", words = [""], inName = true;
  for (const s of syms) {
    if (inName) { if (s === END) inName = false; else name += CH[s - 1] || ""; continue; }
    if (s === NEXT) words.push(""); else words[words.length - 1] += CH[s - 1] || "";
  }
  return { name, words: words.filter(Boolean) };
}

const PAGE_CSS = `
.lead{font-size:1.08rem}
.how{margin:18px 0;padding:14px 18px;border:1px solid var(--line);border-radius:14px;background:var(--card)}
.how h2{margin:0 0 .4rem;font-size:1.1rem}.how ol{margin:.3rem 0;padding-left:1.3rem}.how li{margin:.25rem 0}.how p{margin:.4rem 0 0;font-size:.93rem;color:var(--soft)}
.grades{list-style:none;padding:0;margin:18px 0;display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:14px}
.grades a{display:block;height:100%;padding:14px 16px;border:1px solid var(--line);border-radius:14px;background:var(--card);text-decoration:none;color:var(--ink)}
.grades a:hover{border-color:var(--accent)}
.grades b{display:block;font-size:1.2rem;color:var(--accent)}.grades span{display:block;font-size:.92rem;color:var(--soft);margin-top:.3rem}
.grades i{display:block;font-style:normal;font-size:.85rem;margin-top:.5rem}
.jump{display:flex;flex-wrap:wrap;gap:6px;margin:14px 0 6px;padding:0;list-style:none}
.jump a{display:inline-block;min-width:2.3em;text-align:center;padding:3px 6px;border-radius:8px;border:1px solid var(--line);background:var(--card);text-decoration:none;font-size:.9rem}
.jump a.r{background:var(--soon-bg);color:var(--soon);border-color:transparent}
.gnav{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}
.gnav a{padding:4px 12px;border-radius:999px;border:1px solid var(--line);text-decoration:none;font-weight:600;font-size:.92rem}
.gnav a.on{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}
.week{margin:14px 0;padding:12px 16px 14px;border:1px solid var(--line);border-radius:14px;background:var(--card);scroll-margin-top:10px}
.week.review{border-style:dashed}
.week h2{margin:0;font-size:1.05rem}.week h2 small{font-weight:600;color:var(--soft)}
.words{list-style:none;padding:0;margin:10px 0;display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:4px 14px;font-size:1.08rem}
.words li{padding:2px 0;border-bottom:1px dotted var(--line)}
.copy{display:flex;flex-wrap:wrap;gap:8px}
.copy button{font:inherit;font-size:.9rem;font-weight:600;padding:.4rem .9rem;border-radius:999px;cursor:pointer;border:0;background:var(--accent);color:var(--accent-ink)}
.copy button.alt{background:transparent;color:var(--accent);box-shadow:inset 0 0 0 2px var(--accent)}
.copy button.done{background:var(--soon-bg);color:var(--soon);box-shadow:none}
.tools{display:flex;flex-wrap:wrap;gap:10px;margin:8px 0}
.tools .dl{font-size:.9rem;font-weight:600;padding:.4rem .9rem;border-radius:999px;text-decoration:none;box-shadow:inset 0 0 0 2px var(--accent)}
@media print{.top,.gnav,.jump,.copy,.code,.how,.tools,.more,footer{display:none!important}body{background:#fff;color:#000}.week{break-inside:avoid;border-color:#999}}
`;
const COPY_JS = `function cp(t,b){const ok=()=>{const o=b.textContent;b.textContent="Copied!";b.classList.add("done");setTimeout(()=>{b.textContent=o;b.classList.remove("done")},1600)};if(navigator.clipboard&&isSecureContext)navigator.clipboard.writeText(t).then(ok,()=>fb(t,ok));else fb(t,ok)}
function fb(t,ok){const a=document.createElement("textarea");a.value=t;a.style.position="fixed";a.style.opacity="0";document.body.appendChild(a);a.select();try{document.execCommand("copy");ok()}catch(e){prompt("Copy this:",t)}a.remove()}
document.addEventListener("click",e=>{const a=e.target.closest("button[data-all]");if(a){cp([...document.querySelectorAll(".week")].map(w=>w.dataset.code).join("\n"),a);return}const b=e.target.closest("button[data-c]");if(!b)return;const w=b.closest(".week");cp(b.dataset.c==="code"?w.dataset.code:w.dataset.words.split(" ").join("\\n"),b)});`;

const HOW = (app, ex = "Grade 2 - week 5") => `<section class="how"><h2>How to load a list into Spelling Quest</h2>
<ol><li>Tap <b>Copy code</b> under the week you want.</li>
<li>In ${app}, open <b>Word Lists</b> and tap <b>📥 Import lists</b> (<b>Add from code</b> in older versions).</li>
<li>Paste, then tap <b>Add</b>. It arrives already named, like “${ex}”.</li></ol>
<p><b>Whole year at once</b> (Spelling Quest 1.1 or newer): tap <b>Copy all 36 codes</b> and paste them all in one go, or download the grade's text file and use <b>📂 Open a file</b> on the Import lists screen.</p>
<p>Or tap <b>Copy words</b> and paste them into <b>➕ New list</b>, where you can edit the words and add a sentence after a dash (<i>chain - The dog pulled on its chain.</i>) to have it read aloud.</p></section>`;

export function buildSpellingLists({ SITE, esc, CSS, today }) {
  const base = "spelling-quest/lists";
  const urls = [];
  const head = (title, desc, url, depth) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="SpaqiGames">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="https://i.ytimg.com/vi/YDxxuSoBavQ/maxresdefault.jpg">
<meta property="og:url" content="${url}">
<link rel="icon" href="${depth}img/favicon.png">
<style>${CSS}${PAGE_CSS}</style>
</head>
<body>`;
  const foot = (depth) => `<footer>Free to use at home and in class. Made by <a href="${depth}">SpaqiGames</a> · <a href="${depth}spelling-quest/">Spelling Quest</a> · Contact: <a href="mailto:SpaqiGames@gmail.com">SpaqiGames@gmail.com</a></footer>
</main>
<script>${COPY_JS}</script>
</body>
</html>
`;
  const gnav = (cur, depth) => `<nav class="gnav" aria-label="Grades">${GRADES.map((g) => `<a href="${depth}${base}/grade-${g.id}/"${g === cur ? ' class="on" aria-current="page"' : ""}>${esc(g.short === "K" ? "Kindergarten" : g.name)}</a>`).join("")}</nav>`;

  // Overview page
  const ovUrl = `${SITE}/${base}/`;
  const ovTitle = "Free Weekly Spelling Lists for Kindergarten to 5th Grade – 36 Weeks Each";
  const ovDesc = "A full school year of weekly spelling lists for kindergarten, 1st, 2nd, 3rd, 4th and 5th grade, sorted by phonics pattern with review weeks. Copy any list straight into the Spelling Quest app.";
  fs.mkdirSync(base, { recursive: true });
  fs.writeFileSync(path.join(base, "index.html"), `${head(ovTitle, ovDesc, ovUrl, "../../")}
<nav class="top"><a href="../">← Spelling Quest</a></nav>
<main>
<h1>Free spelling lists for a whole school year</h1>
<p class="lead">36 weekly lists for each grade from Kindergarten to 5th grade. Each week practices one spelling pattern, the way most phonics programs move through the year, and every ninth week reviews the hardest words from the eight before it.</p>
${HOW('the Spelling Quest app')}
<ul class="grades">
${GRADES.map((g) => { const w = expand(g); return `<li><a href="grade-${g.id}/"><b>${esc(g.name)}</b><span>${g.size} words a week · ${w.filter((x) => !x.review).length * g.size} words in all</span><span>${esc(g.blurb)}</span><i>Week 1: ${esc(w[0].words.slice(0, 5).join(", "))}…</i></a></li>`; }).join("\n")}
</ul>
<p>Using your school's own list? Type it into Spelling Quest with <b>➕ New list</b> instead. Any list can be shared with a code from its edit screen.</p>
${foot("../../")}`);
  urls.push(ovUrl);

  // One page per grade
  for (const g of GRADES) {
    const weeks = expand(g);
    const dir = path.join(base, `grade-${g.id}`);
    const url = `${SITE}/${base}/grade-${g.id}/`;
    const gname = g.short === "K" ? "Kindergarten" : `${g.name}`;
    const title = `${gname} Spelling Lists – 36 Weeks of Free Weekly Word Lists`;
    const desc = `Free ${gname.toLowerCase()} spelling words for the whole school year: 36 weekly lists of ${g.size} words, by phonics pattern, with review weeks. ${g.blurb}`;
    const label = g.short === "K" ? "Kindergarten" : `Grade ${g.short}`;
    const fname = `spelling-lists-${g.short === "K" ? "kindergarten" : "grade-" + g.short}.txt`;
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, fname), `# Spelling lists: ${gname}, 36 weeks\n# From spaqigames.github.io/spelling-quest/lists. In Spelling Quest: Word Lists > Import lists > Open a file.\n\n` +
      weeks.map((w) => `# ${label} - week ${w.n}\n${w.words.join("\n")}\n`).join("\n"));
    fs.writeFileSync(path.join(dir, "index.html"), `${head(title, desc, url, "../../../")}
<nav class="top"><a href="../">← All grades</a></nav>
<main>
<h1>${esc(gname)} spelling lists</h1>
<p class="lead">36 weeks of ${g.size}-word lists. ${esc(g.blurb)}</p>
${gnav(g, "../../../")}
${HOW('<a href="../../">Spelling Quest</a>', `${label} - week 1`)}
<div class="tools copy"><button data-all="1">📋 Copy all 36 codes</button><a class="dl" href="${fname}" download>⬇️ Download as a text file</a><button class="alt" onclick="print()">🖨️ Print all 36 weeks</button></div>
<ul class="jump" aria-label="Weeks">${weeks.map((w) => `<li><a href="#week-${w.n}"${w.review ? ' class="r" title="Review week"' : ""}>${w.n}</a></li>`).join("")}</ul>
${weeks.map((w) => {
  const code = encodeList(`${label} - Week ${w.n}`, w.words);
  return `<section class="week${w.review ? " review" : ""}" id="week-${w.n}" data-code="${code}" data-words="${esc(w.words.join(" "))}">
<h2>Week ${w.n} <small>· ${esc(w.title)}</small></h2>
<ul class="words">${w.words.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
<div class="copy"><button data-c="code">Copy code</button><button class="alt" data-c="words">Copy words</button></div>
</section>`; }).join("\n")}
${gnav(g, "../../../")}
${foot("../../../")}`);
    urls.push(url);
  }
  return urls;
}
