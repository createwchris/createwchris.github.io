// Builds the website into ../site. Run:  node build.mjs   (needs Node 18+, nothing to install)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(here, "..", "site");
const S = JSON.parse(fs.readFileSync(path.join(here, "content/site.json"), "utf8"));

/* ---------- helpers ---------- */
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const write = (rel, data) => { const f = path.join(OUT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, data); };
const exts = ["webp", "jpg", "jpeg", "png", "avif"];
const findImg = (base) => { for (const e of exts) if (fs.existsSync(path.join(OUT, "images", `${base}.${e}`))) return `/images/${base}.${e}`; return null; };

// image box: placeholder underneath, real image on top (found at build time, or discovered in the browser)
const imgBox = (base, alt = "") => {
  const f = findImg(base);
  const img = f ? `<img src="${f}" alt="${esc(alt)}" loading="lazy">` : `<img data-img="${base}" alt="${esc(alt)}" loading="lazy" hidden>`;
  return `<div class="ph"></div><div class="imgbox">${img}</div>`;
};

function frontmatter(txt) {
  const m = txt.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  const data = {};
  m[1].split("\n").forEach((l) => { const i = l.indexOf(":"); if (i > 0) data[l.slice(0, i).trim()] = l.slice(i + 1).trim(); });
  return { data, body: m[2].trim() };
}

/* ---------- tiny markdown ---------- */
function inline(s) {
  s = esc(s);
  s = s.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1" loading="lazy">');
  s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, t, u) => {
    u = u.replace(/&amp;/g, "&");
    u = u.replace(/^https?:\/\/(www\.)?createwithchris\.com/, "");
    const nt = /^(#|mailto:|tel:)/.test(u) ? "" : ' target="_blank" rel="noopener"';
    return `<a href="${esc(u) || "/"}"${nt}>${t}</a>`;
  });
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,;:!?]|$)/g, "$1<em>$2</em>");
  return s;
}
function md(src, ctx = {}) {
  const lines = src.replace(/\r/g, "").split("\n");
  const out = []; let i = 0, figN = 0;
  while (i < lines.length) {
    const l = lines[i].replace(/^\s+(?=[>|#\-*\d])/, ""); lines[i] = l;
    if (!l.trim()) { i++; continue; }
    if (/^---+$/.test(l.trim())) { out.push("<hr>"); i++; continue; }
    let m;
    if ((m = l.match(/^(#{1,6})\s+(.*)$/))) { const n = Math.max(2, Math.min(3, m[1].length === 1 ? 2 : m[1].length)); out.push(`<h${n}>${inline(m[2])}</h${n}>`); i++; continue; }
    if (l.startsWith(">")) { const b = []; while (i < lines.length && lines[i].startsWith(">")) b.push(lines[i++].replace(/^>\s?/, "")); out.push(`<blockquote>${md(b.join("\n"), ctx)}</blockquote>`); continue; }
    if (l.trim().startsWith("|")) {
      const rows = []; while (i < lines.length && lines[i].trim().startsWith("|")) rows.push(lines[i++]);
      const cells = (r) => r.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
      const body = rows.filter((r) => !/^\|\s*:?-{2,}/.test(r.trim()));
      const head = cells(body[0]), rest = body.slice(1).map(cells);
      out.push(`<div class="tbl"><table><thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>${rest.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`); continue;
    }
    if (/^([-*]|\d+\.)\s+/.test(l)) {
      const ord = /^\d+\./.test(l); const items = [];
      while (i < lines.length && /^([-*]|\d+\.)\s+/.test(lines[i])) items.push(lines[i++].replace(/^([-*]|\d+\.)\s+/, ""));
      out.push(`<${ord ? "ol" : "ul"}>${items.map((t) => `<li>${inline(t)}</li>`).join("")}</${ord ? "ol" : "ul"}>`); continue;
    }
    if ((m = l.trim().match(/^\*\(Images?:\s*(.*)\)\*$/)) && ctx.slug) {
      figN++; out.push(`<figure data-img="posts/${ctx.slug}-${figN}"><img alt="${esc(m[1])}" loading="lazy"><figcaption>${inline(m[1])}</figcaption></figure>`); i++; continue;
    }
    const p = [lines[i++]]; while (i < lines.length && lines[i].trim() && !/^(#{1,6}\s|>|\||[-*]\s|\d+\.\s|---+$)/.test(lines[i].trim())) p.push(lines[i++]);
    out.push(`<p>${inline(p.join(" "))}</p>`);
  }
  return out.join("\n");
}

/* ---------- content ---------- */
const posts = fs.readdirSync(path.join(here, "content/posts")).filter((f) => f.endsWith(".md")).map((f) => {
  const { data, body } = frontmatter(fs.readFileSync(path.join(here, "content/posts", f), "utf8"));
  data.body = body.replace(/^# .*\n+/, ""); data.ts = Date.parse(data.date) || 0; data.order = f; return data;
}).sort((a, b) => b.ts - a.ts || b.order.localeCompare(a.order));
const creations = fs.readdirSync(path.join(here, "content/creations")).filter((f) => f.endsWith(".md")).sort().map((f) => {
  const { data, body } = frontmatter(fs.readFileSync(path.join(here, "content/creations", f), "utf8"));
  data.sections = [...body.matchAll(/^## (.+)\n([\s\S]*?)(?=^## |$(?![\s\S]))/gm)].map((m) => [m[1], m[2].trim()]); return data;
});
const bySlug = Object.fromEntries(posts.map((p) => [p.slug, p]));

/* ---------- layout ---------- */
const icons = {
  pin: '<path d="M9 11a3 3 0 1 0 6 0a3 3 0 0 0-6 0"/><path d="M17.657 16.657l-4.243 4.243a2 2 0 0 1-2.827 0l-4.244-4.243a8 8 0 1 1 11.314 0z"/>',
  users: '<path d="M5 7a4 4 0 1 0 8 0a4 4 0 0 0-8 0"/><path d="M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/><path d="M21 21v-2a4 4 0 0 0-3-3.85"/>',
  chart: '<path d="M3 3v18h18"/><circle cx="9" cy="9" r="1.5"/><circle cx="14" cy="14" r="1.5"/><circle cx="19" cy="7" r="1.5"/><path d="M10 10l3 3M15 13l3-5"/>',
  rocket: '<path d="M4 13a8 8 0 0 1 7 7a6 6 0 0 0 3-5a9 9 0 0 0 6-8a3 3 0 0 0-3-3a9 9 0 0 0-8 6a6 6 0 0 0-5 3"/><path d="M7 14a6 6 0 0 0-3 6a6 6 0 0 0 6-3"/><path d="M15 9a1 1 0 1 0 2 0a1 1 0 0 0-2 0"/>'
};
const nav = () => `<header class="nav"><div class="wrap">
<a class="brand" href="/"><img src="/logo.png" alt="Create w/Chris logo" width="72" height="72"><span>create <b>w/</b>chris</span></a>
<button class="menu-toggle" aria-expanded="false" aria-controls="navlinks">Menu</button>
<nav class="navlinks" id="navlinks"><a href="/#creations">Creations</a><a href="/#competencies">Competencies</a><a href="/commentary/">Commentary</a><a class="btn btn-primary" href="/#contact">Let's Create</a></nav>
</div></header>`;
const footer = () => `<footer class="foot"><div class="wrap"><span>© ${S.year} Chris Allen</span><nav><a href="/#creations">Creations</a><a href="/#competencies">Competencies</a><a href="/commentary/">Commentary</a></nav></div></footer>`;

function layout({ title, desc, path: p, body, type = "website", ld = "", image }) {
  const url = S.url + p; const og = S.url + (image || "/logo.png");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${url}">
<meta property="og:type" content="${type}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${og}"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0C1E10"><link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" type="image/png" sizes="192x192" href="/favicon-192.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/fonts/dm-sans-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/style.css">${ld ? `<script type="application/ld+json">${ld}</script>` : ""}</head><body>
${nav()}${body}${footer()}<script src="/site.js" defer></script></body></html>`;
}

const fmtDate = (p) => p.date;
function postCard(p, cls = "") {
  return `<a class="card ${cls}" href="/commentary/${p.slug}/"><div class="thumb">${imgBox("posts/" + p.slug, p.title)}</div><div class="body"><span class="tag">${esc(p.category)}</span><h3>${esc(p.short_title || p.title)}</h3><p>${esc(p.excerpt)}</p><span class="date">${esc(p.date)}</span><span class="more">Read →</span></div></a>`;
}
function projCard(c) {
  return `<a class="card" href="/creations/${c.slug}/"><div class="thumb">${imgBox(c.image, c.title)}</div><div class="body"><span class="badge">${esc(c.badge)}</span><span class="tag">${esc(c.tag)}</span><h3>${esc(c.title)}</h3><p>${esc(c.card)}</p><span class="more">Read more →</span></div></a>`;
}

/* ---------- pages ---------- */
function home() {
  const h = S.hero;
  const mosaic = h.mosaic.map((m) => `<a href="/creations/${m.slug}/">${imgBox(m.image, m.name)}<div class="cap"><small>${esc(m.tag)}</small><span>${esc(m.name)}</span></div></a>`).join("");
  const stats = h.stats.map((s) => `<div><b>${esc(s[0])}</b><span>${esc(s[1])}</span></div>`).join("<i></i>");
  const mq = S.marquee.map((t) => `<span>${esc(t)} ·</span>`).join("");
  const logos = S.logos.map((l) => `<div class="co"><b>${esc(l[0])}</b><small>${esc(l[1])}</small></div>`).join("");
  const skills = S.skills.map((s) => `<div class="skill"><svg viewBox="0 0 24 24" aria-hidden="true">${icons[s[0]]}</svg><b>${esc(s[1])}</b><span>${esc(s[2])}</span></div>`).join("");
  const body = `<main>
<section class="hero"><div class="wrap"><div>
<h1 class="display"><span class="l1">Create products</span><span class="l2">people</span><span class="l3">love.</span></h1>
<p><strong class="lead">${esc(h.lead)}</strong>${esc(h.text)}</p>
<div class="btns"><a class="btn btn-primary" href="#creations">View my work</a><a class="btn btn-ghost" href="/commentary/">See how I think</a></div>
<div class="stats">${stats}</div></div>
<div class="mosaic">${mosaic}</div></div></section>
<div class="marquee" aria-hidden="true"><div>${mq}${mq}${mq}${mq}</div></div>
<section class="logos" aria-label="Experience"><div class="wrap"><span class="xp">Experience</span>${logos}</div></section>
<section class="light" id="creations"><div class="wrap"><div class="sec-head"><span class="label">Creations</span></div>
<div class="cards">${creations.map(projCard).join("")}</div></div></section>
<section class="about" id="competencies"><div class="wrap"><span class="label">Competencies</span><div class="cols">
<div class="col-l"><blockquote>“${esc(S.about.quote)}”</blockquote><p>${esc(S.about.body)}</p>
<div class="links"><a class="hot" href="${S.linkedin}" target="_blank" rel="noopener">LinkedIn →</a><a href="/resume.pdf" target="_blank" rel="noopener">Download résumé →</a></div></div>
<div><div class="skills">${skills}</div><div class="tools">${esc(S.tools)}</div></div></div></div></section>
<section class="light" id="commentary"><div class="wrap"><div class="sec-head"><span class="label">Commentary</span><a href="/commentary/">All posts →</a></div>
<div class="cards posts3">${posts.slice(0, 3).map((p) => postCard(p)).join("")}</div></div></section>
<section class="cta" id="contact"><div class="mid"><span class="label">Let's create</span><h2>Have a hard problem? Let's build something to solve it.</h2>
<p>Open to new product collaborations.</p>
<div class="btns"><a class="btn btn-primary" href="mailto:${S.email}">Get in touch</a><a class="btn btn-ghost" href="${S.linkedin}" target="_blank" rel="noopener">View LinkedIn</a></div></div>${footer()}</section>
</main>`;
  const ld = JSON.stringify({ "@context": "https://schema.org", "@type": "Person", name: S.name, url: S.url, jobTitle: "Product Leader", email: S.email, sameAs: [S.linkedin], knowsAbout: S.marquee });
  // home page has its own footer inside the CTA section, so skip the shared one
  return layout({ title: S.titleTag, desc: S.description, path: "/", body, ld }).replace(/<\/section>\n<\/main><footer[\s\S]*?<\/footer>/, "</section>\n</main>");
}

function creationPage(c) {
  const secs = c.sections.map(([h, b]) => `<section class="cs-sec"><h2>${esc(h)}</h2><div class="prose">${md(b)}</div></section>`).join("");
  const rel = (c.related || "").split(",").map((s) => bySlug[s.trim()]).filter(Boolean);
  const body = `<main class="page"><div class="wrap"><a class="back" href="/#creations">← Back to Creations</a>
<div class="hero-img">${imgBox(c.image, c.title)}</div>
<div class="cs-head"><span class="tag">${esc(c.tag)}</span><span class="dark-badge">${esc(c.badge)}</span><h1>${esc(c.title)}</h1></div>
<div class="meta"><div><small>Role</small><b>${esc(c.role)}</b></div><div><small>Company</small><b>${esc(c.company)}</b></div><div><small>Year</small><b>${esc(c.year)}</b></div><div><small>Type</small><b>${esc(c.type)}</b></div></div>
${secs}
${rel.length ? `<section class="related"><span class="label">Related commentary</span><div class="cards">${rel.map((p) => postCard(p)).join("")}</div></section>` : ""}
</div></main>`;
  return layout({ title: `${c.title} | Chris Allen`, desc: c.card, path: `/creations/${c.slug}/`, body, image: findImg(c.image) });
}

function commentaryIndex() {
  const body = `<main class="idx"><div class="wrap"><div class="head"><span class="label">Commentary</span><p>${esc(S.commentaryIntro)}</p></div>
<div class="cards posts3">${posts.map((p) => postCard(p)).join("")}</div></div></main>`;
  return layout({ title: "Commentary | Chris Allen", desc: S.commentaryIntro, path: "/commentary/", body });
}

function postPage(p, i) {
  const newer = posts[i - 1], older = posts[i + 1];
  const body = `<main class="page"><article class="post"><a class="back" href="/commentary/">← Back to Commentary</a>
<div class="meta-line label"><span class="cat">${esc(p.category)}</span><span class="d">${esc(p.date)}</span></div>
<h1>${esc(p.title)}</h1><p class="lede">${esc(p.excerpt)}</p>
<div class="cover">${imgBox("posts/" + p.slug, p.cover_image_alt || p.title)}</div>
<div class="prose">${md(p.body, { slug: p.slug })}</div>
<div class="postnav">${newer ? `<a href="/commentary/${newer.slug}/"><small>← Newer</small>${esc(newer.short_title || newer.title)}</a>` : "<span></span>"}${older ? `<a class="nx" href="/commentary/${older.slug}/"><small>Older →</small>${esc(older.short_title || older.title)}</a>` : ""}</div>
</article></main>`;
  const ld = JSON.stringify({ "@context": "https://schema.org", "@type": "BlogPosting", headline: p.title, description: p.excerpt, datePublished: new Date(p.ts).toISOString().slice(0, 10), author: { "@type": "Person", name: S.name } });
  return layout({ title: `${p.title} | Chris Allen`, desc: p.excerpt, path: `/commentary/${p.slug}/`, body, type: "article", ld, image: findImg("posts/" + p.slug) });
}

/* ---------- write ---------- */
for (const d of ["commentary", "creations"]) fs.rmSync(path.join(OUT, d), { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, "fonts"), { recursive: true });
for (const f of fs.readdirSync(path.join(here, "assets"))) {
  const dest = f.endsWith(".woff2") ? `fonts/${f}` : f;
  fs.copyFileSync(path.join(here, "assets", f), path.join(OUT, dest));
}
write("index.html", home());
write("commentary/index.html", commentaryIndex());
posts.forEach((p, i) => write(`commentary/${p.slug}/index.html`, postPage(p, i)));
creations.forEach((c) => write(`creations/${c.slug}/index.html`, creationPage(c)));
write("404.html", layout({ title: "Page not found | Chris Allen", desc: "Page not found", path: "/404.html", body: `<main class="page"><div class="wrap nf"><span class="label" style="color:var(--accent)">404</span><h1>That page wandered off.</h1><a class="btn btn-primary" href="/">Back home</a></div></main>` }));
const urls = ["/", "/commentary/", ...posts.map((p) => `/commentary/${p.slug}/`), ...creations.map((c) => `/creations/${c.slug}/`)];
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${S.url}${u}</loc></url>`).join("\n")}\n</urlset>\n`);
write("robots.txt", `User-agent: *\nAllow: /\nDisallow: /archive/\nSitemap: ${S.url}/sitemap.xml\n`);
// GitHub Pages can't do server redirects, so old addresses get small forwarding pages
// (PDF addresses get a copy of the file instead). Hosts that support _redirects use that file.
for (const [from, to] of S.redirects) {
  if (to.endsWith(".pdf")) { const src = path.join(OUT, to.slice(1)); if (fs.existsSync(src)) { fs.mkdirSync(path.dirname(path.join(OUT, from.slice(1))), { recursive: true }); fs.copyFileSync(src, path.join(OUT, from.slice(1))); } continue; }
  write(from.slice(1) + "index.html", `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Redirecting…</title><link rel="canonical" href="${S.url}${to}"><meta http-equiv="refresh" content="0; url=${to}"></head><body><p>This page has moved to <a href="${to}">${S.url}${to}</a>.</p><script>location.replace(${JSON.stringify(to)})</script></body></html>`);
}
write("_redirects", S.redirects.map((r) => `${r[0]} ${r[1]} 301`).join("\n") + "\n");
// The archived WordPress copy was exported with absolute links to the live domain, which now
// belongs to this site. Point those links back into the archive at build time (originals stay untouched in git).
{
  const base = "/archive/wordpress-2025";
  const root = path.join(OUT, "archive/wordpress-2025");
  if (fs.existsSync(root)) {
    const exts = new Set([".html", ".htm", ".css", ".js", ".json", ".xml", ".xsl", ".txt", ".svg"]);
    const hostRe = /(?:https?:)?(\\?\/\\?\/)(?:www\.)?createwithchris\.com(?=[\\\/"'\s)?#<]|$)/g;
    let changed = 0;
    const walk = (dir) => {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) { walk(p); continue; }
        if (!exts.has(path.extname(e.name).toLowerCase())) continue;
        const before = fs.readFileSync(p, "utf8");
        const after = before.replace(hostRe, (m, slashes) => (slashes.includes("\\") ? base.replace(/\//g, "\\/") : base));
        if (after !== before) { fs.writeFileSync(p, after); changed++; }
      }
    };
    walk(root);
    console.log(`Archive: rewrote links in ${changed} files`);
  }
}
console.log(`Built ${urls.length} pages -> ${OUT}`);
