/**
 * displayText — تنظيف النصوص قبل عرضها للمستخدم.
 * يحوّل المعرّفات البرمجية (root_2, house_8, planet_3 ...) إلى عبارات عربية مقروءة،
 * فلا يظهر للمستخدم أي معرّف داخلي مهما كان مصدر النص (محرك، قاعدة معرفة، ذكاء اصطناعي).
 */
const LABELS: Record<string, string> = {
  root: 'الجذر',
  planet: 'الكوكب',
  sign: 'البرج',
  house: 'البيت',
  element: 'العنصر',
  letter: 'الحرف',
};

const LABEL_ALT = 'الجذر|الكوكب|البرج|البيت|العنصر|الحرف';

export function humanizeIds(text: string): string {
  if (!text) return '';
  const replaced = text.replace(
    /\b(root|planet|sign|house|element|letter)_(\d{1,3})\b/g,
    (_m, kind: string, n: string) => `${LABELS[kind]} ${n}`,
  );
  // «الجذر root_2» ← «الجذر الجذر 2» ← «الجذر 2»
  return replaced.replace(new RegExp(`(${LABEL_ALT})\\s+\\1(\\s+\\d)`, 'g'), '$1$2');
}
