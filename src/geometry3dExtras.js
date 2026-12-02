/**
 * 3D geometry extensions:
 * - Trapezoid-base solid template with selectable longer base (AB / CD / AD / BC)
 * - Dynamic 3D constructions:
 *   - Line–plane intersection (interLP)
 *   - Plane–plane intersection line (interPP)
 *   - Parallel line through a point (parL)
 *   - Line–line intersection supporting both point pairs and constructed lines (inter)
 */

export const TP = {
  shape: 'pyr',   // 'pyr' | 'prism'
  base: 'AB',     // 'AB' | 'CD' | 'AD' | 'BC'
  style: 'gen',   // 'gen' | 'iso' | 'right'
  apex: 'c',      // 'c' | 'A' | 'D'
  L: 4.4,
  s: 2.2,
  d: 2.4,
  h: 3.0,
};

export function tpHTML() {
  const optSel = (cur, items) =>
    items
      .map(([v, l]) => `<option value="${v}"${cur === v ? ' selected' : ''}>${l}</option>`)
      .join('');
  return (
    `<b>Hình mẫu đáy hình thang</b>` +
    `<div style="padding:0 8px;color:var(--mut);font-size:11px;max-width:255px">Chọn cạnh đáy lớn tuỳ ý (AB, CD, AD hoặc BC) và kiểu hình thang.</div>` +
    `<label class="it" style="padding:3px 10px">Loại khối <select data-tp="shape">${optSel(TP.shape, [
      ['pyr', 'Hình chóp S.ABCD'],
      ['prism', "Lăng trụ ABCD.A'B'C'D'"],
    ])}</select></label>` +
    `<label class="it" style="padding:3px 10px">Đáy lớn <select data-tp="base">${optSel(TP.base, [
      ['AB', 'AB (AB ∥ CD)'],
      ['CD', 'CD (CD ∥ AB)'],
      ['AD', 'AD (AD ∥ BC)'],
      ['BC', 'BC (BC ∥ AD)'],
    ])}</select></label>` +
    `<label class="it" style="padding:3px 10px">Dạng đáy <select data-tp="style">${optSel(TP.style, [
      ['gen', 'Hình thang thường'],
      ['iso', 'Hình thang cân'],
      ['right', 'Hình thang vuông'],
    ])}</select></label>` +
    `<label class="it" style="padding:3px 10px">Đỉnh S (chóp) <select data-tp="apex">${optSel(TP.apex, [
      ['c', 'Trên tâm đáy'],
      ['A', 'SA ⊥ đáy'],
      ['D', 'SD ⊥ đáy'],
    ])}</select></label>` +
    `<label class="it" style="padding:3px 10px">Đáy lớn = <input data-tp="L" type="number" step="0.2" min="0.8" max="12" value="${TP.L}" style="width:62px"></label>` +
    `<label class="it" style="padding:3px 10px">Đáy nhỏ = <input data-tp="s" type="number" step="0.2" min="0.4" max="12" value="${TP.s}" style="width:62px"></label>` +
    `<label class="it" style="padding:3px 10px">Cao đáy = <input data-tp="d" type="number" step="0.2" min="0.6" max="10" value="${TP.d}" style="width:62px"></label>` +
    `<label class="it" style="padding:3px 10px">Cao khối h = <input data-tp="h" type="number" step="0.2" min="0.6" max="12" value="${TP.h}" style="width:62px"></label>` +
    `<button class="it" data-a="mktp" style="font-weight:600;color:var(--ac)">✓ Vẽ hình đáy hình thang</button>`
  );
}

export function buildTrapData() {
  const rawL = Math.max(0.8, +TP.L || 4.4);
  const rawS = Math.max(0.4, +TP.s || 2.2);
  const big = Math.max(rawL, rawS);
  const small = Math.min(rawL, rawS);
  const d = Math.max(0.6, +TP.d || 2.4);
  const h = Math.max(0.6, +TP.h || 3.0);

  const hb = big / 2;
  const hs = small / 2;
  const hd = d / 2;
  const off =
    TP.style === 'iso'
      ? 0
      : TP.style === 'right'
        ? -(hb - hs)
        : -0.18 * (big - small);

  let basePts;
  if (TP.base === 'AB') {
    // AB (front, y = -hd) is longer base; CD (back, y = +hd) is shorter base
    basePts = [
      [-hb, -hd, 0],
      [hb, -hd, 0],
      [off + hs, hd, 0],
      [off - hs, hd, 0],
    ];
  } else if (TP.base === 'CD') {
    // CD (back, y = +hd) is longer base; AB (front, y = -hd) is shorter base
    basePts = [
      [off - hs, -hd, 0],
      [off + hs, -hd, 0],
      [hb, hd, 0],
      [-hb, hd, 0],
    ];
  } else if (TP.base === 'AD') {
    // AD (left, x = -hd) is longer base; BC (right, x = +hd) is shorter base
    basePts = [
      [-hd, -hb, 0],
      [hd, off - hs, 0],
      [hd, off + hs, 0],
      [-hd, hb, 0],
    ];
  } else {
    // BC (right, x = +hd) is longer base; AD (left, x = -hd) is shorter base
    basePts = [
      [-hd, off - hs, 0],
      [hd, -hb, 0],
      [hd, hb, 0],
      [-hd, off + hs, 0],
    ];
  }

  // Center the base horizontally around (0, 0) while preserving exact lengths and angles
  const cx = basePts.reduce((s, p) => s + p[0], 0) / 4;
  const cy = basePts.reduce((s, p) => s + p[1], 0) / 4;
  const B = basePts.map(([x, y, z]) => [+(x - cx).toFixed(4), +(y - cy).toFixed(4), z]);

  const styleLbl =
    TP.style === 'iso'
      ? 'hình thang cân'
      : TP.style === 'right'
        ? 'hình thang vuông'
        : 'hình thang';
  const sub = `đáy ${styleLbl}, đáy lớn ${TP.base}`;

  if (TP.shape === 'prism') {
    const top = B.map(([x, y]) => [x, y, h]);
    return {
      names: ['A', 'B', 'C', 'D', "A'", "B'", "C'", "D'"],
      coords: [...B, ...top],
      faces: [
        [0, 1, 2, 3],
        [4, 5, 6, 7],
        [0, 1, 5, 4],
        [1, 2, 6, 5],
        [2, 3, 7, 6],
        [3, 0, 4, 7],
      ],
      kind: 'prism',
      bases: [0, 1],
      sub,
    };
  }

  const apexPt =
    TP.apex === 'A'
      ? [B[0][0], B[0][1], h]
      : TP.apex === 'D'
        ? [B[3][0], B[3][1], h]
        : [0, 0, h];

  return {
    names: ['A', 'B', 'C', 'D', 'S'],
    coords: [...B, apexPt],
    faces: [
      [0, 1, 2, 3],
      [4, 0, 1],
      [4, 1, 2],
      [4, 2, 3],
      [4, 3, 0],
    ],
    kind: 'pyr',
    bases: [0],
    sub,
  };
}

/**
 * Resolve 2 representative 3D endpoints [p1, p2] for any segment/line object o (o.k === 's').
 * Supports standard segments/lines, plane-plane intersection lines (interPP), and parallel lines (parL).
 */
export function segEnds(o, vec, depth = 0) {
  if (!o || o.k !== 's' || depth > 8) return null;
  const { V, sub, add, mul, dot, cross, nl, cen } = vec;

  if (!o.f) {
    if (!o.refs || o.refs.length < 2) return null;
    const a = V(o.refs[0]);
    const b = V(o.refs[1]);
    if (!a.every(isFinite) || !b.every(isFinite)) return null;
    return [a, b];
  }

  if (o.f === 'parL') {
    const p = V(o.refs[0]);
    if (!p.every(isFinite)) return null;
    let e;
    if (o.refs.length === 2 && o.refs[1].k === 's') {
      e = segEnds(o.refs[1], vec, depth + 1);
    } else if (o.refs.length >= 3) {
      const a = V(o.refs[1]);
      const b = V(o.refs[2]);
      if (a.every(isFinite) && b.every(isFinite)) e = [a, b];
    }
    if (!e) return null;
    const dir = sub(e[1], e[0]);
    const len = nl(dir);
    if (!isFinite(len) || len < 1e-9) return null;
    const u = mul(dir, 1 / len);
    const span = Math.max(1.8, Math.min(4, len * 0.6));
    return [sub(p, mul(u, span)), add(p, mul(u, span))];
  }

  if (o.f === 'interPP') {
    if (!o.refs || o.refs.length < 6) return null;
    const pts = o.refs.map(V);
    if (pts.some((p) => !p.every(isFinite))) return null;
    const [A1, B1, C1, A2, B2, C2] = pts;
    const n1 = cross(sub(B1, A1), sub(C1, A1));
    const n2 = cross(sub(B2, A2), sub(C2, A2));
    if (nl(n1) < 1e-9 || nl(n2) < 1e-9) return null;
    const d = cross(n1, n2);
    const d2Len = dot(d, d);
    if (!isFinite(d2Len) || d2Len < 1e-10) return null;
    const k1 = dot(n1, A1);
    const k2 = dot(n2, A2);
    // Exact point on both planes: n1·p0 = k1, n2·p0 = k2
    const p0 = mul(add(mul(cross(n2, d), k1), mul(cross(d, n1), k2)), 1 / d2Len);
    const u = mul(d, 1 / Math.sqrt(d2Len));
    const mc = cen(pts);
    const c0 = add(p0, mul(u, dot(sub(mc, p0), u)));
    return [sub(c0, mul(u, 2.2)), add(c0, mul(u, 2.2))];
  }

  return null;
}

/**
 * Compute intersection of a line (2 points or 1 line ref) and a plane (3 points).
 */
export function calcInterLP(refs, vec) {
  const { V, sub, add, mul, dot, cross, nl } = vec;
  let e;
  let planePts;
  if (refs[0] && refs[0].k === 's') {
    e = segEnds(refs[0], vec);
    planePts = refs.slice(1, 4).map(V);
  } else {
    const a = V(refs[0]);
    const b = V(refs[1]);
    if (a.every(isFinite) && b.every(isFinite)) e = [a, b];
    planePts = refs.slice(2, 5).map(V);
  }
  if (!e || planePts.length < 3 || planePts.some((p) => !p.every(isFinite))) {
    return [NaN, NaN, NaN];
  }
  const [a, b] = e;
  const [p1, p2, p3] = planePts;
  const dir = sub(b, a);
  const n = cross(sub(p2, p1), sub(p3, p1));
  if (nl(dir) < 1e-9 || nl(n) < 1e-9) return [NaN, NaN, NaN];
  const denom = dot(dir, n);
  if (Math.abs(denom) < 1e-9) return [NaN, NaN, NaN];
  const t = dot(sub(p1, a), n) / denom;
  return add(a, mul(dir, t));
}

/**
 * Compute intersection (or closest midpoint) of 2 lines in 3D.
 * Each line can be given as a segment/line ref {k:'s'} or 2 point refs.
 */
export function calcInterLL(refs, vec) {
  const { V, sub, add, mul, dot } = vec;
  const lines = [];
  let i = 0;
  while (i < refs.length && lines.length < 2) {
    if (refs[i] && refs[i].k === 's') {
      const e = segEnds(refs[i], vec);
      if (!e) return [NaN, NaN, NaN];
      lines.push(e);
      i += 1;
    } else if (i + 1 < refs.length) {
      const a = V(refs[i]);
      const b = V(refs[i + 1]);
      if (!a.every(isFinite) || !b.every(isFinite)) return [NaN, NaN, NaN];
      lines.push([a, b]);
      i += 2;
    } else {
      return [NaN, NaN, NaN];
    }
  }
  if (lines.length < 2) return [NaN, NaN, NaN];
  const [p1, p2] = lines[0];
  const [p3, p4] = lines[1];
  const d1 = sub(p2, p1);
  const d2 = sub(p4, p3);
  const w = sub(p1, p3);
  const a = dot(d1, d1);
  const b = dot(d1, d2);
  const c = dot(d2, d2);
  const d = dot(d1, w);
  const e = dot(d2, w);
  const denom = a * c - b * b;
  if (Math.abs(denom) < 1e-9) return [NaN, NaN, NaN];
  const s = (b * e - c * d) / denom;
  const t = (a * e - b * d) / denom;
  return mul(add(add(p1, mul(d1, s)), add(p3, mul(d2, t))), 0.5);
}

/**
 * Helper for drawing faint extension from segment endpoints to a line–plane intersection point
 * when the intersection falls outside the finite segment AB.
 */
export function interLPExtAnchor(o, vec) {
  if (!o || o.k !== 'p' || o.f !== 'interLP' || !isFinite(o.x) || o.refs.length !== 5) return null;
  const { V, sub, dot } = vec;
  const a = V(o.refs[0]);
  const b = V(o.refs[1]);
  const q = V(o);
  const d = sub(b, a);
  const dd = dot(d, d);
  if (dd < 1e-9) return null;
  const t = dot(sub(q, a), d) / dd;
  if (t >= -0.02 && t <= 1.02) return null;
  return t < 0 ? a : b;
}
