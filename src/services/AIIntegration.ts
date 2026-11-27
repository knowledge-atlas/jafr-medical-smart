/**
 * AIIntegration — ربط اختياري (opt-in) بمزود ذكاء اصطناعي مع رجوع تلقائي للمحرك المحلي.
 *
 * المبادئ:
 *  1. المحرك المحلي (ReflectiveArchetypesEngine) هو الأساس دائماً ويعمل دون إنترنت.
 *  2. الذكاء الاصطناعي يضيف «تأملاً إضافياً» فقط ولا يستبدل التحليل ولا يغيّر معناه.
 *  3. لا يُرسَل الاسم ولا أي نص شخصي — فقط عناوين المحاور ومستوياتها (نص غير حساس).
 *  4. المفتاح يُخزَّن في SecureStore على الجهاز (يدخله المستخدم من الإعدادات)،
 *     ولا يُضمَّن في الكود ولا في git. متغير EXPO_PUBLIC_AI_API_KEY للتطوير فقط.
 *  5. أي فشل (شبكة، مهلة، مفتاح خاطئ، حصة) يعيد النتيجة المحلية بصمت.
 *  6. كل نص مولّد يُمرَّر عبر EthicalGuardrails + MedicalFilter ويُرفق به إفصاح.
 */

import * as SecureStore from 'expo-secure-store';
import {
  reflectiveArchetypesEngine,
  ReflectiveProfile,
} from '../domain/services/ReflectiveArchetypesEngine';
import { ethicalGuardrails } from '../ai/EthicalGuardrails';
import { medicalFilter } from '../domain/services/MedicalFilter';
import type { NameAnalysisLayers } from '../application/use-cases/AnalyzeNameUseCase';

// ───────────────────────── ثوابت ─────────────────────────

export const AI_DISCLOSURE = 'هذا المحتوى مولد بالذكاء الاصطناعي';

export const AI_DISCLOSURE_LONG =
  'هذا المحتوى مولد بالذكاء الاصطناعي. هو تأمل رمزي للترفيه والثقافة، وليس تشخيصاً ولا نصيحة طبية أو نفسية أو مالية.';

export type AIProvider = 'gemini' | 'openai';

// نفس مفاتيح LLMBridge / DefaultLLMCaller حتى يبقى كل شيء متوافقاً
const KEY_STORE: Record<AIProvider, string> = {
  gemini: 'gemini_api_key',
  openai: 'openai_api_key',
};
const PROVIDER_STORE = 'llm_provider';
const OPT_IN_STORE = 'ai_opt_in';

const REQUEST_TIMEOUT_MS = 15000;
// احتياطي عند تعذّر جلب قائمة النماذج. (gemini-2.0-* أُوقفت في مارس 2026)
const FALLBACK_GEMINI_MODELS = [
  'gemini-2.5-flash-lite',
  'gemini-2.5-flash',
  'gemini-flash-lite-latest',
  'gemini-flash-latest',
];
const OPENAI_MODEL = 'gpt-4o-mini';

const SYSTEM_PROMPT = [
  'أنت مساعد تأملي يكتب بالعربية الفصحى المبسطة.',
  'تستلم قائمة محاور (عنوان، مستوى، نسبة) من قراءة رمزية تراثية.',
  'اكتب فقرتين قصيرتين (حتى 150 كلمة) تلخصان الصورة العامة بلغة هادئة ومحفّزة للتأمل.',
  'ممنوع: التشخيص الطبي أو النفسي، ذكر الأدوية أو العلاج، التنبؤ بالمستقبل أو الأجل،',
  'الأحكام القاطعة، أو طلب بيانات شخصية. استخدم عبارات مثل «قد يشير» و«يمكن تأمل».',
  'لا تغيّر أي نسبة أو مستوى مذكور، ولا تضف محاور جديدة.',
].join(' ');

// ───────────────────────── أنواع ─────────────────────────

export interface ReflectionResult {
  /** التقرير المحلي الكامل (دائماً موجود) */
  markdown: string;
  /** التأمل الإضافي المولّد بالذكاء الاصطناعي، أو null إن لم يُستخدم/فشل */
  aiText: string | null;
  source: 'local' | 'ai';
  /** نص الإفصاح — يُعرض عند وجود aiText فقط */
  disclosure: string | null;
  /** سبب الرجوع للمحلي (للتشخيص الداخلي فقط، لا يُعرض للمستخدم كخطأ) */
  fallbackReason?: string;
  profile: ReflectiveProfile;
}

export interface AIStatus {
  enabled: boolean;
  provider: AIProvider | null;
  hasKey: boolean;
}

// ───────────────────────── التخزين ─────────────────────────

async function safeGet(key: string): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(key);
  } catch {
    return null;
  }
}

async function getProvider(): Promise<AIProvider | null> {
  const p = await safeGet(PROVIDER_STORE);
  return p === 'gemini' || p === 'openai' ? p : null;
}

async function getKey(provider: AIProvider): Promise<string | null> {
  const stored = await safeGet(KEY_STORE[provider]);
  if (stored) return stored;
  // مفتاح تطوير فقط — لا يُعتمد عليه في الإنتاج لأن متغيرات EXPO_PUBLIC تُضمَّن في الحزمة.
  if (typeof __DEV__ !== 'undefined' && __DEV__) {
    const dev = process.env.EXPO_PUBLIC_AI_API_KEY;
    if (dev) return dev;
  }
  return null;
}

// ───────────────────────── إدارة الإعدادات ─────────────────────────

export async function getAIStatus(): Promise<AIStatus> {
  const optIn = (await safeGet(OPT_IN_STORE)) === 'true';
  const provider = await getProvider();
  const hasKey = provider ? !!(await getKey(provider)) : false;
  return { enabled: optIn && hasKey && !!provider, provider, hasKey };
}

export async function setAIEnabled(enabled: boolean): Promise<void> {
  await SecureStore.setItemAsync(OPT_IN_STORE, enabled ? 'true' : 'false');
  if (!enabled) await SecureStore.setItemAsync(PROVIDER_STORE, 'none');
}

export async function setAIProvider(provider: AIProvider): Promise<void> {
  await SecureStore.setItemAsync(PROVIDER_STORE, provider);
}

export async function saveAIKey(provider: AIProvider, rawKey: string): Promise<void> {
  const key = rawKey.trim();
  if (key.length < 20 || /\s/.test(key)) {
    throw new Error('صيغة المفتاح غير صحيحة');
  }
  await SecureStore.setItemAsync(KEY_STORE[provider], key);
  await SecureStore.setItemAsync(PROVIDER_STORE, provider);
}

export async function deleteAIKeys(): Promise<void> {
  for (const p of ['gemini', 'openai'] as AIProvider[]) {
    try {
      await SecureStore.deleteItemAsync(KEY_STORE[p]);
    } catch {
      /* تجاهل */
    }
  }
  try {
    await SecureStore.setItemAsync(PROVIDER_STORE, 'none');
    await SecureStore.setItemAsync(OPT_IN_STORE, 'false');
  } catch {
    /* تجاهل */
  }
}

// ───────────────────────── تجهيز النص غير الحساس ─────────────────────────

/** يبني نصاً مجرداً من المحاور فقط — بلا اسم ولا سرديات. */
export function buildSafePayload(profile: ReflectiveProfile): string {
  return profile.axes
    .map((a) => `${a.index}. ${a.title}: ${a.level} (${Math.round(a.score * 100)}%)`)
    .join('\n');
}

// ───────────────────────── الاتصال الآمن ─────────────────────────

/** خطأ من المزود مع رمز الحالة ونص السبب (بعد إزالة أي مفاتيح منه) */
export class AIHttpError extends Error {
  status: number;
  code: string;
  detail: string;
  constructor(provider: string, status: number, code = '', detail = '') {
    super(`${provider}_http_${status}`);
    this.status = status;
    this.code = code;
    this.detail = detail;
  }
}

function scrub(t: string): string {
  return t
    .replace(/AIza[0-9A-Za-z_\-]{20,}/g, '[key]')
    .replace(/sk-[0-9A-Za-z_\-]{10,}/g, '[key]')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 200);
}

async function httpError(provider: string, res: Response): Promise<AIHttpError> {
  let code = '';
  let detail = '';
  try {
    const j: any = await res.json();
    const e = j?.error ?? j;
    code = String(e?.status ?? e?.code ?? e?.type ?? '');
    detail = scrub(String(e?.message ?? ''));
  } catch {
    /* لا نص */
  }
  return new AIHttpError(provider, res.status, code, detail);
}

async function fetchWithTimeout(url: string, init: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

let geminiModelCache: { key: string; models: string[]; at: number } | null = null;

function modelVersion(n: string): number {
  const m = n.match(/(\d+(?:\.\d+)?)/);
  return m ? parseFloat(m[1]) : 0;
}

/** النماذج المتاحة فعلاً لهذا المفتاح (flash فقط، الأخف أولاً لأن حصتها المجانية أكبر). */
async function geminiCandidates(key: string): Promise<string[]> {
  if (geminiModelCache && geminiModelCache.key === key && Date.now() - geminiModelCache.at < 30 * 60 * 1000) {
    return geminiModelCache.models;
  }
  try {
    const res = await fetchWithTimeout('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', {
      headers: { 'x-goog-api-key': key },
    });
    if (res.status === 400 || res.status === 401 || res.status === 403) throw await httpError('gemini', res);
    if (res.ok) {
      const j: any = await res.json();
      const names: string[] = (j?.models ?? [])
        .filter((m: any) => (m?.supportedGenerationMethods ?? []).includes('generateContent'))
        .map((m: any) => String(m.name).replace(/^models\//, ''));
      const usable = names
        .filter((n) => /flash/i.test(n))
        .filter((n) => !/(preview|exp|tts|image|live|audio|thinking|robotics|computer|embedding|8b|learnlm|gemma)/i.test(n))
        .filter((n) => !/(^|-)2\.0(-|$)|1\.5/.test(n));
      usable.sort((a, b) => {
        const la = /lite/i.test(a) ? 0 : 1;
        const lb = /lite/i.test(b) ? 0 : 1;
        if (la !== lb) return la - lb;
        return modelVersion(b) - modelVersion(a);
      });
      if (usable.length) {
        geminiModelCache = { key, models: usable.slice(0, 5), at: Date.now() };
        return geminiModelCache.models;
      }
    }
  } catch (e) {
    if (e instanceof AIHttpError) throw e; // مفتاح مرفوض
  }
  return FALLBACK_GEMINI_MODELS;
}

async function callGemini(key: string, userPrompt: string): Promise<string> {
  const models = await geminiCandidates(key);
  let last: AIHttpError | null = null;
  for (const model of models) {
    const res = await fetchWithTimeout(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents: [{ parts: [{ text: userPrompt }] }],
          generationConfig: { temperature: 0.4, maxOutputTokens: 600 },
        }),
      },
    );
    if (res.ok) {
      const data: any = await res.json();
      const text: string | undefined = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) return text;
      continue; // رد فارغ (حجب/سلامة) → جرّب غيره
    }
    last = await httpError('gemini', res);
    // نموذج غير متاح أو حصته منتهية أو ضغط على الخادم ← جرّب النموذج التالي
    if ([404, 429, 500, 503].includes(res.status)) continue;
    throw last;
  }
  throw last ?? new AIHttpError('gemini', 0, 'NO_MODEL', 'لا يوجد نموذج متاح');
}

async function callOpenAI(key: string, userPrompt: string): Promise<string> {
  const res = await fetchWithTimeout('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: OPENAI_MODEL,
      temperature: 0.4,
      max_tokens: 600,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userPrompt },
      ],
    }),
  });
  if (!res.ok) throw await httpError('openai', res);
  const data: any = await res.json();
  const text: string | undefined = data?.choices?.[0]?.message?.content;
  if (!text) throw new AIHttpError('openai', 0, 'EMPTY', 'رد فارغ');
  return text;
}

/** يحوّل خطأ المزود إلى رسالة عربية مفهومة + السبب التقني المختصر */
export function explainAIError(provider: AIProvider, e: any): string {
  if (!(e instanceof AIHttpError)) {
    return e?.name === 'AbortError'
      ? 'انتهت مهلة الاتصال. تأكد من الإنترنت وأعد المحاولة.'
      : 'تعذر الاتصال بالإنترنت. تأكد من الشبكة.';
  }
  const tech = `\n(${e.status}${e.code ? ' ' + e.code : ''}${e.detail ? ' — ' + e.detail : ''})`;
  const low = `${e.code} ${e.detail}`.toLowerCase();
  if (e.status === 400 && /api key/.test(low)) return 'المفتاح غير صحيح. انسخه من جديد.' + tech;
  if (e.status === 401 || e.status === 403) return 'المفتاح مرفوض أو غير مفعّل لهذه الخدمة.' + tech;
  if (e.status === 429) {
    if (provider === 'openai' && /quota|billing|credit/.test(low)) {
      return 'رصيد حسابك في OpenAI غير كافٍ. أضف رصيداً من لوحة OpenAI ثم أعد المحاولة.' + tech;
    }
    if (/limit:\s*0/.test(low)) {
      return 'هذا المفتاح لا يملك حصة مجانية لهذا النموذج. أنشئ مفتاحاً جديداً من aistudio.google.com/apikey في مشروع جديد، أو فعّل الفوترة.' + tech;
    }
    return 'استنفدت حصة المزود (دقيقة أو يوم). انتظر قليلاً ثم أعد المحاولة، أو استخدم مفتاحاً آخر.' + tech;
  }
  if (e.status === 404) return 'النموذج غير متاح لهذا المفتاح.' + tech;
  return 'تعذر إكمال الطلب لدى المزود.' + tech;
}

/** تنظيف المخرجات: حواجز أخلاقية ثم فلتر المحتوى الطبي. يرجع null إن لم تصلح. */
function sanitizeOutput(raw: string): string | null {
  const guarded = ethicalGuardrails.checkOutput(raw);
  const text = guarded.sanitized ?? raw;
  const filtered = medicalFilter.filter(text);
  // إن حُذف شيء طبي من المخرجات فالأسلم عدم عرضها أصلاً
  if (filtered.applied) return null;
  const clean = filtered.text.trim();
  return clean.length >= 40 ? clean : null;
}

/** اختبار الاتصال من شاشة الإعدادات. */
export async function testAIConnection(): Promise<{ ok: boolean; message: string }> {
  const provider = await getProvider();
  if (!provider) return { ok: false, message: 'اختر المزود واحفظ المفتاح أولاً' };
  const key = await getKey(provider);
  if (!key) return { ok: false, message: 'لا يوجد مفتاح محفوظ' };
  try {
    const probe = 'اكتب كلمة واحدة: جاهز';
    if (provider === 'gemini') await callGemini(key, probe);
    else await callOpenAI(key, probe);
    return { ok: true, message: 'الاتصال يعمل ✓' };
  } catch (e: any) {
    return { ok: false, message: explainAIError(provider, e) };
  }
}

// ───────────────────────── الواجهة الرئيسية ─────────────────────────

export interface AIEnhancement {
  aiText: string | null;
  disclosure: string | null;
  fallbackReason?: string;
}

/** يضيف التأمل المولّد لملف جاهز. لا يرمي أخطاء أبداً: أي فشل ← aiText = null. */
export async function enhanceProfile(profile: ReflectiveProfile): Promise<AIEnhancement> {
  const none = (reason: string): AIEnhancement => ({ aiText: null, disclosure: null, fallbackReason: reason });
  try {
    const status = await getAIStatus();
    if (!status.enabled || !status.provider) return none('ai_disabled');

    const key = await getKey(status.provider);
    if (!key) return none('no_key');

    const userPrompt = `المحاور:\n${buildSafePayload(profile)}\n\nاكتب التأمل المطلوب.`;
    const raw =
      status.provider === 'gemini'
        ? await callGemini(key, userPrompt)
        : await callOpenAI(key, userPrompt);

    const clean = sanitizeOutput(raw);
    if (!clean) return none('output_rejected');
    return { aiText: clean, disclosure: AI_DISCLOSURE_LONG };
  } catch (e: any) {
    // لا نسجل المفتاح ولا النص — فقط رمز مختصر
    return none(String(e?.message ?? 'unknown').slice(0, 40));
  }
}

/**
 * يولّد القراءة التأملية. المحرك المحلي يعمل أولاً دائماً؛
 * وإن كان الذكاء الاصطناعي مفعّلاً يُضاف تأمل إضافي، وعند أي فشل تُعاد النتيجة المحلية.
 */
export async function generateReflection(
  name: string,
  layers: NameAnalysisLayers,
  opts: { useAI?: boolean } = {},
): Promise<ReflectionResult> {
  const profile = reflectiveArchetypesEngine.analyze(name, layers);
  const markdown = reflectiveArchetypesEngine.renderMarkdown(profile);
  const local: ReflectionResult = { markdown, aiText: null, source: 'local', disclosure: null, profile };
  if (opts.useAI === false) return local;

  const ai = await enhanceProfile(profile);
  if (!ai.aiText) return { ...local, fallbackReason: ai.fallbackReason };
  return { ...local, aiText: ai.aiText, source: 'ai', disclosure: ai.disclosure };
}
