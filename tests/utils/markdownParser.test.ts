import { describe, it, expect } from 'vitest';
import { parseMarkdown, parseInline } from '../../src/utils/markdownParser';
import { humanizeIds } from '../../src/utils/displayText';

describe('parseInline', () => {
  it('يحوّل **غامق** إلى جزء bold بلا نجوم', () => {
    const t = parseInline('**🌊 تأثر مفرط** — المشاعر المحيطة تسحبك بسهولة.');
    expect(t[0]).toEqual({ t: 'bold', v: '🌊 تأثر مفرط' });
    expect(t.map((x) => x.v).join('')).not.toContain('*');
  });
  it('يحذف العلامات غير المتوازنة بدل عرضها', () => {
    const t = parseInline('نص **غير مغلق');
    expect(t.map((x) => x.v).join('')).toBe('نص غير مغلق');
  });
  it('يدعم المائل والكود', () => {
    const t = parseInline('*مائل* و`كود`');
    expect(t.find((x) => x.t === 'italic')?.v).toBe('مائل');
    expect(t.find((x) => x.t === 'code')?.v).toBe('كود');
  });
});

describe('parseMarkdown', () => {
  it('يتعرف على الفاصل --- ولا يعرضه كنص', () => {
    const b = parseMarkdown('فقرة\n\n---\n\n### عنوان');
    expect(b.map((x) => x.type)).toEqual(['paragraph', 'hr', 'heading']);
  });
  it('يقرأ القوائم النقطية المتتالية ككتلة واحدة', () => {
    const b = parseMarkdown('- أ\n- ب\n- ج');
    expect(b).toEqual([{ type: 'bullets', items: ['أ', 'ب', 'ج'] }]);
  });
  it('لا يخلط سطراً يبدأ بـ **غامق** مع قائمة', () => {
    const b = parseMarkdown('**ملاحظة** مهمة');
    expect(b[0].type).toBe('paragraph');
  });
  it('الجداول: يتخطى سطر الفاصل ويقرأ الرأس والصفوف', () => {
    const b = parseMarkdown('| الجذر | القيمة |\n|---|---|\n| 2 | مائي |');
    expect(b[0]).toEqual({ type: 'table', headers: ['الجذر', 'القيمة'], rows: [['2', 'مائي']] });
  });
  it('العناوين بمستوياتها', () => {
    const b = parseMarkdown('### 📖 القاعدة الأساسية');
    expect(b[0]).toEqual({ type: 'heading', level: 3, text: '📖 القاعدة الأساسية' });
  });
  it('القوائم المرقمة والاقتباس', () => {
    const b = parseMarkdown('1. أول\n2. ثاني\n\n> اقتباس');
    expect(b[0].type).toBe('numbered');
    expect(b[1]).toEqual({ type: 'quote', text: 'اقتباس' });
  });
});

describe('humanizeIds', () => {
  it('root_2 ← الجذر 2', () => {
    expect(humanizeIds('تحدي root_2')).toBe('تحدي الجذر 2');
  });
  it('يمنع التكرار «الجذر الجذر 2»', () => {
    expect(humanizeIds('تحدي الجذر root_2')).toBe('تحدي الجذر 2');
  });
  it('house_8 و planet_3', () => {
    expect(humanizeIds('house_8 / planet_3')).toBe('البيت 8 / الكوكب 3');
  });
  it('لا يمس معرّفات داخلية أطول مثل medical_root_1', () => {
    expect(humanizeIds('medical_root_1')).toBe('medical_root_1');
  });
});
