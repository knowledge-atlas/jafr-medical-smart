import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { STORY } from '../../src/brand/story';

describe('قصة التطبيق — النص المعتمد حرفياً', () => {
  it('يطابق النص الأصلي سطراً بسطر دون أي تعديل', () => {
    const original = readFileSync(join(__dirname, 'story.original.txt'), 'utf8')
      .split('\n').map((l) => l.trim()).filter(Boolean);
    const rebuilt = [
      STORY.appName, STORY.tagline, STORY.docLabel,
      ...STORY.intro,
      STORY.discoverTitle, ...STORY.discover.map((d) => '- ' + d),
      STORY.originTitle, STORY.verseIntro, STORY.verse, ...STORY.origin,
      STORY.closing, STORY.footerName, STORY.footerLine,
    ];
    expect(rebuilt).toEqual(original);
  });
});
