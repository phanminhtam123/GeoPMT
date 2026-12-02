/**
 * Math symbol & bracket tools for the inline text annotation editor (#te).
 * Supports:
 * - Multi-line curly system braces ({ — dấu ngoặc hệ) rendered as seamless Bezier curves on Canvas
 * - Multi-line square brackets ([ — móc vuông) rendered as crisp vector brackets on Canvas
 * - Inclusion / set symbols (⊂ ⊃ ⊆ ⊇ ⊄ ∈ ∉ ∩ ∪ ∖ ∅)
 * - Geometry, algebra, Greek letters, superscripts, subscripts, paired brackets
 */

export const FNT_STACK =
  '"Cambria Math","STIX Two Math","Noto Sans Math",system-ui,"Segoe UI",sans-serif';

export const MATH_TABS = [
  {
    id: 'basic',
    label: 'Ngoặc & Kí hiệu',
    items: [
      { kind: 'brace', rows: 2, label: '{ Hệ 2', title: 'Chèn dấu ngoặc hệ 2 dòng (hoặc bọc các dòng đang chọn)', wide: true },
      { kind: 'brace', rows: 3, label: '{ Hệ 3', title: 'Chèn dấu ngoặc hệ 3 dòng (hoặc bọc các dòng đang chọn)', wide: true },
      { kind: 'bracket', rows: 2, label: '[ Móc 2', title: 'Chèn móc vuông (hoặc) 2 dòng (hoặc bọc các dòng đang chọn)', wide: true },
      { kind: 'bracket', rows: 3, label: '[ Móc 3', title: 'Chèn móc vuông (hoặc) 3 dòng (hoặc bọc các dòng đang chọn)', wide: true },
      { kind: 'pair', open: '[', close: ']', label: '[ ]', title: 'Cặp móc vuông [ ]', wide: true },
      { kind: 'pair', open: '{', close: '}', label: '{ }', title: 'Cặp ngoặc nhọn { }', wide: true },
      { kind: 'pair', open: '|', close: '|', label: '| |', title: 'Giá trị tuyệt đối | |', wide: true },
      // Dấu bao hàm & tập hợp
      { kind: 'sym', v: '⊂', title: 'Bao hàm / tập con (⊂)' },
      { kind: 'sym', v: '⊃', title: 'Chứa (⊃)' },
      { kind: 'sym', v: '⊆', title: 'Bao hàm hoặc bằng (⊆)' },
      { kind: 'sym', v: '⊇', title: 'Chứa hoặc bằng (⊇)' },
      { kind: 'sym', v: '⊄', title: 'Không là tập con (⊄)' },
      { kind: 'sym', v: '∈', title: 'Thuộc (∈)' },
      { kind: 'sym', v: '∉', title: 'Không thuộc (∉)' },
      { kind: 'sym', v: '∩', title: 'Giao (∩)' },
      { kind: 'sym', v: '∪', title: 'Hợp (∪)' },
      { kind: 'sym', v: '∖', title: 'Hiệu tập hợp (∖)' },
      { kind: 'sym', v: '∅', title: 'Tập rỗng (∅)' },
      // Kí hiệu toán & hình học phổ biến
      { kind: 'sym', v: '⊥', title: 'Vuông góc (⊥)' },
      { kind: 'sym', v: '∥', title: 'Song song (∥)' },
      { kind: 'sym', v: '△', title: 'Tam giác (△)' },
      { kind: 'sym', v: '∠', title: 'Góc (∠)' },
      { kind: 'sym', v: '°', title: 'Độ (°)' },
      { kind: 'sym', v: '⇒', title: 'Suy ra (⇒)' },
      { kind: 'sym', v: '⇔', title: 'Tương đương (⇔)' },
      { kind: 'sym', v: '→', title: 'Mũi tên (→)' },
      { kind: 'sym', v: '≡', title: 'Trùng nhau / đồng nhất (≡)' },
      { kind: 'sym', v: '≈', title: 'Xấp xỉ (≈)' },
      { kind: 'sym', v: '≠', title: 'Khác (≠)' },
      { kind: 'sym', v: '≤', title: 'Nhỏ hơn hoặc bằng (≤)' },
      { kind: 'sym', v: '≥', title: 'Lớn hơn hoặc bằng (≥)' },
      { kind: 'sym', v: '±', title: 'Cộng trừ (±)' },
      { kind: 'sym', v: '·', title: 'Nhân chấm (·)' },
      { kind: 'sym', v: '×', title: 'Nhân chéo (×)' },
      { kind: 'sym', v: '√', title: 'Căn bậc hai (√)' },
      { kind: 'sym', v: 'π', title: 'Số Pi (π)' },
      { kind: 'sym', v: '∞', title: 'Vô cùng (∞)' },
      { kind: 'sym', v: '′', title: 'Phẩy (′)' },
    ],
  },
  {
    id: 'alg',
    label: 'Đại số & Logic',
    items: [
      { kind: 'sym', v: '∀', title: 'Với mọi (∀)' },
      { kind: 'sym', v: '∃', title: 'Tồn tại (∃)' },
      { kind: 'sym', v: '∄', title: 'Không tồn tại (∄)' },
      { kind: 'sym', v: 'ℝ', title: 'Tập số thực (ℝ)' },
      { kind: 'sym', v: 'ℤ', title: 'Tập số nguyên (ℤ)' },
      { kind: 'sym', v: 'ℕ', title: 'Tập số tự nhiên (ℕ)' },
      { kind: 'sym', v: 'ℚ', title: 'Tập số hữu tỉ (ℚ)' },
      { kind: 'sym', v: 'ℂ', title: 'Tập số phức (ℂ)' },
      { kind: 'sym', v: '∑', title: 'Tổng Sigma (∑)' },
      { kind: 'sym', v: '∏', title: 'Tích Pi (∏)' },
      { kind: 'sym', v: '∫', title: 'Tích phân (∫)' },
      { kind: 'sym', v: '∬', title: 'Tích phân kép (∬)' },
      { kind: 'sym', v: '∂', title: 'Đạo hàm riêng (∂)' },
      { kind: 'sym', v: '∇', title: 'Nabla (∇)' },
      { kind: 'sym', v: '∛', title: 'Căn bậc ba (∛)' },
      { kind: 'sym', v: '∜', title: 'Căn bậc bốn (∜)' },
      { kind: 'sym', v: '÷', title: 'Chia (÷)' },
      { kind: 'sym', v: '∝', title: 'Tỉ lệ với (∝)' },
      { kind: 'sym', v: '≅', title: 'Bằng nhau / đồng dạng (≅)' },
      { kind: 'sym', v: '∽', title: 'Đồng dạng (∽)' },
      { kind: 'sym', v: '≃', title: 'Tương đương tiệm cận (≃)' },
      { kind: 'sym', v: '∴', title: 'Do đó (∴)' },
      { kind: 'sym', v: '∵', title: 'Vì (∵)' },
      { kind: 'sym', v: '∡', title: 'Góc có hướng (∡)' },
      { kind: 'sym', v: '∦', title: 'Không song song (∦)' },
      { kind: 'sym', v: '⌢', title: 'Cung tròn (⌢)' },
      { kind: 'sym', v: '″', title: 'Hai phẩy (″)' },
      { kind: 'pair', open: '⟨', close: '⟩', label: '⟨ ⟩', title: 'Tích vô hướng ⟨ ⟩', wide: true },
      { kind: 'pair', open: '⌊', close: '⌋', label: '⌊ ⌋', title: 'Phần nguyên dưới ⌊ ⌋', wide: true },
      { kind: 'pair', open: '⌈', close: '⌉', label: '⌈ ⌉', title: 'Phần nguyên trên ⌈ ⌉', wide: true },
    ],
  },
  {
    id: 'sup',
    label: 'Mũ / Chỉ số',
    items: [
      ...'⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿˣ'.split('').map((v) => ({ kind: 'sym', v, title: `Chỉ số trên ${v}` })),
      ...'₀₁₂₃₄₅₆₇₈₉₊₋ₙᵢ'.split('').map((v) => ({ kind: 'sym', v, title: `Chỉ số dưới ${v}` })),
      { kind: 'sym', v: '\u20D7', label: 'a⃗', title: 'Dấu vectơ trên kí tự đứng trước' },
      { kind: 'sym', v: '\u0302', label: 'Â', title: 'Dấu góc / mũ trên kí tự đứng trước' },
      { kind: 'sym', v: '\u0304', label: 'ā', title: 'Gạch ngang trên kí tự đứng trước' },
      { kind: 'sym', v: '½', title: '1/2' },
      { kind: 'sym', v: '⅓', title: '1/3' },
      { kind: 'sym', v: '¼', title: '1/4' },
      { kind: 'sym', v: '⅔', title: '2/3' },
      { kind: 'sym', v: '¾', title: '3/4' },
    ],
  },
  {
    id: 'greek',
    label: 'Hy Lạp',
    items: 'αβγδεζηθλμπρστφψωΔΓΘΛΠΣΦΨΩ'
      .split('')
      .map((v) => ({ kind: 'sym', v, title: `Chữ Hy Lạp ${v}` })),
  },
];

const BRACE_PREFIX_RE = /^(\s*)([⎧⎨⎩⎪])\s?(.*)$/;
const BRACKET_PREFIX_RE = /^(\s*)([⎡⎢⎣])\s?(.*)$/;

function buildGroupPrefixes(kind, count) {
  const n = Math.max(2, count);
  if (kind === 'brace') {
    if (n === 2) return ['⎧ ', '⎩ '];
    const mid = Math.floor((n - 1) / 2);
    return Array.from({ length: n }, (_, i) =>
      i === 0 ? '⎧ ' : i === n - 1 ? '⎩ ' : i === mid ? '⎨ ' : '⎪ '
    );
  }
  return Array.from({ length: n }, (_, i) =>
    i === 0 ? '⎡ ' : i === n - 1 ? '⎣ ' : '⎢ '
  );
}

export function applyMathInsert(ta, item) {
  if (!ta) return;
  const val = ta.value;
  const s = ta.selectionStart ?? val.length;
  const e = ta.selectionEnd ?? val.length;
  const sel = val.slice(s, e);

  let insert = '';
  let caretOffset = 0;

  if (item.kind === 'brace' || item.kind === 'bracket') {
    if (sel.includes('\n')) {
      const lines = sel.split('\n').map((ln) => {
        const m1 = BRACE_PREFIX_RE.exec(ln);
        if (m1) return m1[1] + m1[3];
        const m2 = BRACKET_PREFIX_RE.exec(ln);
        if (m2) return m2[1] + m2[3];
        return ln;
      });
      const pref = buildGroupPrefixes(item.kind, lines.length);
      insert = lines.map((ln, idx) => pref[idx] + ln).join('\n');
      caretOffset = insert.length;
    } else {
      const needLeadNL = s > 0 && val[s - 1] !== '\n';
      const pref = buildGroupPrefixes(item.kind, item.rows || 2);
      const firstBody = sel || '';
      const lines = pref.map((p, idx) => (idx === 0 ? p + firstBody : p));
      insert = (needLeadNL ? '\n' : '') + lines.join('\n');
      caretOffset = (needLeadNL ? 1 : 0) + pref[0].length + firstBody.length;
    }
  } else if (item.kind === 'pair') {
    insert = item.open + sel + item.close;
    caretOffset = sel ? insert.length : item.open.length;
  } else {
    insert = item.v;
    caretOffset = insert.length;
  }

  ta.value = val.slice(0, s) + insert + val.slice(e);
  const pos = s + caretOffset;
  ta.focus();
  ta.setSelectionRange(pos, pos);
  ta.dispatchEvent(new Event('input', { bubbles: true }));
}

/**
 * Parse text lines into render segments: plain lines and contiguous multi-line
 * system brace ({) or square bracket ([) groups.
 */
function parseRichLines(txt) {
  const raw = String(txt || '').split('\n');
  const parsed = raw.map((line) => {
    let m = BRACE_PREFIX_RE.exec(line);
    if (m) return { group: 'brace', indent: m[1], body: m[3], raw: line };
    m = BRACKET_PREFIX_RE.exec(line);
    if (m) return { group: 'bracket', indent: m[1], body: m[3], raw: line };
    return { group: null, indent: '', body: line, raw: line };
  });

  const blocks = [];
  let i = 0;
  while (i < parsed.length) {
    const cur = parsed[i];
    if (cur.group) {
      let j = i + 1;
      while (j < parsed.length && parsed[j].group === cur.group && parsed[j].indent === cur.indent) {
        j++;
      }
      if (j - i >= 2) {
        blocks.push({
          kind: cur.group,
          start: i,
          end: j - 1,
          indent: cur.indent,
          lines: parsed.slice(i, j).map((x) => x.body),
        });
        i = j;
        continue;
      }
    }
    blocks.push({ kind: 'plain', start: i, end: i, text: cur.raw });
    i++;
  }
  return { count: raw.length, blocks };
}

export function measureRichText(g, o, FNT) {
  g.font = FNT(o);
  const { count, blocks } = parseRichLines(o.txt);
  const brW = o.fs * 0.72;
  let maxW = 20;

  for (const b of blocks) {
    if (b.kind === 'plain') {
      maxW = Math.max(maxW, g.measureText(b.text).width);
    } else {
      const indW = b.indent ? g.measureText(b.indent).width : 0;
      for (const ln of b.lines) {
        maxW = Math.max(maxW, indW + brW + g.measureText(ln).width);
      }
    }
  }
  o.w = maxW + 8;
  o.h = count * o.fs * 1.25 + 6;
}

function drawCurlyBrace(g, x, yTop, yBot, w, lw) {
  const h = yBot - yTop;
  const mid = (yTop + yBot) / 2;
  const xR = x + w;
  const xM = x + w * 0.48;
  const r = Math.min(w * 0.52, h * 0.18);

  g.save();
  g.lineWidth = lw;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(xR, yTop);
  g.bezierCurveTo(xM, yTop, xM, yTop + r * 0.6, xM, yTop + r);
  g.lineTo(xM, mid - r);
  g.bezierCurveTo(xM, mid - r * 0.25, x, mid, x, mid);
  g.bezierCurveTo(x, mid, xM, mid + r * 0.25, xM, mid + r);
  g.lineTo(xM, yBot - r);
  g.bezierCurveTo(xM, yBot - r * 0.6, xM, yBot, xR, yBot);
  g.stroke();
  g.restore();
}

function drawSquareBracket(g, x, yTop, yBot, w, lw) {
  const xL = x + w * 0.22;
  const xR = x + w * 0.92;
  g.save();
  g.lineWidth = lw;
  g.lineCap = 'square';
  g.lineJoin = 'miter';
  g.beginPath();
  g.moveTo(xR, yTop);
  g.lineTo(xL, yTop);
  g.lineTo(xL, yBot);
  g.lineTo(xR, yBot);
  g.stroke();
  g.restore();
}

export function drawRichText(g, o, FNT, fgColor) {
  g.font = FNT(o);
  const color = o.c || fgColor;
  g.fillStyle = color;
  g.strokeStyle = color;
  g.textBaseline = 'top';
  g.textAlign = 'left';

  const lh = o.fs * 1.25;
  const x0 = -o.w / 2 + 4;
  const y0 = -o.h / 2 + 3;
  const brW = o.fs * 0.72;
  const lw = Math.max(1.3, o.fs * (o.b ? 0.1 : 0.075));

  const { blocks } = parseRichLines(o.txt);
  for (const b of blocks) {
    if (b.kind === 'plain') {
      g.fillText(b.text, x0, y0 + b.start * lh);
    } else {
      const indW = b.indent ? g.measureText(b.indent).width : 0;
      const bx = x0 + indW;
      const yTop = y0 + b.start * lh + o.fs * 0.08;
      const yBot = y0 + (b.end + 1) * lh - o.fs * 0.2;
      if (b.kind === 'brace') {
        drawCurlyBrace(g, bx, yTop, yBot, brW * 0.78, lw);
      } else {
        drawSquareBracket(g, bx, yTop, yBot, brW * 0.76, lw);
      }
      b.lines.forEach((ln, idx) => {
        g.fillText(ln, bx + brW, y0 + (b.start + idx) * lh);
      });
    }
  }
}

export function setupMathToolbar(wEl, getTextarea) {
  const bar = wEl.querySelector('#teb');
  if (!bar) return { show() {}, hide() {}, position() {} };

  let activeTab = MATH_TABS[0].id;

  function render() {
    const tab = MATH_TABS.find((t) => t.id === activeTab) || MATH_TABS[0];
    const tabsHtml =
      MATH_TABS.map(
        (t) =>
          `<button type="button" class="teb-tab${t.id === activeTab ? ' on' : ''}" data-mtab="${t.id}">${t.label}</button>`
      ).join('') +
      `<span style="flex:1"></span><button type="button" class="teb-tab" data-mdone="1" title="Hoàn tất nhập chữ (Esc)">Xong ✓</button>`;

    const itemsHtml = tab.items
      .map(
        (it, idx) =>
          `<button type="button" class="sym${it.wide ? ' wide' : ''}" data-midx="${idx}" title="${it.title || ''}">${it.label || it.v}</button>`
      )
      .join('');

    bar.innerHTML = `<div class="teb-tabs">${tabsHtml}</div><div class="teb-grid">${itemsHtml}</div>`;
  }

  // Keep textarea focused when interacting with the math symbol bar
  const keepFocus = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };
  bar.addEventListener('pointerdown', keepFocus);
  bar.addEventListener('mousedown', keepFocus);

  bar.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const btn = e.target.closest('button');
    if (!btn) return;
    if (btn.dataset.mdone) {
      const ta = getTextarea();
      if (ta) ta.blur();
      return;
    }
    if (btn.dataset.mtab) {
      activeTab = btn.dataset.mtab;
      render();
      position();
      return;
    }
    if (btn.dataset.midx !== undefined) {
      const tab = MATH_TABS.find((t) => t.id === activeTab) || MATH_TABS[0];
      const item = tab.items[+btn.dataset.midx];
      if (item) applyMathInsert(getTextarea(), item);
    }
  });

  function position() {
    const ta = getTextarea();
    if (!ta || bar.style.display === 'none') return;
    const wr = wEl.getBoundingClientRect();
    const tr = ta.getBoundingClientRect();
    const bw = Math.min(390, Math.max(220, wr.width - 16));
    const bh = bar.offsetHeight || 135;
    let left = tr.left - wr.left;
    left = Math.max(8, Math.min(wr.width - bw - 8, left));
    let top = tr.bottom - wr.top + 8;
    if (top + bh > wr.height - 8) {
      const above = tr.top - wr.top - bh - 8;
      top = above >= 8 ? above : Math.max(8, wr.height - bh - 8);
    }
    bar.style.left = left + 'px';
    bar.style.top = top + 'px';
  }

  function show() {
    render();
    bar.style.display = 'block';
    position();
  }

  function hide() {
    bar.style.display = 'none';
  }

  return { show, hide, position };
}
