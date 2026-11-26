/**
 * markdownParser — محلل ماركداون خفيف ونقي (بلا اعتماد على React Native)،
 * قابل للاختبار بالكامل. يدعم: العناوين، الفقرات، القوائم النقطية والمرقمة،
 * الاقتباس، الجداول، الكود، الفاصل ---، والتنسيق المضمَّن (غامق/مائل/كود).
 */
export type InlineToken = { t: 'text' | 'bold' | 'italic' | 'code'; v: string };

export type MdBlock =
  | { type: 'heading'; level: number; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'bullets'; items: string[] }
  | { type: 'numbered'; items: { n: string; text: string }[] }
  | { type: 'quote'; text: string }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'code'; text: string }
  | { type: 'hr' };

const INLINE_RE = /\*\*([^*]+?)\*\*|__([^_]+?)__|`([^`]+?)`|\*([^*\s][^*]*?)\*/g;

/** يحوّل نصاً فيه **غامق** و*مائل* و`كود` إلى أجزاء. العلامات غير المتوازنة تُحذف لا تُعرض. */
export function parseInline(input: string): InlineToken[] {
  const out: InlineToken[] = [];
  if (!input) return out;
  let last = 0;
  let m: RegExpExecArray | null;
  const re = new RegExp(INLINE_RE.source, 'g');
  const pushText = (s: string) => {
    const clean = s.replace(/\*\*/g, '').replace(/__/g, '');
    if (clean) out.push({ t: 'text', v: clean });
  };
  while ((m = re.exec(input)) !== null) {
    if (m.index > last) pushText(input.slice(last, m.index));
    if (m[1] !== undefined) out.push({ t: 'bold', v: m[1] });
    else if (m[2] !== undefined) out.push({ t: 'bold', v: m[2] });
    else if (m[3] !== undefined) out.push({ t: 'code', v: m[3] });
    else if (m[4] !== undefined) out.push({ t: 'italic', v: m[4] });
    last = m.index + m[0].length;
  }
  if (last < input.length) pushText(input.slice(last));
  return out;
}

const HR_RE = /^\s*([-*_])(\s*\1){2,}\s*$/;
const HEADING_RE = /^(#{1,6})\s+(.*?)\s*#*\s*$/;
const BULLET_RE = /^\s*[-*+•]\s+(.*)$/;
const NUMBERED_RE = /^\s*(\d+)[.)]\s+(.*)$/;
const QUOTE_RE = /^\s*>\s?(.*)$/;
const TABLE_SEP_RE = /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?$/;

function splitRow(line: string): string[] {
  let t = line.trim();
  if (t.startsWith('|')) t = t.slice(1);
  if (t.endsWith('|')) t = t.slice(0, -1);
  return t.split('|').map((c) => c.trim());
}

export function parseMarkdown(md: string): MdBlock[] {
  const lines = (md ?? '').replace(/\r\n?/g, '\n').split('\n');
  const blocks: MdBlock[] = [];
  let i = 0;

  const flushParagraph = (buf: string[]) => {
    const text = buf.join('\n').trim();
    if (text) blocks.push({ type: 'paragraph', text });
    buf.length = 0;
  };
  const para: string[] = [];

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) { flushParagraph(para); i++; continue; }

    if (trimmed.startsWith('```')) {
      flushParagraph(para);
      const code: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) { code.push(lines[i]); i++; }
      i++; // إغلاق الكتلة
      blocks.push({ type: 'code', text: code.join('\n') });
      continue;
    }

    if (HR_RE.test(line)) { flushParagraph(para); blocks.push({ type: 'hr' }); i++; continue; }

    const h = HEADING_RE.exec(trimmed);
    if (h) { flushParagraph(para); blocks.push({ type: 'heading', level: h[1].length, text: h[2] }); i++; continue; }

    if (trimmed.startsWith('|')) {
      flushParagraph(para);
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        if (!TABLE_SEP_RE.test(lines[i].trim())) rows.push(splitRow(lines[i]));
        i++;
      }
      if (rows.length) blocks.push({ type: 'table', headers: rows[0], rows: rows.slice(1) });
      continue;
    }

    if (QUOTE_RE.test(line)) {
      flushParagraph(para);
      const q: string[] = [];
      while (i < lines.length && QUOTE_RE.test(lines[i])) { q.push((QUOTE_RE.exec(lines[i]) as RegExpExecArray)[1]); i++; }
      blocks.push({ type: 'quote', text: q.join('\n').trim() });
      continue;
    }

    if (BULLET_RE.test(line)) {
      flushParagraph(para);
      const items: string[] = [];
      while (i < lines.length && BULLET_RE.test(lines[i]) && !HR_RE.test(lines[i])) {
        items.push((BULLET_RE.exec(lines[i]) as RegExpExecArray)[1].trim());
        i++;
      }
      blocks.push({ type: 'bullets', items });
      continue;
    }

    if (NUMBERED_RE.test(line)) {
      flushParagraph(para);
      const items: { n: string; text: string }[] = [];
      while (i < lines.length && NUMBERED_RE.test(lines[i])) {
        const mm = NUMBERED_RE.exec(lines[i]) as RegExpExecArray;
        items.push({ n: mm[1], text: mm[2].trim() });
        i++;
      }
      blocks.push({ type: 'numbered', items });
      continue;
    }

    para.push(line.trim());
    i++;
  }
  flushParagraph(para);
  return blocks;
}
