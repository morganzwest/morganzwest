// Every README image is drawn here as a standalone SVG: no scripts, no outside requests.
import { readFileSync } from "node:fs";
import { model, modelVars } from "./model.mjs";
// Cobalt by day, graphite and blue by night, as on morganwest.me.
export const T = {
  dark: { bg: "#1d2023", ink: "#f0f0ee", mut: "#a9adb1", acc: "#6f90ff", core: "#3b69f1", on: "#ffffff", pub: "#6f90ff", bad: "#ff9a80", line: "#c3c7cb", lead: "#8d949b", so: 0.36, po: 0.9, pulse: "#ffffff", box: "#2a2e32" },
  light: { bg: "#dfe1e4", ink: "#0f1524", mut: "#495062", acc: "#1743d6", core: "#1743d6", on: "#ffffff", pub: "#1743d6", bad: "#b3261e", line: "#495062", lead: "#191918", so: 0.42, po: 0.85, pulse: "#0f1524", box: "#f7f8f9" },
};
const vars = (theme) => Object.entries(T[theme]).map(([k, v]) => `--${k}:${v}`).join(";") + ";" + modelVars(theme);
const BOTH = `:root{${vars("light")}}@media(prefers-color-scheme:dark){:root{${vars("dark")}}}`;
T.auto = Object.fromEntries(Object.keys(T.dark).map((k) => [k, `var(--${k})`]));
const FONT = readFileSync(new URL("../assets/host-grotesk.woff2", import.meta.url), "base64");
// The logo pack's own outlines: icon first, then the name.
const LOGO = [...readFileSync(new URL("../assets/logo.svg", import.meta.url), "utf8").matchAll(/<path[^>]* d="([^"]+)"/g)].map((m) => m[1]);
if (LOGO.length !== 2) throw new Error("The logo file has changed shape");
export const lockup = (x, y, h, icon, name) => `<g transform="translate(${x} ${y}) scale(${+(h / 92).toFixed(4)})"><path d="${LOGO[0]}" fill="${icon}"/><path d="${LOGO[1]}" fill="${name}"/></g>`;
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
export const tx = (f, x, y, s, size, fill, more = "") => `<text class="${f}" x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${more}>${esc(s)}</text>`;
const r1 = (v) => +v.toFixed(1);
export const svg = (W, H, label, css, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(label)}"><style>@font-face{font-family:H;src:url(data:font/woff2;base64,${FONT})}.F,.I{font-family:H,Arial,sans-serif}.F{letter-spacing:-.028em}${css}@media(prefers-reduced-motion:reduce){*{animation:none!important}.mo{display:none}}</style>${body}</svg>`;
const rng = (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;

// The year as silk: every thread runs the whole year; the width at each week is that week's contributions.
export function silk(weeks, { x0, x1, yc, A, count, id, t, tail = [] }) {
  const N = weeks.length, max = Math.max(...weeks.map((w) => w[1])), R = rng(19), step = (x1 - x0) / (N - 1);
  const pts = weeks.map((w, i) => ({ x: x0 + i * step, y: yc + Math.sin(i * 0.17) * A * 0.07, nx: 0, ny: 1, h: Math.max(1, A * Math.sqrt(w[1] / max)) })).concat(tail);
  const B = 10; let share = 0; const shares = weeks.map((w) => (share = w[1] ? (w[1] - w[2]) / w[1] : share));
  let defs = "";
  for (let k = 0; k < B; k++) {
    let on = (k + 0.5) / B < shares[0], st = `<stop offset="0" stop-color="${on ? t.pub : t.line}" stop-opacity="${on ? t.po : t.so}"/>`;
    shares.forEach((s, i) => { const nx = (k + 0.5) / B < s; if (nx !== on) { const a = Math.max(0, (i - 0.8) / (N - 1)), b = Math.min(1, (i - 0.1) / (N - 1)); st += `<stop offset="${a.toFixed(4)}" stop-color="${on ? t.pub : t.line}" stop-opacity="${on ? t.po : t.so}"/><stop offset="${b.toFixed(4)}" stop-color="${nx ? t.pub : t.line}" stop-opacity="${nx ? t.po : t.so}"/>`; on = nx; } });
    defs += `<linearGradient id="${id}${k}" gradientUnits="userSpaceOnUse" x1="${x0}" y1="0" x2="${x1}" y2="0">${st}</linearGradient>`;
  }
  let body = "", pulses = "";
  const every = Math.floor(count / 9);
  for (let i = 0; i < count; i++) {
    const u = -1 + (2 * i) / (count - 1), ph = R() * 6.28, f = 0.1 + R() * 0.16, f2 = 0.3 + R() * 0.25, ph2 = R() * 6.28;
    const p = pts.map((q, k) => { const v = Math.max(-1, Math.min(1, u * 0.8 + 0.16 * Math.sin(k * f + ph) + 0.07 * Math.sin(k * f2 + ph2))); return [r1(q.x + q.nx * q.h * v), r1(q.y + q.ny * q.h * v)]; });
    let d = `M${p[0][0]} ${p[0][1]}`, px = p[0][0], py = p[0][1];
    for (let k = 0; k < p.length - 1; k++) {
      const a = p[k - 1] || p[k], b = p[k], c = p[k + 1], e = p[k + 2] || c, q = [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]];
      d += "c" + q.map((v, j) => r1(v - (j % 2 ? py : px))).join(" ").replace(/ -/g, "-"); px = c[0]; py = c[1];
    }
    const k = Math.floor(R() * B);
    body += `<path id="${id}t${i}" d="${d}" stroke="url(#${id}${k})"/>`;
    if (i % every === 2) pulses += `<use href="#${id}t${i}" pathLength="1000" class="mo pu" style="animation-duration:${r1(11 + R() * 9)}s;animation-delay:-${r1(R() * 18)}s"/>`;
  }
  // `pathLength` must sit on the path itself, so pulsed threads carry it.
  body = body.replace(new RegExp(`<path id="(${id}t(\\d+))"`, "g"), (m, a, n) => (n % every === 2 ? `<path id="${a}" pathLength="1000"` : m));
  return {
    css: `.pu{stroke:${t.pulse};stroke-width:1.5;stroke-opacity:.85;stroke-dasharray:16 1100;stroke-dashoffset:16;animation:pu 14s linear infinite}@keyframes pu{to{stroke-dashoffset:-1010}}.un{animation:un 2.6s cubic-bezier(.3,.1,.2,1) backwards}@keyframes un{from{transform:scaleX(0)}}`,
    defs, body: `<g fill="none" stroke-width=".9" stroke-linecap="round">${body}${pulses}</g>`, pts,
  };
}
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function months(weeks, pts, y, t, skip) {
  let o = "", seen = "";
  weeks.forEach((w, i) => { const e = new Date(+new Date(w[0]) + 6 * 864e5), m = e.getUTCMonth(); if (m !== seen && i > 0) { if (seen !== "" && m % skip === 0) o += tx("I", r1(pts[i].x), y, MON[m], 13, t.mut); } seen = m; });
  return o;
}
const fill = (s, n) => s.split(" ").reduce((o, w) => ((o.at(-1) + " " + w).length <= n ? (o[o.length - 1] += " " + w) : o.push(w), o), [""]).map((l) => l.trim()).filter(Boolean);
export function field(weeks, res, theme, narrow, mix) {
  const t = T[theme], W = narrow ? 420 : 860, L = narrow ? 24 : 44, pct = Math.round((res.priv / res.total) * 100), tot = res.total.toLocaleString("en-GB"), rows = mix || [];
  const say = narrow ? ["I set the direction, own", "the systems, and write", "code when a problem", "warrants it."] : ["I set the direction, own the systems,", "and write code when a problem warrants it."];
  const A = narrow ? 78 : 112, yc = narrow ? 384 : 346, cord = narrow ? 330 : 812, x1 = mix ? (narrow ? 282 : 726) : W + (narrow ? 0 : 0), mY = yc + A + 32;
  // Desktop: the three models stand in a row on the cord. Phone: the cord runs down through them.
  const top = mY + (narrow ? 104 : 88), rh = 206, cols = [168, 430, 676], s0 = narrow ? 18 : 27, gy = narrow ? 0 : top + 190, at = rows.map((q, i) => (narrow ? [cord, top + i * rh + 88] : [cols[i], gy]));
  const H = !mix ? mY + 28 : narrow ? top + rows.length * rh - 26 : gy + 194, top5 = { gate: [0, -4.05], hall: [0.94, -3.75], grid: [-0.62, -3.72] };
  let tail = [], S; const o0 = { x0: 0, x1, yc, A, count: narrow ? 64 : 110, id: "s", t };
  if (mix) {
    const y0 = yc + Math.sin(52 * 0.17) * A * 0.07, h0 = A * Math.sqrt(weeks.at(-1)[1] / Math.max(...weeks.map((w) => w[1]))), from = { x: x1, y: y0, h: h0 };
    if (!narrow) tail = strand({ from, cord, Y: gy - 12, xe: at[0][0] });
    else { const rad = cord - x1, y = y0 + rad, end = at.at(-1)[1], n = 14; for (let i = 1; i <= 6; i++) { const k = i / 6, a = (k * Math.PI) / 2; tail.push({ x: x1 + Math.sin(a) * rad, y: y0 + (1 - Math.cos(a)) * rad, nx: -Math.sin(a), ny: Math.cos(a), h: h0 * (1 - k) ** 1.3 + 5 }); } for (let i = 1; i <= n; i++) tail.push({ x: cord, y: y + ((end - y) * i) / n, nx: -1, ny: 0, h: 5 }); }
    S = silkTail(weeks, { ...o0, tail, field: true });
  } else S = silk(weeks, o0);
  const cloth = mix ? `<g fill="none" stroke-width=".9" stroke-linecap="round"><g clip-path="url(#u)">${S.main}</g>${S.tail}<g class="br" style="animation-delay:2.9s">${S.pulse}</g></g>` : `<g clip-path="url(#u)">${S.body}</g>`;
  let o = `<defs>${S.defs}<clipPath id="c"><rect width="${W}" height="${H}" rx="6"/></clipPath><clipPath id="u"><rect class="un" width="${W}" height="${H}"/></clipPath></defs><g clip-path="url(#c)"><rect width="${W}" height="${H}" fill="${t.bg}"/>${cloth}`;
  o += lockup(L, narrow ? 30 : 38, narrow ? 28 : 30, t.core, t.ink) + say.map((l, i) => tx("F", L - 1, (narrow ? 106 : 124) + i * (narrow ? 33 : 41), l, narrow ? 31 : 38, t.ink)).join("");
  const cy = narrow ? 238 : 200; o += narrow ? tx("I", L, cy, `${tot} contributions this year.`, 16, t.mut) + tx("I", L, cy + 21, `You can see ${100 - pct}% of them.`, 16, t.mut) : tx("I", L, cy, `${tot} contributions this year. You can see ${100 - pct}% of them.`, 17, t.mut);
  const P = S.pts, pk = weeks.reduce((a, w, i) => (w[1] > weeks[a][1] ? i : a), 0);
  const near = (i, n) => weeks.map((w, k) => k).filter((k) => Math.abs(k - i) <= n), tall = (i) => Math.max(...near(i, narrow ? 4 : 3).map((k) => P[k].h)), mean = (i, f) => near(i, 2).reduce((a, k) => a + f(weeks[k]), 0) / near(i, 2).length;
  const best = (list, f) => list.reduce((a, k) => (f(k) > f(a) ? k : a), list[0]), spots = weeks.map((w, k) => k).slice(3, 44), open = best(spots, (k) => mean(k, (w) => (w[1] ? (w[1] - w[2]) / w[1] : 0)));
  const shut = best(spots.filter((k) => k > 8 && Math.abs(k - open) > 9 && Math.abs(k - pk) > 8), (k) => mean(k, (w) => (w[1] ? w[2] / w[1] : 0)) * 200 - tall(k));
  if (weeks.some((w) => w[1] > w[2])) o += tx("I", r1(Math.max(L + 22, P[open].x)), r1(P[open].y + tall(open) + 24), "Public", 14, t.acc, 'text-anchor="middle"');
  o += tx("I", r1(P[shut].x), r1(P[shut].y - tall(shut) - 14), "Private", 14, t.mut, 'text-anchor="middle"');
  if (!narrow) o += tx("I", r1(Math.max(L + 60, P[pk].x)), r1(P[pk].y - A - 12), `${weeks[pk][1].toLocaleString("en-GB")} in one week`, 14, t.ink, 'text-anchor="middle"');
  o += months(weeks, P, mY, t, narrow ? 3 : 2);
  if (mix) {
    if (narrow) o += tx("F", L - 1, top - 34, "Public projects", 26, t.ink);
    rows.forEach((q, i) => {
      const [x, y] = at[i], [a, b] = top5[q.kind], lx = r1(x + a * s0), ly = r1(y + b * s0), up = narrow ? 0 : top + 12;
      o += `<g class="br" style="animation-delay:${(2.5 + i * 0.25).toFixed(2)}s">${model(q.kind, theme, x, y, s0)}`;
      if (!narrow) o += `<path d="M${lx} ${up}V${ly}" stroke="${t.lead}"/>` + tx("F", lx, up - 12, q.name, 27, t.ink, 'text-anchor="middle"');
      o += "</g>";
      const lines = fill(q.text, narrow ? 27 : 33);
      if (narrow) { const y0 = top + i * rh + 22; o += tx("F", L - 1, y0, q.name, 25, t.ink); lines.forEach((l, j) => (o += tx("I", L, y0 + 27 + j * 21, l, 15.5, t.mut))); o += tx("I", L, y0 + 34 + lines.length * 21, q.meta, 14, t.acc); }
      else { const X = [L, 304, 564][i]; lines.forEach((l, j) => (o += tx("I", X, y + 86 + j * 22, l, 15.5, t.mut))); o += tx("I", X, y + 93 + lines.length * 22, q.meta, 14.5, t.acc); }
    });
  }
  return svg(W, H, `Morgan West, Head of Technology. ${say.join(" ")} ${tot} contributions this year, ${pct}% of them private, drawn as threads.${mix ? " Projects: " + rows.map((q) => `${q.name}. ${q.text}`).join(" ") : ""}`, (theme === "auto" ? BOTH : "") + S.css + ".tl{animation:tl .9s ease-in-out 2s backwards}@keyframes tl{from{stroke-dasharray:1 1;stroke-dashoffset:1}to{stroke-dasharray:1 1;stroke-dashoffset:0}}.br{animation:br .7s ease-out backwards}@keyframes br{from{opacity:0}}", o + "</g>");
}
// The strand that leaves the field, runs down the edge and turns into the cursor.
function strand({ from, cord, Y, xe }) {
  const p = [], r = 26; let y = -60;
  if (from) { const rad = cord - from.x; for (let i = 1; i <= 6; i++) { const k = i / 6, a = (k * Math.PI) / 2; p.push({ x: from.x + Math.sin(a) * rad, y: from.y + (1 - Math.cos(a)) * rad, nx: -Math.sin(a), ny: Math.cos(a), h: from.h * (1 - k) ** 1.3 + 5 }); } y = from.y + rad; }
  const n = Math.max(1, Math.round((Y - r - y) / 45)); for (let i = from ? 1 : 0; i <= n; i++) p.push({ x: cord, y: y + ((Y - r - y) * i) / n, nx: -1, ny: 0, h: 5 });
  for (let i = 1; i <= 5; i++) { const a = (i / 5) * (Math.PI / 2); p.push({ x: cord - r + r * Math.cos(a), y: Y - r + r * Math.sin(a), nx: -Math.cos(a), ny: -Math.sin(a), h: 5 }); }
  const m = Math.max(2, Math.round((cord - r - xe) / 60)); for (let i = 1; i <= m; i++) p.push({ x: cord - r + ((xe - cord + r) * i) / m, y: Y, nx: 0, ny: -1, h: i === m ? 3 : 5 });
  return p;
}
// Like silk(), but the tail is its own set of paths: it doubles back, so it can't share the left-to-right gradient.
function silkTail(weeks, o) {
  const s = silk(weeks, o), N = weeks.length, last = weeks.at(-1), share = (last[1] - last[2]) / last[1]; let main = "", tail = "", pulse = "";
  [...s.body.matchAll(/<path id="\w+t(\d+)"[^>]*? d="M([-\d.]+) ([-\d.]+)([^"]*)" stroke="url\(#\w(\d)\)"/g)].forEach(([, i, x, y, d, k]) => {
    const seg = d.split(/(?=c)/), at = o.field ? N - 1 : N; let X = +x, Y = +y; seg.slice(0, at).forEach((c) => { const v = c.slice(1).match(/-?[\d.]+/g).map(Number); X += v[4]; Y += v[5]; });
    const td = `M${r1(X)} ${r1(Y)}${seg.slice(at).join("")}`, pub = (+k + 0.5) / 10 < share;
    if (o.field) main += `<path d="M${x} ${y}${seg.slice(0, at).join("")}" stroke="url(#${o.id}${k})"/>`;
    tail += `<path class="tl" pathLength="1" d="${td}" stroke="${pub ? o.t.pub : o.t.line}" stroke-opacity="${pub ? o.t.po : o.t.so}"/>`;
    if (i % Math.floor(o.count / 8) === 2) pulse += `<path class="mo pu" pathLength="1000" d="${o.field ? `M${x} ${y}${d}` : td}" style="animation-duration:${r1((o.field ? 13 : 6) + (i % 7))}s;animation-delay:-${(i * 3) % 17}s"/>`;
  });
  return { ...s, main, tail, pulse };
}
