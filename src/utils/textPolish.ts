/**
 * textPolish — تنظيف وترتيب النصوص العربية الطويلة (الموسوعة والتقارير).
 * دوال نقية بلا اعتماد على React Native، ومختبَرة. القاعدة الذهبية: لا يتغير أي حرف
 * من المحتوى، بل المسافات وفواصل الأسطر وشكل العناوين فقط (باستثناء حذف الفقرة المكررة حرفياً).
 */

const TERMINAL = /[.!?؟:؛…»”"]$/;
const BULLET = /^([-*•])\s+\S/;
const NUMBERED = /^\d+[.)]\s+\S/;
const HEADING = /^#{1,6}\s/;
const RULE = /^[━═─▬]{5,}$/;
const MD_RULE = /^([-*_])(\s*\1){2,}$/;
const BOXCHAR = /^[╭╰│├┌└┐┘╮╯┤]/;
const SPECIAL = /^(>|\||```|【|◈)/;

/** يزيل المسافات الزائدة وما قبل علامات الترقيم، دون المساس بأسطر الجداول والمربعات. */
export function normalizeSpacing(text: string): string {
  return text
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => {
      let l = line.replace(/[ \t]+$/g, '');
      const t = l.trimStart();
      if (!t || BOXCHAR.test(t) || t.startsWith('|') || t.startsWith('```')) return l;
      const indent = l.slice(0, l.length - t.length);
      l = t
        .replace(/\t/g, ' ')
        .replace(/(\S) {2,}(?=\S)/g, '$1 ')
        .replace(/ +([،؛؟!])/g, '$1')
        .replace(/(\S) +([.:])(?=\s|$)/g, '$1$2');
      return indent && !/^ {0,3}$/.test(indent) ? indent + l : l;
    })
    .join('\n');
}

/**
 * يدمج الأسطر المكسورة آلياً (hard-wrap) في فقرة واحدة.
 * الإشارات: السطر ينتهي بمسافة، أو طويل (≥ 45 حرفاً) ولا ينتهي بعلامة ترقيم نهائية.
 * العناوين والجداول والاقتباس والمربعات لا تُدمج أبداً.
 */
export function reflowParagraphs(text: string): string {
  const lines = text.replace(/\r\n?/g, '\n').split('\n');
  const out: string[] = [];
  let buf: string | null = null;
  let lastRaw = '';
  let lastLen = 0;

  const flush = () => {
    if (buf !== null) out.push(buf);
    buf = null;
  };
  const wrapped = (raw: string, current: string, len: number) =>
    /[ \t]$/.test(raw) || (len >= 45 && !TERMINAL.test(current.trimEnd()));

  for (const raw of lines) {
    const line = raw.replace(/[ \t]+$/, '');
    const t = line.trim();
    if (!t) { flush(); out.push(''); continue; }

    const isListStart = BULLET.test(t) || NUMBERED.test(t);
    const isHard =
      HEADING.test(t) || RULE.test(t) || MD_RULE.test(t) || BOXCHAR.test(t) || SPECIAL.test(t);

    if (isHard) { flush(); out.push(line); continue; }

    if (isListStart) {
      flush();
      buf = t;
      lastRaw = raw;
      lastLen = t.length;
      continue;
    }

    // سطر نص عادي: إمّا تكملة للسطر السابق أو بداية فقرة
    if (buf !== null && wrapped(lastRaw, buf, lastLen)) {
      buf += ' ' + t;
    } else {
      flush();
      buf = t;
    }
    lastRaw = raw;
    lastLen = t.length;
  }
  flush();
  return out.join('\n');
}

/** يضمن سطراً فارغاً واحداً حول العناوين، ولا أكثر من سطرين فارغين متتاليين. */
export function arrangeBlocks(text: string): string {
  const src = text.split('\n');
  const out: string[] = [];
  for (let i = 0; i < src.length; i++) {
    const l = src[i];
    const isHead = HEADING.test(l.trim());
    if (isHead && out.length && out[out.length - 1].trim() !== '') out.push('');
    out.push(l);
    if (isHead && i + 1 < src.length && src[i + 1].trim() !== '') out.push('');
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n').replace(/^\n+/, '').replace(/\n+$/, '');
}

/** تنظيف نص موسوعي (بيانات): مسافات + دمج الأسطر المكسورة + ترتيب الكتل. idempotent. */
export function cleanEncyclopediaText(text: string): string {
  return arrangeBlocks(normalizeSpacing(reflowParagraphs(text)));
}

// ───────────────────────── تقارير (عرض) ─────────────────────────

const TABLE_SEP = '|---|---|';
const esc = (s: string) => s.replace(/\|/g, '\\|');

function table(header: [string, string], rows: Array<[string, string]>): string {
  return [`| ${header[0]} | ${header[1]} |`, TABLE_SEP, ...rows.map(([a, b]) => `| ${esc(a)} | ${esc(b)} |`)].join('\n');
}

const normKey = (s: string) => s.replace(/[*#_`>|]/g, '').replace(/\s+/g, ' ').trim();

/** يحوّل مربعات النص (╭─╮ │ ├─┤ ╰─╯) إلى عنوان وقائمة «المفتاح: القيمة». */
function convertBoxes(lines: string[]): string[] {
  const out: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    const t = lines[i].trim();
    if (!t.startsWith('╭')) { out.push(lines[i]); continue; }
    const rows: string[] = [];
    let j = i + 1;
    while (j < lines.length && !lines[j].trim().startsWith('╰')) { rows.push(lines[j].trim()); j++; }
    const clean = (r: string) => r.replace(/^│\s*/, '').replace(/\s*│$/, '').trim();
    const sepIdx = rows.findIndex((r) => r.startsWith('├'));
    const titleRows = (sepIdx >= 0 ? rows.slice(0, sepIdx) : []).map(clean).filter(Boolean);
    const bodyRows = (sepIdx >= 0 ? rows.slice(sepIdx + 1) : rows).filter((r) => !/^[├└┌╭╰─]+$/.test(r)).map(clean).filter(Boolean);
    if (titleRows.length) out.push('### ' + titleRows.join(' '), '');
    for (const r of bodyRows) {
      const m = r.match(/^([^:：]{1,40}):\s+(.+)$/);
      out.push(m ? `- **${m[1].trim()}:** ${m[2].trim()}` : `- ${r}`);
    }
    out.push('');
    i = j; // تخطّي سطر الإغلاق
  }
  return out;
}

/** يحوّل الفواصل الزخرفية وعناوين【 】إلى عناصر ماركداون قياسية. */
function convertDecorations(lines: string[]): string[] {
  const out: string[] = [];
  const isRule = (s: string) => RULE.test(s.trim());
  for (let i = 0; i < lines.length; i++) {
    const t = lines[i].trim();
    // قاعدة / عنوان مركزي / قاعدة  ←  ## عنوان
    if (isRule(t)) {
      let k = i + 1;
      while (k < lines.length && !lines[k].trim()) k++;
      const mid = lines[k]?.trim() ?? '';
      let k2 = k + 1;
      while (k2 < lines.length && !lines[k2].trim()) k2++;
      if (mid && !isRule(mid) && !BOXCHAR.test(mid) && isRule(lines[k2]?.trim() ?? '')) {
        out.push('', '## ' + mid.replace(/^[📖📌✨]\s*/, (m) => m), '');
        i = k2;
        continue;
      }
      out.push('---');
      continue;
    }
    const br = t.match(/^【\s*(.+?)\s*】$/);
    if (br) { out.push('', '## ' + br[1], ''); continue; }
    out.push(lines[i]);
  }
  return out;
}

const EMOJI_START = /^[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}]/u;
const LABEL_LINE = /^([^\s:：#>|\-*•`\d][^:：\n]{1,27}):\s+(\S.*)$/;

/** ≥ 3 أسطر متتالية «البند: التفصيل» ← جدول (لا تُمس الأسطر التي تبدأ برمز تعبيري). */
function tabulateLabelRuns(lines: string[]): string[] {
  const out: string[] = [];
  let i = 0;
  while (i < lines.length) {
    const first = lines[i].trim();
    if (LABEL_LINE.test(first) && !EMOJI_START.test(first) && !first.includes('**')) {
      let j = i;
      const run: Array<[string, string]> = [];
      while (j < lines.length) {
        const t = lines[j].trim();
        const m = t.match(LABEL_LINE);
        if (!m || EMOJI_START.test(t) || t.includes('**')) break;
        run.push([m[1].trim(), m[2].trim()]);
        j++;
      }
      if (run.length >= 3) {
        out.push('', table(['البند', 'التفصيل'], run), '');
        i = j;
        continue;
      }
    }
    out.push(lines[i]);
    i++;
  }
  return out;
}

/** يحذف الفقرات/القوائم المكررة حرفياً (≥ 60 حرفاً)، ويزيل العنوان الذي بقي بلا محتوى. */
export function dedupeBlocks(text: string): string {
  const blocks = text.split(/\n\s*\n/);
  const seen = new Set<string>();
  const kept: string[] = [];
  for (const b of blocks) {
    const trimmed = b.trim();
    const k = normKey(trimmed);
    const isHeadingBlock = /^#{1,6}\s/.test(trimmed) && !trimmed.includes('\n');
    if (!isHeadingBlock && k.length >= 60) {
      if (seen.has(k)) continue;
      seen.add(k);
    }
    kept.push(b);
  }
  // إزالة عنوان تلاه عنوان بنفس المستوى أو أعلى (بلا محتوى بينهما)
  const res: string[] = [];
  for (let i = 0; i < kept.length; i++) {
    const cur = kept[i].trim();
    const cm = cur.match(/^(#{1,6})\s/);
    if (cm && !cur.includes('\n')) {
      const next = kept[i + 1]?.trim();
      const nm = next?.match(/^(#{1,6})\s/);
      if (next === undefined || (nm && nm[1].length <= cm[1].length && !next.includes('\n'))) continue;
    }
    res.push(kept[i]);
  }
  return res.join('\n\n');
}

/** المسار الكامل لعرض التقارير: ينظّف ويرتّب ويحوّل الزخارف ويحذف التكرار. */
export function polishReportText(text: string): string {
  if (!text) return '';
  let lines = normalizeSpacing(reflowParagraphs(text)).split('\n');
  lines = convertBoxes(lines);
  lines = convertDecorations(lines);
  lines = tabulateLabelRuns(lines);
  let out = arrangeBlocks(lines.join('\n'));
  out = out.replace(/(\n---\s*){2,}/g, '\n---\n');
  out = dedupeBlocks(out);
  return arrangeBlocks(out);
}

// ───────────────────────── هيكلة نصوص الجذور (جداول) ─────────────────────────

const BULLET_LABELED = /^•\s+([^:\n]{1,45}):\s+(\S[\s\S]*)$/;
const PARA_LABELED = /^([^:\n•#|]{2,30}):\s+(\S[^\n]*)$/;

/**
 * يحوّل ثلاثة أقسام «مفتاح: وصف» في نص الجذر إلى جداول، دون تغيير أي كلمة:
 *  - القسم 12 (المنظومة الفلكية والطبعية): الفقرات «البند: التفصيل» ← جدول.
 *  - القسم 13 (الترياق) والقسم 15 (العلاقات): القوائم «• العنوان: الوصف» ← جدول.
 * يُشترط أن يكون النص نظيفاً (cleanEncyclopediaText). العملية idempotent.
 */
export function structureRootText(text: string): string {
  const parts = text.split(/\n(?=## )/);
  const out = parts.map((part) => {
    const m = part.match(/^## (\d+)\.\s/);
    if (!m) return part;
    const n = Number(m[1]);
    if (n !== 12 && n !== 13 && n !== 15) return part;
    const [heading, ...restRaw] = part.split('\n\n');
    const rest = restRaw.map((b) => b.trim()).filter(Boolean);
    const blocks: string[] = [];
    let i = 0;
    const flushRun = (run: Array<[string, string]>, head: [string, string]) => {
      if (run.length) blocks.push(table(head, run));
    };
    if (n === 12) {
      let run: Array<[string, string]> = [];
      for (const b of rest) {
        const pm = !b.includes('\n') ? b.match(PARA_LABELED) : null;
        if (pm) run.push([pm[1].trim(), pm[2].trim()]);
        else { flushRun(run, ['البند', 'التفصيل']); run = []; blocks.push(b); }
      }
      flushRun(run, ['البند', 'التفصيل']);
    } else {
      const head: [string, string] = n === 13 ? ['الإجراء', 'التفصيل'] : ['العلاقة', 'التفصيل'];
      let run: Array<[string, string]> = [];
      while (i < rest.length) {
        const b = rest[i++];
        const lines = b.split('\n');
        if (lines.every((l) => BULLET_LABELED.test(l))) {
          for (const l of lines) { const bm = l.match(BULLET_LABELED)!; run.push([bm[1].trim(), bm[2].trim()]); }
        } else { flushRun(run, head); run = []; blocks.push(b); }
      }
      flushRun(run, head);
    }
    return [heading, ...blocks].join('\n\n');
  });
  return arrangeBlocks(out.join('\n'));
}

/** عكس هيكلة الجداول إلى نص «مفتاح: وصف» — للتحقق من عدم فقدان أي محتوى. */
export function destructureTables(text: string): string {
  return text
    .split('\n')
    .map((l) => {
      const m = l.match(/^\|\s*(.+?)\s*\|\s*(.+?)\s*\|$/);
      if (!m || /^[-\s|:]+$/.test(l) || ['البند', 'الإجراء', 'العلاقة'].includes(m[1])) return /^\|/.test(l) ? '' : l;
      return `${m[1]}: ${m[2].replace(/\\\|/g, '|')}`;
    })
    .join('\n');
}
