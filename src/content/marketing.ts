/**
 * marketing — المصدر الوحيد لكل العبارات التسويقية داخل التطبيق.
 * (نص بحت، بلا اعتماد على React Native، قابل للاختبار)
 *
 * قاعدة الصياغة: فضول وأسئلة وحوافز، بلا وعود يقينية ولا ادعاء قراءة الأفكار أو المشاعر.
 * كل مجال يصف ما يقدمه التطبيق فعلاً: قراءة رمزية تراثية تأملية تنطلق من الاسم.
 */

export const IDENTITY = 'اعرف نفسك... وافهم من حولك.';
export const HOOK = 'هل تعرف حقًا ما وراء الشخصية؟';
export const SUPPORT = 'كل إنسان عالم مختلف... حان وقت اكتشافه!';
export const CLOSING = 'اكتشف. افهم. طوّر.';
export const FIELDS_TITLE = 'اكتشف الإنسان من أربعة أبعاد';
export const FIELDS_DISCLAIMER = 'قراءات رمزية تراثية للتأمل والثقافة، وليست اختبارات أو تقييمات علمية.';

export type FieldId = 'personality' | 'skills' | 'communication' | 'leadership';

export interface MarketingField {
  id: FieldId;
  icon: string;
  en: string;
  ar: string;
  tagline: string;
  question: string;
  blurb: string;
}

export const FIELDS: MarketingField[] = [
  {
    id: 'personality',
    icon: '🧠',
    en: 'Personality',
    ar: 'الشخصية',
    tagline: 'اكتشف النمط الذي يميزك.',
    question: 'من أنت حقًا... وما الذي يميزك؟',
    blurb: 'قراءة رمزية تأملية لهويتك الجوهرية وأسلوب تعبيرك وطبعك، تنطلق من اسمك.',
  },
  {
    id: 'skills',
    icon: '💡',
    en: 'Skills',
    ar: 'المهارات',
    tagline: 'ما الذي تتقنه ولم تكتشف قيمته بعد؟',
    question: 'أين تكمن نقطة تميزك الحقيقية؟',
    blurb: 'تأمّل في طاقتك المحرّكة وميدانك العملي ونقاط قوتك، وفي جوانب يمكنك تنميتها.',
  },
  {
    id: 'communication',
    icon: '💬',
    en: 'Communication',
    ar: 'التواصل',
    tagline: 'افهم الاختلاف... واكتشف مفاتيح التواصل.',
    question: 'لماذا تفهم شخصًا بسهولة... ويصعب عليك فهم آخر؟',
    blurb: 'اقرأ علاقاتك البينية وأسلوب تعبيرك، وقارن بين اسمين لتفهم نقاط الالتقاء والاختلاف.',
  },
  {
    id: 'leadership',
    icon: '👑',
    en: 'Leadership',
    ar: 'القيادة',
    tagline: 'هل تعرف القائد الذي بداخلك؟',
    question: 'كيف تؤثر في من حولك؟',
    blurb: 'تأمّل في طريقتك في المبادرة والتأثير واتخاذ القرار عبر القراءة المهنية.',
  },
];

export interface AudienceMessage {
  id: 'individuals' | 'organizations';
  tab: string;
  headline: string;
  lines: string[];
  note?: string;
  cta?: string;
}

export const AUDIENCE: AudienceMessage[] = [
  {
    id: 'individuals',
    tab: 'للأفراد',
    headline: 'اكتشف ما يميزك',
    lines: [
      'هل تعرف نقاط قوتك التي لم تستثمرها بعد؟',
      'ما الذي يميز طريقة تفكيرك عن الآخرين؟',
      'اكتشف جوانب جديدة من نفسك... وابدأ بفهمها.',
    ],
  },
  {
    id: 'organizations',
    tab: 'للمؤسسات والمديرين',
    headline: 'اكتشف ما يميز أفراد فريقك',
    lines: [
      'هل تعرف فريقك حقًا... أم تعرف أسماء أفراده ووظائفهم فقط؟',
      'خلف كل موظف إمكانات تستحق الاكتشاف.',
      'لا تنظر إلى فريقك كمجموعة موظفين... بل كمجموعة من الإمكانات.',
    ],
    note: 'حلّل أسماء أفراد فريقك واحدًا واحدًا، وقارن بين اسمين لتفهم التفاعل بينهما.',
    cta: 'قارن بين اسمين',
  },
];

/** أسئلة قصيرة تظهر كـ«سؤال اليوم» وتتبدل يومياً */
export const CURIOSITY: string[] = [
  'هل تعرف نفسك كما يراك الآخرون؟',
  'ما الذي يميز طريقة تفكيرك عن الآخرين؟',
  'ما الذي تتقنه ولا يعرفه الآخرون عنك؟',
  'لماذا تفهم بعض الأشخاص بسهولة، ويصعب عليك فهم آخرين؟',
  'هل تتعامل مع جميع الأشخاص بالطريقة نفسها؟',
  'ليس كل اختلاف يعني عدم التوافق!',
  'ماذا لو فهمت الشخص قبل أن تحكم على تصرفاته؟',
  'هل تعرف أسلوبك في التأثير؟',
  'قد تكون لديك قدرة لم تمنحها الفرصة بعد!',
  'ليس كل ما يميزك تراه بنفسك!',
];

/** سؤال اليوم: ثابت طوال اليوم الواحد، ويتغيّر في اليوم التالي. */
export function pickDailyCuriosity(date: Date = new Date()): string {
  const day = Math.floor(date.getTime() / 86_400_000);
  return CURIOSITY[((day % CURIOSITY.length) + CURIOSITY.length) % CURIOSITY.length];
}
