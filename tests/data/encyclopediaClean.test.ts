import { describe, it, expect } from 'vitest';
import { ROOTS_FULL_TEXT } from '../../src/data/fullRoots';
import { TAB_OVERVIEWS, SYSTEM_OVERVIEW } from '../../src/data/tabOverviews';
import { cleanEncyclopediaText, structureRootText } from '../../src/utils/textPolish';

describe('الموسوعة — نصوص الجذور 1-9 منظَّمة ومهيكلة', () => {
  for (let n = 1; n <= 9; n++) {
    const text = ROOTS_FULL_TEXT[n];

    it(`الجذر ${n}: النص مستقر (تنظيف + هيكلة لا يغيّران شيئاً)`, () => {
      expect(structureRootText(cleanEncyclopediaText(text))).toBe(text.trim());
    });

    it(`الجذر ${n}: بلا مسافات زائدة ولا أسطر مكسورة آلياً`, () => {
      const lines = text.split('\n');
      expect(lines.filter((l) => /[ \t]+$/.test(l))).toHaveLength(0);
      const broken = lines.filter(
        (l, i) =>
          l.length >= 60 &&
          !/^(#|•|\||>|\d+\.)/.test(l) &&
          !/[.!؟?:؛…"»)]$/.test(l) &&
          lines[i + 1] !== undefined && lines[i + 1].trim() !== '' && !/^(#|•|\|)/.test(lines[i + 1]),
      );
      expect(broken).toHaveLength(0);
    });

    it(`الجذر ${n}: الأقسام 1-16 كاملة وبالترتيب`, () => {
      const nums = [...text.matchAll(/^## (\d+)\. /gm)].map((m) => Number(m[1]));
      expect(nums).toEqual(Array.from({ length: 16 }, (_, i) => i + 1));
    });

    it(`الجذر ${n}: الأقسام 12 و13 و15 في جداول`, () => {
      const tables = text.match(/^\| ?---/gm) || [];
      expect(tables.length).toBeGreaterThanOrEqual(2);
      expect(text).toContain('| البند | التفصيل |');
      expect(text).toContain('| العلاقة | التفصيل |');
    });
  }

  it('النبذات التعريفية مستقرة', () => {
    expect(cleanEncyclopediaText(SYSTEM_OVERVIEW)).toBe(SYSTEM_OVERVIEW);
    for (const t of Object.values(TAB_OVERVIEWS)) {
      expect(cleanEncyclopediaText(t.detailedIntro)).toBe(t.detailedIntro);
    }
  });
});
