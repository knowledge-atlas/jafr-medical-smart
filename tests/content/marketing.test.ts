import { describe, it, expect } from 'vitest';
import {
  FIELDS, AUDIENCE, CURIOSITY, IDENTITY, HOOK, SUPPORT, FIELDS_DISCLAIMER, pickDailyCuriosity,
} from '../../src/content/marketing';

const ALL = [
  IDENTITY, HOOK, SUPPORT, FIELDS_DISCLAIMER,
  ...FIELDS.flatMap((f) => [f.tagline, f.question, f.blurb]),
  ...AUDIENCE.flatMap((a) => [a.headline, ...a.lines, a.note ?? '']),
  ...CURIOSITY,
].join('\n');

describe('المحتوى التسويقي', () => {
  it('أربعة مجالات بالترتيب المعتمد', () => {
    expect(FIELDS.map((f) => f.id)).toEqual(['personality', 'skills', 'communication', 'leadership']);
  });
  it('رسالتان: أفراد ومؤسسات', () => {
    expect(AUDIENCE.map((a) => a.id)).toEqual(['individuals', 'organizations']);
  });
  it('لا وعود يقينية ولا ادعاء قراءة الأفكار', () => {
    expect(ALL).not.toMatch(/مضمون|100\s?%|يقرأ أفكارك|يكشف أفكارك|يكشف مشاعرك|بيقين|سيغيّر حياتك/);
  });
  it('الشعارات كما اعتُمدت', () => {
    expect(IDENTITY).toBe('اعرف نفسك... وافهم من حولك.');
    expect(HOOK).toBe('هل تعرف حقًا ما وراء الشخصية؟');
  });
  it('سؤال اليوم ثابت في اليوم نفسه ويتغيّر في اليوم التالي', () => {
    const d1 = new Date('2026-11-27T01:00:00Z');
    const d1b = new Date('2026-11-27T22:00:00Z');
    const d2 = new Date('2026-11-28T10:00:00Z');
    expect(pickDailyCuriosity(d1)).toBe(pickDailyCuriosity(d1b));
    expect(pickDailyCuriosity(d1)).not.toBe(pickDailyCuriosity(d2));
  });
});
