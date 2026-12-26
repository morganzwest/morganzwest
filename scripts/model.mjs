// Small white-card models in the style of the morganwest.me redesign, drawn as flat SVG faces.
// Same camera and sun as the site's 3D model. One piece of each model is in colour.
const az = -0.56, el = 0.56, ca = Math.cos(az), sa = Math.sin(az), ce = Math.cos(el), se = Math.sin(el);
const MAT = {
  light: { card: ["#F7F6F2", "#E4E3DE", "#CBCAC5"], base: ["#EAE9E4", "#CFCEC9", "#B9B8B3"], water: ["#C9D2EE", "#B4C0E4", "#9FADD6"], core: ["#2F5BEB", "#1743D6", "#0F2F9F"], door: "#0A1F6B", win: "#B4B3AE", shade: "#0F1524", so: 0.17 },
  dark: { card: ["#666E78", "#4C535B", "#3A4047"], base: ["#434A51", "#30353B", "#272B30"], water: ["#31437C", "#28376A", "#202C55"], core: ["#5F88FF", "#3B69F1", "#2B51C9"], door: "#FFE9CC", win: "#FFE6C4", shade: "#000000", so: 0.42 },
};
// "auto" holds both themes: every colour is a CSS variable that follows the viewer's light or dark setting.
const flat = (m) => ({ ...Object.fromEntries(["card", "base", "water", "core"].flatMap((k) => m[k].map((c, i) => [k + i, c]))), door: m.door, win: m.win, key: m.key, dig: m.dig, on: m.on, shade: m.shade, so: m.so });
Object.assign(MAT.light, { key: "#D3D2CD", dig: "#0F1524", on: "#FFFFFF" }); Object.assign(MAT.dark, { key: "#434A52", dig: "#FFE6C4", on: "#FFFFFF" });
MAT.auto = { ...Object.fromEntries(["card", "base", "water", "core"].map((k) => [k, [0, 1, 2].map((i) => `var(--m-${k}${i})`)])), ...Object.fromEntries(["door", "win", "key", "dig", "on", "shade", "so"].map((k) => [k, `var(--m-${k})`])) };
export const modelVars = (theme) => Object.entries(flat(MAT[theme])).map(([k, v]) => `--m-${k}:${v}`).join(";");
export function model(kind, theme, cx, cy, s) {
  const m = MAT[theme], P = (x, y, z) => [cx + (x * ca - z * sa) * s, cy - (-x * sa * se + y * ce - z * ca * se) * s];
  const f1 = (v) => +v.toFixed(1), poly = (pts, fill, more = "") => `<path d="M${pts.map((p) => P(...p).map(f1).join(" ")).join("L")}Z" fill="${fill}"${more}/>`;
  let o = ""; const shadows = [];
  const hull = (pts) => { pts = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const c = (a, b, d) => (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]), h = (l) => l.reduce((r, p) => { while (r.length > 1 && c(r.at(-2), r.at(-1), p) <= 0) r.pop(); r.push(p); return r; }, []).slice(0, -1); return h(pts).concat(h(pts.slice().reverse())); };
  const cast = (x, z, w, d, h, y) => { const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + (a * w) / 2, z + (b * d) / 2]); return `<path d="M${hull(c.concat(c.map(([a, b]) => [a + h * 0.85, b - h * 0.37]))).map(([a, b]) => P(a, y, b).map(f1).join(" ")).join("L")}Z"/>`; };
  const box = (x, z, w, d, h, y = 0, mat = "card") => { const [t, l, f] = m[mat], a = x - w / 2, b = x + w / 2, c = z - d / 2, e = z + d / 2, Y = y + h; o += poly([[a, y, c], [a, y, e], [a, Y, e], [a, Y, c]], l) + poly([[a, y, e], [b, y, e], [b, Y, e], [a, Y, e]], f) + poly([[a, Y, c], [b, Y, c], [b, Y, e], [a, Y, e]], t); };
  const front = (x, z, w, h, y, fill) => (o += poly([[x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y + h, z], [x - w / 2, y + h, z]], fill));
  const side = (x, z, d, h, y, fill) => (o += poly([[x, y, z - d / 2], [x, y, z + d / 2], [x, y + h, z + d / 2], [x, y + h, z - d / 2]], fill));
  const plinth = (w, d, list) => { o += `<g fill="${m.shade}" fill-opacity="${m.so}">${cast(0, 0, w, d, 0.5, 0)}</g>`; box(0, 0, w, d, 0.35, 0, "base"); const id = `p${kind}`, c = [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([a, b]) => P(a, 0.35, b).map(f1).join(" ")).join("L"); o += `<clipPath id="${id}"><path d="M${c}Z"/></clipPath><g clip-path="url(#${id})"><g opacity="${m.so}" fill="${m.shade}">${list.map((q) => cast(...q, 0.35)).join("")}</g></g>`; };
  const y0 = 0.35;
  if (kind === "gate") {
    plinth(6.4, 4.4, [[0.2, -1.55, 0.8, 0.8, 3.2], [0.2, 1.55, 0.8, 0.8, 3.2]]);
    box(0, -1.25, 6.4, 0.22, 1.15, y0); box(1.7, 0, 3, 2.28, 0.18, y0, "water"); box(0.2, -1.5, 0.8, 0.8, 3.1, y0);
    box(0.2, 0, 0.26, 2.2, 1.75, y0 + 0.55, "core"); box(-1.65, 0, 3.1, 2.28, 0.85, y0, "water");
    box(0.2, 1.5, 0.8, 0.8, 3.1, y0); front(0.2, 1.901, 0.26, 1.1, y0 + 0.5, m.win); side(-0.201, 1.5, 0.26, 1.1, y0 + 1.5, m.win); side(-0.201, -1.5, 0.26, 0.9, y0 + 1.7, m.win);
    box(0.2, 0, 1, 4.1, 0.4, y0 + 3.1); box(-1.75, 1.25, 2.9, 0.22, 1.15, y0); box(1.95, 1.25, 2.5, 0.22, 1.15, y0);
  } else if (kind === "laptop") {
    // Your own machine, running the code: the screen is the coloured part.
    const w = 4.7, t = y0 + 0.26, zs = -1.2, zf = zs + 0.111, h = 3.05, L = -w / 2;
    plinth(6.4, 4.6, [[0, 0.35, w, 3.2, 0.26], [0, zs, w, 0.22, h]]);
    box(0, 0.35, w, 3.2, 0.26, y0); box(0, zs, w, 0.22, h, t);
    const pane = (x0, x1, a, b, fill) => (o += poly([[x0, t + a, zf], [x1, t + a, zf], [x1, t + b, zf], [x0, t + b, zf]], fill));
    pane(L + 0.16, -L - 0.16, 0.2, h - 0.16, m.core[1]);
    [[0, 1.5], [0.35, 1.9], [0.35, 1.2], [0, 0.7]].forEach(([a, b], k) => pane(L + 0.5 + a, L + 0.5 + a + b, h - 0.72 - k * 0.42, h - 0.56 - k * 0.42, m.on));
    o += `<path d="M${[[0.55, 1.45], [1.05, 0.9], [1.85, 2.1]].map(([x, y]) => P(x, t + y, zf).map(f1).join(" ")).join("L")}" fill="none" stroke="${m.on}" stroke-width="${f1(s * 0.24)}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const flat = (x, z, a, b, fill) => (o += poly([[x, t, z], [x + a, t, z], [x + a, t, z + b], [x, t, z + b]], fill));
    for (let r = 0; r < 3; r++) for (let c = 0; c < 10; c++) flat(L + 0.36 + c * 0.4, -0.72 + r * 0.42, 0.31, 0.32, m.key);
    flat(-0.75, 0.75, 1.5, 0.85, m.key);
  } else {
    // One Sudoku box. Eight digits are in place and the ninth is dropping into its slot.
    const D = [[5, 3, 4], [6, 7, 2], [1, 9, 8]], p = 1.5, q = 1.38, h = 0.72, at = [], ty = y0 + 0.12;
    D.forEach((row, r) => row.forEach((n, c) => at.push([n, (c - 1) * p, (r - 1) * p])));
    const tile = (n, x, z, y, mat, ink) => { box(x, z, q, q, h, y, mat); const [X, Y] = P(x, y + h, z), k = s * 1.12, dy = 0.36; o += `<text class="I" transform="matrix(${[ca, sa * se, -sa, ca * se, X - sa * dy * k, Y + ca * se * dy * k].map((v) => +v.toFixed(3)).join(" ")})" font-size="${f1(k)}" text-anchor="middle" fill="${ink}">${n}</text>`; };
    plinth(5.1, 5.1, []); box(0, 0, 4.75, 4.75, 0.12, y0, "base");
    at.sort((a, b) => a[2] * ca + a[1] * sa - (b[2] * ca + b[1] * sa));
    for (const [n, x, z] of at) if (n === 4) { const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + (a * q) / 2, ty + 0.001, z + (b * q) / 2]); o += poly(c, m.core[2]); } else tile(n, x, z, ty, "card", m.dig);
    const [n, x, z] = at.find((a) => a[0] === 4), up = ty + 1.7;
    for (const [a, b] of [[-1, 1], [1, 1], [-1, -1]]) { const A = P(x + (a * q) / 2, up, z + (b * q) / 2), B = P(x + (a * q) / 2, ty + h, z + (b * q) / 2); o += `<path d="M${A.map(f1).join(" ")}L${B.map(f1).join(" ")}" stroke="${m.core[1]}" stroke-width="1.2" stroke-dasharray="2 3"/>`; }
    tile(n, x, z, up, "core", m.on);
  }
  return o;
}
