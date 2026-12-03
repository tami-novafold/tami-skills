// 문서용 SVG 다이어그램 도구. 사용법은 SKILL.md의 '그림' 절을 본다.
// const K = require('./diagram-kit'); K.svg(W, H, K.box(...) + K.path(...), '제목')

const C = {
  ink: '#1F2937', mute: '#6B7280', line: '#9CA3AF', border: '#D1D5DB', surface: '#F8FAFB', white: '#FFFFFF',
  brand: '#0B5D63', brandTint: '#E3F1F1', brandLine: '#8CC3C6',
  red: '#B42318', redTint: '#FDECEA', redLine: '#F2B8B5',
  green: '#1E7A3E', greenTint: '#E6F4EA', greenLine: '#A7D7B5',
  amber: '#8A5300', amberTint: '#FFF4DB', amberLine: '#F0C875',
  blue: '#1D4ED8', blueTint: '#E8EEFD', blueLine: '#AFC3F7',
};
const FONT = "Pretendard, 'Apple SD Gothic Neo', 'Malgun Gothic', 'Noto Sans KR', sans-serif";
const MONO = "'JetBrains Mono', 'SF Mono', Menlo, Consolas, monospace";
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function tw(str, size) {
  let w = 0;
  for (const ch of str) {
    if (/[ㄱ-힝]/.test(ch)) w += 0.95;
    else if (/[A-Z0-9]/.test(ch)) w += 0.62;
    else if (ch === ' ') w += 0.3;
    else w += 0.52;
  }
  return w * size;
}

function svg(w, h, body, title) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}" font-family="${FONT}">
<title>${esc(title)}</title>
<defs>
  <marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${C.line}"/></marker>
  <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${C.brand}"/></marker>
  <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${C.red}"/></marker>
  <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${C.green}"/></marker>
</defs>
<rect width="${w}" height="${h}" rx="12" fill="${C.white}"/>
${body}
</svg>`;
}

function text(x, y, s, o = {}) {
  const size = o.size || 14, weight = o.weight || 400, color = o.color || C.ink, anchor = o.anchor || 'start';
  const fam = o.mono ? ` font-family="${MONO}"` : '';
  return `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}"${fam}>${esc(s)}</text>`;
}

// Box with centered title and optional sub line(s).
function box(x, y, w, h, title, sub, o = {}) {
  const fill = o.fill || C.surface, stroke = o.stroke || C.border, tc = o.tc || C.ink, sc = o.sc || C.mute;
  const r = o.r ?? 10, dash = o.dash ? ` stroke-dasharray="5 4"` : '';
  const subs = sub ? (Array.isArray(sub) ? sub : [sub]) : [];
  const ts = o.ts || 15, ss = o.ss || 12.5;
  const lineH = ss + 5;
  const total = ts + subs.length * lineH;
  let cy = y + h / 2 - total / 2 + ts * 0.82;
  const cx = o.align === 'left' ? x + 16 : x + w / 2;
  const anchor = o.align === 'left' ? 'start' : 'middle';
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${o.sw || 1.2}"${dash}/>`;
  s += text(cx, cy, title, { size: ts, weight: 600, color: tc, anchor });
  subs.forEach((l, i) => { s += text(cx, cy + (i + 1) * lineH, l, { size: ss, color: sc, anchor }); });
  return s;
}

function path(pts, o = {}) {
  const color = o.color || C.line, mk = o.marker === false ? '' : ` marker-end="url(#${o.mk || 'ar'})"`;
  const start = o.both ? ` marker-start="url(#${o.mk || 'ar'})"` : '';
  const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ');
  const dash = o.dash ? ` stroke-dasharray="6 5"` : '';
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${o.w || 1.6}"${dash}${mk}${start} stroke-linejoin="round"/>`;
}

function label(x, y, s, o = {}) {
  const size = o.size || 12, w = tw(s, size) + 14, h = size + 10;
  const ax = o.anchor === 'start' ? x : o.anchor === 'end' ? x - w : x - w / 2;
  return `<rect x="${ax}" y="${y - h / 2}" width="${w}" height="${h}" rx="${h / 2}" fill="${o.fill || C.white}" stroke="${o.stroke || C.border}"/>` +
    text(ax + w / 2, y + size * 0.36, s, { size, color: o.color || C.mute, anchor: 'middle', weight: o.weight || 500 });
}

function diamond(cx, cy, hw, hh, s, o = {}) {
  return `<path d="M${cx} ${cy - hh} L${cx + hw} ${cy} L${cx} ${cy + hh} L${cx - hw} ${cy} Z" fill="${o.fill || C.white}" stroke="${o.stroke || C.brand}" stroke-width="1.4"/>` +
    text(cx, cy + 5, s, { size: 13.5, weight: 600, anchor: 'middle', color: o.color || C.brand });
}

module.exports = { C, FONT, MONO, esc, tw, svg, text, box, path, label, diamond };
