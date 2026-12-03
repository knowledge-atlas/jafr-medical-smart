import { describe, it, expect } from 'vitest';
import {
  normalizeSpacing,
  reflowParagraphs,
  cleanEncyclopediaText,
  structureRootText,
  destructureTables,
  polishReportText,
  dedupeBlocks,
} from '../../src/utils/textPolish';

const strip = (s: string) => s.replace(/[\s|•:]/g, '');

describe('cleanEncyclopediaText', () => {
  it('يدمج الأسطر المكسورة (إشارة المسافة في آخر السطر)', () => {
    const src = 'بعد أن استعرضنا الجذر الأول بوصفه جوهر السيادة والانفراد وروح البداية التي \nتخرق العدم، ننتقل الآن إلى نقيضه.';
    expect(reflowParagraphs(src)).toBe(
      'بعد أن استعرضنا الجذر الأول بوصفه جوهر السيادة والانفراد وروح البداية التي تخرق العدم، ننتقل الآن إلى نقيضه.',
    );
  });

  it('يدمج تكملة عنصر القائمة ولا يدمج العناصر المتتالية', () => {
    const src = '• مع الجذر 2: يوازن بين القيادة والشراكة، وتكون العلاقة هنا "فتح موزون \nحيث تمنح القيادة المعنى.\n• مع الجذر 4: ينتج تنفيذًا قويًا.';
    const out = reflowParagraphs(src).split('\n');
    expect(out).toHaveLength(2);
    expect(out[0]).toContain('"فتح موزون حيث تمنح القيادة المعنى.');
  });

  it('لا يدمج العناوين ولا الأسطر القصيرة المستقلة', () => {
    const src = '## 1. عنوان\nسطر قصير\nسطر آخر';
    const out = reflowParagraphs(src).split('\n');
    expect(out[0]).toBe('## 1. عنوان');
    expect(out).toHaveLength(3);
  });

  it('يصلح المسافات قبل علامات الترقيم والمسافات المزدوجة', () => {
    expect(normalizeSpacing('قيمته (1) ، وهي  أصغر الأعداد .')).toBe('قيمته (1)، وهي أصغر الأعداد.');
  });

  it('لا يغيّر أي حرف: المقارنة بعد حذف المسافات متطابقة، والنتيجة idempotent', () => {
    const src = '## 2. عنوان\nنص طويل يمتد على أكثر من سطر ويحتاج إلى دمج لأنه مكسور آلياً عند \nحد معين من الأحرف ثم يكمل هنا.\n\n• بند أول: وصف \nمكمل.';
    const out = cleanEncyclopediaText(src);
    expect(strip(out)).toBe(strip(src));
    expect(cleanEncyclopediaText(out)).toBe(out);
  });
});

describe('structureRootText', () => {
  const sample = [
    '## 12. المنظومة الفلكية والطبعية',
    '',
    'القيمة الجفرية: الثنائية، المقابلة',
    '',
    'الباطن: احتياج للاتساق',
    '',
    'القطبية: سالبة / مستقبلة.',
    '',
    '## 15. العلاقات',
    '',
    'يتوافق بقوة مع [4، 6، 9].',
    '',
    '• مع الجذر 1: يمنحه توازناً.',
    '',
    '• مع الجذر 3: يشجعه على التعبير.',
    '',
    '## 16. القاعدة',
    '',
    'نص ختامي.',
  ].join('\n');

  it('يحوّل الأقسام 12 و13 و15 إلى جداول', () => {
    const out = structureRootText(sample);
    expect(out).toContain('| البند | التفصيل |');
    expect(out).toContain('| القطبية | سالبة / مستقبلة. |');
    expect(out).toContain('| العلاقة | التفصيل |');
    expect(out).toContain('| مع الجذر 3 | يشجعه على التعبير. |');
    expect(out).toContain('يتوافق بقوة مع [4، 6، 9].');
  });

  it('لا يفقد أي محتوى (تحويل عكسي) وهو idempotent', () => {
    const out = structureRootText(sample);
    expect(strip(destructureTables(out))).toBe(strip(sample));
    expect(structureRootText(out)).toBe(out);
  });

  it('لا يمس الأقسام الأخرى', () => {
    const out = structureRootText(sample);
    expect(out).toContain('## 16. القاعدة\n\nنص ختامي.');
  });
});

describe('polishReportText', () => {
  it('يحوّل المربعات النصية والزخارف إلى عناصر قياسية', () => {
    const rep = [
      '━━━━━━━━━━━━━━━━━━━━',
      '',
      '【 القسم الأول: الملخص 】',
      '',
      '╭────────────╮',
      '│  الطبقة الداخلية   │',
      '├────────────┤',
      '│  الجذر:           2 - الاثنان',
      '│  طبع الجذر:       مائي',
      '╰────────────╯',
    ].join('\n');
    const out = polishReportText(rep);
    expect(out).toContain('## القسم الأول: الملخص');
    expect(out).toContain('### الطبقة الداخلية');
    expect(out).toContain('- **الجذر:** 2 - الاثنان');
    expect(out).not.toMatch(/[╭╰│├━]/);
  });

  it('يحذف الفقرة المكررة حرفياً ويزيل العنوان الفارغ', () => {
    const p = 'هذه فقرة طويلة نسبياً تتكرر في أكثر من موضع في التقرير الواحد حرفياً دون أي اختلاف.';
    const text = `## أ\n\n${p}\n\n## ب\n\n${p}\n\n## ج\n\nنص آخر.`;
    const out = dedupeBlocks(text);
    expect(out.split(p).length - 1).toBe(1);
    expect(out).not.toContain('## ب');
    expect(out).toContain('## ج');
  });

  it('يجدول ≥3 أسطر «البند: التفصيل» ولا يمس سطور الرأس ذات الرموز', () => {
    const text = [
      '👤 الاسم: محمد',
      '🧬 الجذر: 2',
      '📅 التاريخ: اليوم',
      '',
      'مبدأ أول: نص أول طويل.',
      'مبدأ ثانٍ: نص ثانٍ طويل.',
      'مبدأ ثالث: نص ثالث طويل.',
    ].join('\n');
    const out = polishReportText(text);
    expect(out).toContain('👤 الاسم: محمد');
    expect(out).toContain('| مبدأ ثانٍ | نص ثانٍ طويل. |');
  });

  it('idempotent', () => {
    const text = '## عنوان\n\nنص عادي.\n\n---\n\n- بند';
    const once = polishReportText(text);
    expect(polishReportText(once)).toBe(once);
  });
});
