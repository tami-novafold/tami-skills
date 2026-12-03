// Generates the Teum document diagrams as hand-laid-out SVG files.
const fs = require('fs');
const OUT = process.argv[2];
fs.mkdirSync(OUT, { recursive: true });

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

const files = {};

// 1. Experience before / after
{
  const W = 960, H = 300;
  let b = '';
  const lanes = [
    { y: 44, name: '지금', items: [['일정이 생긴다', '회의 중, 이동 중'], ['메모에 적어 둔다', '메모 앱, 나와의 채팅'], ['옮기려다 잊는다', '캘린더에는 없다'], ['당일에 겹친 걸 안다', '한쪽 약속을 취소한다']], tone: 'bad' },
    { y: 176, name: '틈을 쓰면', items: [['일정이 생긴다', '회의 중, 이동 중'], ['한 줄로 적는다', '5초 안에 저장'], ['겹치면 바로 알려 준다', '저장하기 전에'], ['바로 시간을 바꾼다', '상대에게 바로 답한다']], tone: 'good' },
  ];
  for (const ln of lanes) {
    b += text(24, ln.y + 42, ln.name, { size: 15, weight: 700, color: ln.tone === 'good' ? C.brand : C.mute });
    ln.items.forEach((it, i) => {
      const x = 130 + i * 208, w = 186;
      let o = {};
      if (ln.tone === 'bad' && i === 3) o = { fill: C.redTint, stroke: C.redLine, tc: C.red };
      if (ln.tone === 'good' && i > 0) o = { fill: C.brandTint, stroke: C.brandLine, tc: C.brand };
      b += box(x, ln.y, w, 72, it[0], it[1], o);
      if (i < 3) b += path([[x + w + 2, ln.y + 36], [x + w + 20, ln.y + 36]], ln.tone === 'good' ? { color: C.brand, mk: 'arB' } : {});
    });
  }
  b += `<line x1="24" y1="148" x2="936" y2="148" stroke="${C.border}" stroke-dasharray="4 4"/>`;
  b += text(936, 284, '같은 상황에서 기록 시점이 "나중"에서 "그 자리"로 바뀐다', { size: 12.5, color: C.mute, anchor: 'end' });
  files['experience.svg'] = svg(W, H, b, '지금과 틈을 쓸 때의 일정 기록 과정 비교');
}

// 2. Roadmap
{
  const W = 960, rowH = 48, top = 64;
  const rows = [
    ['준비', '시안 테스트, 개발 명세 확정', '2026-12-03', '2026-12-06'],
    ['1차 개발', '일정 기록·수정, 겹침 경고', '2026-12-07', '2026-12-20'],
    ['2차 개발', '한 줄 입력, 주간·일간 보기', '2026-12-21', '2027-01-03'],
    ['3차 개발', '반복, 알림, 내보내기', '2027-01-04', '2027-01-17'],
    ['베타', '50명, 2주', '2027-01-18', '2027-01-31'],
  ];
  const H = top + rows.length * rowH + 80;
  const d0 = Date.parse('2026-12-03'), d1 = Date.parse('2027-02-03');
  const X0 = 330, X1 = 930;
  const xd = s => X0 + (Date.parse(s) - d0) / (d1 - d0) * (X1 - X0);
  const md = s => { const d = new Date(s); return `${d.getUTCMonth() + 1}/${d.getUTCDate()}`; };
  let b = '';
  for (const t of ['2026-12-07', '2026-12-21', '2027-01-04', '2027-01-18', '2027-02-01']) {
    const x = xd(t);
    b += `<line x1="${x}" y1="${top - 14}" x2="${x}" y2="${top + rows.length * rowH + 4}" stroke="#EEF0F2"/>`;
    b += text(x, top - 22, md(t), { size: 12, color: C.mute, anchor: 'middle' });
  }
  rows.forEach((r, i) => {
    const y = top + i * rowH;
    if (i % 2 === 0) b += `<rect x="16" y="${y}" width="${W - 32}" height="${rowH}" rx="6" fill="#FAFBFC"/>`;
    b += text(28, y + 21, r[0], { size: 14.5, weight: 700 });
    b += text(28, y + 39, r[1], { size: 12.5, color: C.mute });
    const x = xd(r[2]), x2 = xd(r[3]) + (X1 - X0) / ((d1 - d0) / 864e5);
    const isDev = r[0].includes('개발');
    const fill = isDev ? C.brand : r[0] === '베타' ? C.amberTint : C.brandTint;
    const stroke = isDev ? C.brand : r[0] === '베타' ? C.amberLine : C.brandLine;
    const tc = isDev ? C.white : r[0] === '베타' ? C.amber : C.brand;
    b += `<rect x="${x}" y="${y + 11}" width="${x2 - x}" height="26" rx="6" fill="${fill}" stroke="${stroke}"/>`;
    const lbl = `${md(r[2])} – ${md(r[3])}`;
    if (x2 - x > tw(lbl, 12) + 12) b += text((x + x2) / 2, y + 29, lbl, { size: 12, color: tc, anchor: 'middle', weight: 600 });
    else b += text(x2 + 8, y + 29, lbl, { size: 12, color: C.mute });
  });
  const ly = top + rows.length * rowH + 30, lx = xd('2027-02-01');
  b += `<path d="M${lx} ${ly - 11} L${lx + 11} ${ly} L${lx} ${ly + 11} L${lx - 11} ${ly} Z" fill="${C.red}"/>`;
  b += text(lx - 20, ly + 5, '정식 출시 2/1', { size: 14, weight: 700, color: C.red, anchor: 'end' });
  b += text(28, ly + 5, '출시', { size: 14.5, weight: 700 });
  files['roadmap.svg'] = svg(W, H, b, '틈 첫 버전 일정');
}

// 3. IA
{
  const W = 960, H = 460;
  let b = '';
  b += box(24, 20, 912, 52, '한 줄 입력창', '모든 화면 위쪽에 고정 · 단축키 ⌘K', { fill: C.brandTint, stroke: C.brandLine, tc: C.brand, dash: true, ts: 14.5 });
  b += box(40, 130, 170, 76, '로그인', '/login');
  b += box(320, 120, 240, 96, '주간 보기', ['첫 화면 · /', '이번 주 월요일~일요일'], { fill: C.brand, stroke: C.brand, tc: C.white, sc: '#CFE6E7', ts: 16.5 });
  b += box(670, 130, 200, 76, '일간 보기', '/day/날짜');
  b += box(120, 310, 200, 76, '설정', ['시간대, 알림 권한', '캘린더 파일 내보내기']);
  b += `<rect x="460" y="290" width="300" height="140" rx="10" fill="${C.surface}" stroke="${C.border}" stroke-width="1.2"/>`;
  b += text(610, 318, '일정 상세 시트', { size: 15, weight: 600, anchor: 'middle' });
  b += text(610, 337, '새 일정 · 수정 · 삭제 · 반복 · 알림', { size: 12.5, color: C.mute, anchor: 'middle' });
  b += box(480, 356, 260, 56, '겹침 경고', '겹치는 일정 목록 · 그래도 저장', { fill: C.amberTint, stroke: C.amberLine, tc: C.amber, ts: 14 });
  b += path([[210, 168], [318, 168]]);
  b += path([[562, 168], [668, 168]], { both: true });
  b += path([[370, 216], [370, 258], [220, 258], [220, 308]]);
  b += path([[520, 216], [520, 288]]);
  b += path([[730, 206], [730, 288]]);
  b += path([[900, 72], [900, 360], [762, 360]], { color: C.brand, mk: 'arB', dash: true });
  b += label(520, 252, '일정 누름 · 빈칸 누름');
  b += label(730, 252, '일정 누름');
  b += label(900, 220, '어디서나', { color: C.brand, stroke: C.brandLine });
  b += text(24, 448, '실선: 화면 이동   점선: 어느 화면에서든 호출', { size: 12, color: C.mute });
  files['ia.svg'] = svg(W, H, b, '틈 화면 구조');
}

// 4. Quick add flow
{
  const W = 960, H = 380;
  let b = '';
  const cy = 92;
  b += box(24, cy - 32, 130, 64, '한 줄 입력', '"내일 3시 미팅"');
  b += path([[156, cy], [188, cy]]);
  b += diamond(245, cy, 56, 40, '해석됐나?');
  b += path([[301, cy], [328, cy]]);
  b += label(314, cy - 22, '예', { color: C.green, stroke: C.greenLine });
  b += box(330, cy - 32, 140, 64, '내용 확인', '미리보기 칩');
  b += path([[472, cy], [494, cy]]);
  b += diamond(556, cy, 62, 40, '겹치나?');
  b += path([[618, cy], [656, cy]]);
  b += label(637, cy - 22, '아니오', { color: C.green, stroke: C.greenLine });
  b += box(658, cy - 32, 110, 64, '저장', '', { fill: C.brand, stroke: C.brand, tc: C.white });
  b += path([[770, cy], [796, cy]]);
  b += box(798, cy - 32, 138, 64, '완료', ['"저장됨" 표시', '보기 화면 갱신']);
  // no parse
  b += path([[245, cy + 40], [245, 208]]);
  b += label(245, 168, '아니오', { color: C.red, stroke: C.redLine });
  b += box(165, 210, 160, 64, '입력 화면 열기', '적은 문장을 제목에', {});
  b += path([[325, 242], [370, 242], [370, cy + 34]]);
  // conflict
  b += path([[556, cy + 40], [556, 206]]);
  b += label(556, 168, '예', { color: C.amber, stroke: C.amberLine });
  b += box(486, 208, 140, 64, '겹침 경고', '겹친 일정 보여 줌', { fill: C.amberTint, stroke: C.amberLine, tc: C.amber });
  b += path([[486, 240], [430, 240], [430, cy + 34]]);
  b += label(430, 170, '시간 바꾸기', {});
  b += path([[626, 240], [713, 240], [713, cy + 34]]);
  b += label(713, 170, '그래도 저장', {});
  b += path([[556, 272], [556, 318]]);
  b += box(476, 320, 160, 46, '취소', '입력 내용은 남겨 둔다', { ts: 14, ss: 12 });
  files['quick-add-flow.svg'] = svg(W, H, b, '한 줄 입력에서 저장까지의 흐름');
}

// 5. Overlap rule
{
  const W = 960, H = 380;
  const X0 = 210, X1 = 770, h0 = 13, h1 = 17;
  const xh = h => X0 + (h - h0) / (h1 - h0) * (X1 - X0);
  let b = '';
  for (let h = h0; h <= h1; h += 0.5) {
    const x = xh(h), major = Number.isInteger(h);
    b += `<line x1="${x}" y1="40" x2="${x}" y2="${H - 30}" stroke="${major ? '#E5E7EB' : '#F3F4F6'}"/>`;
    if (major) b += text(x, 30, `${h}:00`, { size: 12, color: C.mute, anchor: 'middle' });
  }
  b += `<rect x="${xh(14)}" y="40" width="${xh(15) - xh(14)}" height="${H - 70}" fill="${C.brandTint}" opacity="0.45"/>`;
  b += text(800, 30, '판정', { size: 12, color: C.mute, weight: 600 });
  const rows = [
    ['기존 일정', '디자인 리뷰', 14, 15, 'base'],
    ['일부 겹침', '고객 통화 14:30–15:30', 14.5, 15.5, 'hit', '겹침 · 경고'],
    ['끝과 시작이 맞닿음', '고객 통화 15:00–16:00', 15, 16, 'ok', '겹치지 않음'],
    ['완전히 감쌈', '워크숍 준비 13:30–16:00', 13.5, 16, 'hit', '겹침 · 경고'],
    ['종일 일정', '휴가', 13, 17, 'skip', '검사하지 않음'],
  ];
  rows.forEach((r, i) => {
    const y = 56 + i * 60;
    b += text(24, y + 23, r[0], { size: 14, weight: 600 });
    const t = { base: [C.ink, C.ink, C.white], hit: [C.redTint, C.redLine, C.red], ok: [C.greenTint, C.greenLine, C.green], skip: ['#F3F4F6', C.border, C.mute] }[r[4]];
    const x = xh(r[2]), x2 = xh(r[3]);
    b += `<rect x="${x}" y="${y + 4}" width="${x2 - x}" height="30" rx="6" fill="${t[0]}" stroke="${t[1]}"${r[4] === 'skip' ? ' stroke-dasharray="5 4"' : ''}/>`;
    b += text(x + 10, y + 24, r[1], { size: 12.5, weight: 600, color: t[2] });
    if (r[5]) b += label(800, y + 19, r[5], { anchor: 'start', color: t[2] === C.white ? C.ink : t[2], stroke: t[1], fill: t[0], size: 12.5, weight: 600 });
  });
  b += text(24, H - 12, '일정은 시작 시각을 포함하고 끝 시각은 포함하지 않는 구간으로 본다. 그래서 15:00에 끝나는 일정과 15:00에 시작하는 일정은 겹치지 않는다.', { size: 12, color: C.mute });
  files['overlap-rule.svg'] = svg(W, H, b, '겹침 판정 규칙 예시');
}

// 6. Architecture
{
  const W = 960, H = 520;
  let b = '';
  const band = (y, h, name, right) => `<rect x="16" y="${y}" width="${W - 32}" height="${h}" rx="12" fill="#FAFBFC" stroke="#EEF0F2"/>` + text(right ? W - 32 : 44, y + 24, name, { size: 13, weight: 700, color: C.mute, anchor: right ? 'end' : 'start' });
  b += band(16, 112, '사용자 브라우저', true);
  b += band(144, 214, '서버 · Vercel');
  b += band(374, 130, '데이터 · 외부 서비스');
  b += box(40, 40, 250, 72, '서비스 워커', ['알림 수신', '연결이 끊겼을 때 임시 저장']);
  b += box(330, 40, 300, 72, '웹 화면', 'Next.js · React · 일정 데이터 캐시');
  b += box(300, 180, 190, 76, 'API', ['요청 검증', '로그인 확인']);
  b += box(520, 180, 190, 76, '유스케이스', ['일정 저장', '겹침 검사, 한 줄 해석']);
  b += box(740, 180, 186, 76, '도메인 로직', ['겹침 판정', '반복 계산'], { fill: C.brandTint, stroke: C.brand, tc: C.brand, sw: 1.6 });
  b += box(40, 278, 190, 62, '알림 워커', 'Vercel Cron · 1분마다', { ts: 14 });
  b += box(520, 278, 190, 62, '저장소', 'Drizzle ORM', { ts: 14 });
  b += box(40, 410, 190, 72, '웹 푸시', '브라우저 알림 발송');
  b += box(520, 410, 190, 72, 'PostgreSQL', ['Supabase', '로그인 · 사용자별 접근 제한']);
  b += box(740, 410, 186, 72, 'LLM API', '어려운 문장만 해석');
  b += path([[400, 112], [400, 178]]);
  b += label(400, 145, 'HTTPS');
  b += path([[492, 218], [518, 218]]);
  b += path([[712, 218], [738, 218]]);
  b += path([[615, 256], [615, 276]]);
  b += path([[615, 340], [615, 408]]);
  b += path([[690, 256], [690, 266], [833, 266], [833, 408]]);
  b += path([[200, 340], [200, 408]]);
  b += path([[230, 320], [300, 320], [300, 446], [518, 446]]);
  b += path([[40, 446], [28, 446], [28, 76], [38, 76]], { color: C.brand, mk: 'arB' });
  b += label(28, 250, '알림', { color: C.brand, stroke: C.brandLine });
  files['architecture.svg'] = svg(W, H, b, '틈 시스템 구성');
}

// 7. Data model
{
  const W = 960, H = 470;
  let b = '';
  const table = (x, y, w, ko, en, rows, o = {}) => {
    const h = 44 + rows.length * 24 + 10;
    let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${C.white}" stroke="${o.stroke || C.border}" stroke-width="${o.sw || 1.2}"/>`;
    s += `<path d="M${x} ${y + 10} a10 10 0 0 1 10 -10 h${w - 20} a10 10 0 0 1 10 10 v28 h-${w} z" fill="${o.head || C.surface}"/>`;
    s += text(x + 14, y + 25, ko, { size: 14.5, weight: 700, color: o.tc || C.ink });
    s += text(x + w - 14, y + 25, en, { size: 12, color: C.mute, anchor: 'end', mono: true });
    rows.forEach((r, i) => {
      const ry = y + 60 + i * 24;
      s += text(x + 14, ry, r[0], { size: 12.5, mono: true, color: r[2] ? C.brand : C.ink, weight: r[2] ? 600 : 400 });
      s += text(x + w - 14, ry, r[1], { size: 12, color: C.mute, anchor: 'end' });
    });
    return { s, h };
  };
  const u = table(24, 30, 250, '사용자', 'users', [['id', '키', 1], ['email', '이메일'], ['timezone', '시간대'], ['default_reminder_min', '기본 알림']]);
  const e = table(350, 30, 280, '일정', 'events', [['id', '키', 1], ['user_id', '사용자', 1], ['title', '제목 1~100자'], ['start_at, end_at', 'UTC 시각'], ['is_all_day', '종일 여부'], ['period', '겹침 검사용 구간'], ['reminder_min', '알림 시점'], ['version', '동시 수정 확인'], ['deleted_at', '삭제 시각']], { stroke: C.brand, sw: 1.6, head: C.brandTint, tc: C.brand });
  const r = table(700, 30, 236, '반복 규칙', 'recurrence_rules', [['event_id', '일정', 1], ['freq', '매일 / 매주'], ['by_weekday', '요일'], ['until_date, count', '끝나는 조건']]);
  const m = table(700, 230, 236, '알림 예약', 'reminders', [['event_id', '일정', 1], ['occurrence_start', '회차 시작'], ['fire_at', '보낼 시각'], ['status', '대기/완료/실패/취소']]);
  const p = table(24, 230, 250, '알림 구독', 'push_subscriptions', [['user_id', '사용자', 1], ['endpoint', '브라우저 주소'], ['keys', '암호화 키']]);
  b += u.s + e.s + r.s + m.s + p.s;
  const rel = (pts, a, z) => path(pts, { marker: false, color: C.line }) + label(...a, { size: 11.5 }) + label(...z, { size: 11.5 });
  b += rel([[274, 110], [350, 110]], [292, 110, '1'], [332, 110, 'N']);
  b += rel([[630, 110], [700, 110]], [648, 110, '1'], [682, 110, '0..1']);
  b += rel([[630, 300], [700, 300]], [648, 300, '1'], [682, 300, 'N']);
  b += rel([[149, 154], [149, 230]], [149, 172, '1'], [149, 212, 'N']);
  b += text(24, H - 20, '굵은 글씨는 다른 표와 연결되는 열이다. 반복 일정의 각 회차는 저장하지 않고 조회할 때 계산한다.', { size: 12, color: C.mute });
  files['data-model.svg'] = svg(W, H, b, '틈 데이터 모델');
}

// 8. Save sequence
{
  const lanes = ['사용자', '한 줄 입력창', '해석 API', '겹침 검사 API', '일정 API', '데이터베이스'];
  const W = 960, X0 = 90, gap = (W - 180) / (lanes.length - 1);
  const lx = i => X0 + i * gap;
  const msgs = [
    [0, 1, '한 줄 입력'],
    [1, 2, '문장, 시각, 시간대'],
    [2, 1, '고객 통화 14:30–15:30', true],
    [1, 3, '시작, 종료'],
    [3, 5, '겹치는 구간 조회'],
    [5, 3, '디자인 리뷰 14:00–15:00', true],
    [3, 1, '겹침 있음', true],
    [1, 0, '겹침 경고 표시', true],
    [0, 1, '그래도 저장'],
    [1, 4, '일정 저장 요청'],
    [4, 5, '일정, 알림 예약 저장'],
    [4, 1, '저장 완료', true],
    [1, 0, '"저장됨" 표시', true],
  ];
  const top = 78, step = 40, H = top + msgs.length * step + 40;
  let b = '';
  lanes.forEach((n, i) => {
    const x = lx(i), w = Math.max(110, tw(n, 13.5) + 28);
    b += `<line x1="${x}" y1="${top - 12}" x2="${x}" y2="${H - 24}" stroke="${C.border}" stroke-dasharray="4 4"/>`;
    b += box(x - w / 2, 18, w, 40, n, '', { ts: 13.5, fill: i === 0 ? C.brand : C.surface, stroke: i === 0 ? C.brand : C.border, tc: i === 0 ? C.white : C.ink });
  });
  msgs.forEach((m, k) => {
    const y = top + 18 + k * step, a = lx(m[0]), z = lx(m[1]);
    const dir = z > a ? 1 : -1;
    const warn = m[2].includes('겹침 있음') || m[2].includes('경고');
    b += path([[a, y], [z - dir * 3, y]], { dash: m[3], color: warn ? C.amber : m[3] ? C.line : C.ink, mk: 'ar', w: 1.4 });
    const mx = (a + z) / 2;
    b += text(mx, y - 7, m[2], { size: 12.5, anchor: 'middle', color: warn ? C.amber : C.ink, weight: warn ? 600 : 400 });
    b += text(24, y + 4, String(k + 1), { size: 11.5, color: C.mute, weight: 600 });
  });
  b += text(W - 24, H - 10, '실선: 요청   점선: 응답', { size: 12, color: C.mute, anchor: 'end' });
  files['save-sequence.svg'] = svg(W, H, b, '한 줄 입력으로 겹치는 일정을 저장하는 과정');
}

// 9. Reminder states
{
  const W = 640, H = 250;
  let b = '';
  b += box(60, 90, 170, 70, '대기', '보낼 시각을 기다림', { fill: C.brandTint, stroke: C.brandLine, tc: C.brand });
  b += box(420, 20, 180, 62, '발송 완료', '', { fill: C.greenTint, stroke: C.greenLine, tc: C.green });
  b += box(420, 110, 180, 62, '실패', '3번 시도 후', { fill: C.redTint, stroke: C.redLine, tc: C.red });
  b += box(420, 190, 180, 48, '취소', '', { fill: '#F3F4F6', stroke: C.border, tc: C.mute });
  b += path([[230, 110], [330, 110], [330, 51], [418, 51]], { color: C.green, mk: 'arG' });
  b += label(330, 80, '발송 성공');
  b += path([[230, 130], [418, 141]], { color: C.red, mk: 'arR' });
  b += label(330, 136, '세 번째 실패');
  b += path([[230, 148], [330, 148], [330, 214], [418, 214]]);
  b += label(330, 190, '일정 삭제 · 시간 변경');
  b += `<path d="M110 90 C 90 40, 180 40, 160 88" fill="none" stroke="${C.line}" stroke-width="1.6" marker-end="url(#ar)"/>`;
  b += label(135, 34, '실패 · 1분 뒤 다시');
  b += path([[20, 125], [58, 125]]);
  b += text(20, 112, '생성', { size: 12, color: C.mute });
  files['reminder-states.svg'] = svg(W, H, b, '알림 예약의 상태 변화');
}

// 10. TDD double loop
{
  const W = 960, H = 360;
  let b = '';
  b += `<rect x="20" y="20" width="920" height="320" rx="16" fill="#FAFBFC" stroke="${C.border}"/>`;
  b += text(44, 52, '바깥 루프 · 인수 테스트', { size: 15, weight: 700 });
  b += text(44, 74, 'PRD의 확인 기준을 사용자가 화면에서 하는 행동으로 옮긴 테스트. 기능이 완성될 때까지 실패 상태로 둔다.', { size: 12.5, color: C.mute });
  b += box(44, 140, 170, 92, '① 인수 테스트 작성', ['실패하는 것을 확인', '(화면 시나리오)'], { fill: C.redTint, stroke: C.redLine, tc: C.red });
  b += box(746, 140, 170, 92, '③ 인수 테스트 통과', ['기능 완료', '체크리스트 확인'], { fill: C.greenTint, stroke: C.greenLine, tc: C.green });
  b += `<rect x="250" y="104" width="460" height="222" rx="14" fill="${C.white}" stroke="${C.brand}" stroke-dasharray="6 5" stroke-width="1.4"/>`;
  b += text(270, 130, '② 안쪽 루프 · 단위 테스트 (테스트 하나마다 한 바퀴)', { size: 13.5, weight: 700, color: C.brand });
  const nodes = [[340, 236, 'Red', '실패하는 테스트', C.red], [480, 186, 'Green', '통과하는 최소 코드', C.green], [620, 236, 'Refactor', '구조 정리', C.blue]];
  b += `<path d="M372 214 Q 405 186 440 186" fill="none" stroke="${C.line}" stroke-width="1.6" marker-end="url(#ar)"/>`;
  b += `<path d="M520 186 Q 556 186 590 214" fill="none" stroke="${C.line}" stroke-width="1.6" marker-end="url(#ar)"/>`;
  b += `<path d="M586 262 Q 480 300 376 264" fill="none" stroke="${C.line}" stroke-width="1.6" marker-end="url(#ar)"/>`;
  for (const [x, y, n, d, c] of nodes) {
    b += `<circle cx="${x}" cy="${y}" r="38" fill="${c}"/>`;
    b += text(x, y + 5, n, { size: 14, weight: 700, color: C.white, anchor: 'middle' });
    b += text(x, y + 56, d, { size: 12, color: C.mute, anchor: 'middle' });
  }
  b += path([[214, 186], [248, 186]]);
  b += path([[712, 186], [744, 186]]);
  files['tdd-loop.svg'] = svg(W, H, b, '인수 테스트와 단위 테스트의 이중 루프');
}

// 11. Tech stack
{
  const W = 960;
  const layers = [
    ['화면', '사용자가 보는 웹 앱', [['Next.js 15', 'App Router'], ['React 19', ''], ['Tailwind CSS 4', '스타일'], ['Radix UI', '접근성 컴포넌트'], ['TanStack Query', '데이터 캐시']], C.blueTint, C.blueLine, C.blue],
    ['서버', 'API와 업무 규칙', [['Route Handlers', 'Next.js API'], ['Zod', '입력 검증'], ['Temporal', '날짜 계산'], ['Drizzle ORM', 'DB 접근'], ['Vercel Cron', '알림 워커']], C.brandTint, C.brandLine, C.brand],
    ['데이터', '저장과 로그인', [['PostgreSQL 16', 'Supabase'], ['Supabase Auth', '소셜 로그인'], ['행 단위 보안', '본인 데이터만']], C.greenTint, C.greenLine, C.green],
    ['외부 서비스', '직접 만들지 않는 기능', [['LLM API', '어려운 문장 해석'], ['Web Push', '브라우저 알림'], ['분석 도구', '미정']], C.amberTint, C.amberLine, C.amber],
    ['개발·테스트', '품질 확인 도구', [['Vitest', '단위·통합'], ['Playwright', '화면 시나리오'], ['Testcontainers', '실제 DB'], ['Stryker', '테스트 검증력'], ['k6', '성능']], '#F3F4F6', C.border, C.ink],
  ];
  const rowH = 86, H = 24 + layers.length * (rowH + 12) + 12;
  let b = '';
  layers.forEach((L, i) => {
    const y = 24 + i * (rowH + 12);
    b += `<rect x="20" y="${y}" width="${W - 40}" height="${rowH}" rx="12" fill="${L[3]}" stroke="${L[4]}"/>`;
    b += text(40, y + 38, L[0], { size: 16, weight: 700, color: L[5] });
    b += text(40, y + 60, L[1], { size: 12.5, color: C.mute });
    const n = L[2].length, x0 = 220, avail = W - 40 - x0, cw = (avail - (n - 1) * 10) / n;
    L[2].forEach((t, j) => {
      b += box(x0 + j * (cw + 10), y + 14, cw, rowH - 28, t[0], t[1] || '', { fill: C.white, stroke: L[4], ts: 13.5, ss: 12 });
    });
  });
  files['tech-stack.svg'] = svg(W, H, b, '틈 기술 스택');
}

for (const [n, s] of Object.entries(files)) fs.writeFileSync(`${OUT}/${n}`, s);
console.log(Object.keys(files).join('\n'));
