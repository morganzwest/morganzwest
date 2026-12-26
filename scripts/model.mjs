// Small white-card models in the style of the morganwest.me redesign, drawn as flat SVG faces.
// Same camera and sun as the site's 3D model. One piece of each model is in colour.
const az = -0.56, el = 0.56, ca = Math.cos(az), sa = Math.sin(az), ce = Math.cos(el), se = Math.sin(el);
const MAT = {
  light: { card: ["#F7F6F2", "#E4E3DE", "#CBCAC5"], base: ["#EAE9E4", "#CFCEC9", "#B9B8B3"], water: ["#C9D2EE", "#B4C0E4", "#9FADD6"], core: ["#2F5BEB", "#1743D6", "#0F2F9F"], door: "#0A1F6B", win: "#B4B3AE", shade: "#0F1524", so: 0.17 },
  dark: { card: ["#666E78", "#4C535B", "#3A4047"], base: ["#434A51", "#30353B", "#272B30"], water: ["#31437C", "#28376A", "#202C55"], core: ["#5F88FF", "#3B69F1", "#2B51C9"], door: "#FFE9CC", win: "#FFE6C4", shade: "#000000", so: 0.42 },
};
// "auto" holds both themes: every colour is a CSS variable that follows the viewer's light or dark setting.
const flat = (m) => ({ ...Object.fromEntries(["card", "base", "water", "core"].flatMap((k) => m[k].map((c, i) => [k + i, c]))), door: m.door, win: m.win, lit: m.lit, shade: m.shade, so: m.so });
MAT.light.lit = "none"; MAT.dark.lit = MAT.dark.win;
MAT.auto = { ...Object.fromEntries(["card", "base", "water", "core"].map((k) => [k, [0, 1, 2].map((i) => `var(--m-${k}${i})`)])), ...Object.fromEntries(["door", "win", "lit", "shade", "so"].map((k) => [k, `var(--m-${k})`])) };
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
  } else if (kind === "hall") {
    const x = 0.75, w = 4, d = 3.2, h = 1.6, r = 0.95, n = 3, a = x - w / 2, fw = w / n, zf = d / 2, zb = -d / 2, Y = y0 + h;
    plinth(6.4, 4.4, [[x, 0, w, d, h + r * 0.7], [-2.25, 0.3, 1.1, 2.6, 1.3]]);
    for (let i = n - 1; i >= 0; i--) { const p = a + fw * i; o += poly([[p + fw / 2, Y + r, zb], [p + fw, Y, zb], [p + fw, Y, zf], [p + fw / 2, Y + r, zf]], m.core[2]) + poly([[p, Y, zb], [p + fw / 2, Y + r, zb], [p + fw / 2, Y + r, zf], [p, Y, zf]], m.core[0]); }
    side(a, 0, d, h, y0, m.core[1]);
    o += `<path d="M${[[a, y0, zf], [a, Y, zf], ...Array.from({ length: n }, (_, i) => [[a + fw * (i + 0.5), Y + r, zf], [a + fw * (i + 1), Y, zf]]).flat(), [a + w, y0, zf]].map((p) => P(...p).map(f1).join(" ")).join("L")}Z" fill="${m.core[2]}"/>`;
    for (let i = 0; i < n; i++) front(a + fw * (i + 0.5), zf + 0.01, fw * 0.42, h * 0.62, y0, m.door);
    box(-2.25, 0.3, 1.1, 2.6, 1.3, y0); for (let i = 0; i < 5; i++) side(-2.801, -0.7 + i * 0.5, 0.2, 0.8, y0 + 0.2, m.win);
  } else {
    // One Sudoku box: nine blocks, each as tall as its digit.
    const D = [[1, 9, 8], [6, 7, 2], [5, 3, 4]], p = 1.42, q = 1.16, at = []; D.forEach((row, r) => row.forEach((n, c) => at.push([n, (c - 1) * p, (r - 1) * p])));
    plinth(5, 5, at.map(([n, x, z]) => [x, z, q, q, n * 0.33]));
    at.sort((a, b) => a[2] * ca + a[1] * sa - (b[2] * ca + b[1] * sa)).forEach(([n, x, z]) => { box(x, z, q, q, n * 0.33, y0, n === 9 ? "core" : "card"); for (let i = 0; i < n; i++) { const wy = y0 + i * 0.33 + 0.1, cl = n === 9 ? m.door : m.win; side(x - q / 2 - 0.001, z, q * 0.62, 0.13, wy, cl); if (theme !== "light") front(x, z + q / 2 + 0.001, q * 0.62, 0.13, wy, theme === "dark" ? cl : m.lit); } });
  }
  return o;
}
