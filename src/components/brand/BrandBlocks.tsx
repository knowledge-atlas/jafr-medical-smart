import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { STORY } from '../../brand/story';
import { BRAND, LENSES, AUDIENCES, TEASERS, ORG_PHRASES, WHY_START, Lens, AudienceId } from '../../brand/marketing';

const rtl = { textAlign: 'right', writingDirection: 'rtl' } as const;
const center = { textAlign: 'center', writingDirection: 'rtl' } as const;

/** رأس الهوية: الشعار الرئيسي + العبارة التشويقية + العبارة المساندة */
export const BrandHero = React.memo(function BrandHero({ showName = true }: { showName?: boolean }) {
  return (
    <View style={s.hero}>
      {showName && <Text style={s.appName}>{BRAND.appName}</Text>}
      <Text style={[s.identity, center]}>{BRAND.identity}</Text>
      <Text style={[s.teaser, center]}>{BRAND.teaser}</Text>
      <Text style={[s.support, center]}>{BRAND.support}</Text>
    </View>
  );
});

/** سطر تشويقي قصير يتغير مع كل فتح للشاشة */
export const TeaserLine = React.memo(function TeaserLine() {
  const [text] = useState(() => TEASERS[Math.floor(Math.random() * TEASERS.length)]);
  return <Text style={[s.teaserLine, center]}>✨ {text}</Text>;
});

/** الأقسام الأربعة */
export const LensGrid = React.memo(function LensGrid({
  onSelect,
  title = 'اكتشف الإنسان من أربعة أبعاد',
}: {
  onSelect?: (l: Lens) => void;
  title?: string;
}) {
  return (
    <View style={s.block}>
      <Text style={[s.blockTitle, rtl]}>{title}</Text>
      <View style={s.grid}>
        {LENSES.map((l) => (
          <TouchableOpacity
            key={l.id}
            style={s.lens}
            activeOpacity={onSelect ? 0.8 : 1}
            onPress={() => onSelect?.(l)}
            accessibilityRole={onSelect ? 'button' : undefined}
            accessibilityLabel={`${l.title}: ${l.hook}`}
          >
            <Text style={s.lensIcon}>{l.icon}</Text>
            <Text style={[s.lensTitle, rtl]}>
              {l.title} <Text style={s.lensEn}>{l.en}</Text>
            </Text>
            <Text style={[s.lensHook, rtl]}>{l.hook}</Text>
            {onSelect && <Text style={[s.lensCta, rtl]}>{l.cta} ‹</Text>}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
});

/** رسالة مخصصة: أفراد / مؤسسات */
export const AudienceCard = React.memo(function AudienceCard({
  onStart,
}: {
  onStart?: (a: AudienceId) => void;
}) {
  const [aud, setAud] = useState<AudienceId>('individuals');
  const [orgPhrase] = useState(() => ORG_PHRASES[Math.floor(Math.random() * ORG_PHRASES.length)]);
  const a = AUDIENCES[aud];
  return (
    <View style={s.block}>
      <View style={s.tabs}>
        {(Object.keys(AUDIENCES) as AudienceId[]).map((k) => (
          <TouchableOpacity key={k} style={[s.tab, aud === k && s.tabActive]} onPress={() => setAud(k)}>
            <Text style={[s.tabText, aud === k && s.tabTextActive]}>{AUDIENCES[k].label}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <Text style={[s.audTitle, rtl]}>{a.title}</Text>
      {aud === 'organizations' && <Text style={[s.audQuestion, rtl]}>{orgPhrase}</Text>}
      <Text style={[s.audBody, rtl]}>{a.body}</Text>
      {a.extra && <Text style={[s.audBody, rtl, { marginTop: 8 }]}>{a.extra}</Text>}
      {a.note && <Text style={[s.audNote, rtl]}>⚠️ {a.note}</Text>}
      {onStart && (
        <TouchableOpacity style={s.audBtn} onPress={() => onStart(aud)} accessibilityRole="button">
          <Text style={s.audBtnText}>{a.cta}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
});

/** قصة التطبيق كاملة — النص التعريفي المعتمد (حرفياً) */
export const StoryFull = React.memo(function StoryFull() {
  return (
    <View style={s.block}>
      <Text style={[s.storyTagline, center]}>{STORY.tagline}</Text>

      {STORY.intro.map((t, i) => (
        <Text
          key={i}
          style={[
            s.storyP,
            rtl,
            (i === 0 || i === 3) && s.storyLead, // السؤال الافتتاحي و«ولا تتوقف...»
          ]}
        >
          {t}
        </Text>
      ))}

      <Text style={[s.storyH, rtl]}>{STORY.discoverTitle}</Text>
      {STORY.discover.map((t, i) => {
        const k = t.indexOf(':');
        const label = k > 0 ? t.slice(0, k + 1) : '';
        const rest = k > 0 ? t.slice(k + 1) : t;
        return (
          <View key={i} style={s.whyRow}>
            <View style={s.whyDot} />
            <Text style={[s.storyP, rtl, { flex: 1, marginBottom: 6 }]}>
              {label ? <Text style={s.storyLabel}>{label}</Text> : null}
              {rest}
            </Text>
          </View>
        );
      })}

      <Text style={[s.storyH, rtl]}>{STORY.originTitle}</Text>
      <Text style={[s.storyP, rtl]}>{STORY.verseIntro}</Text>
      <View style={s.verseBox}>
        <Text style={[s.verse, center]}>{STORY.verse}</Text>
      </View>
      {STORY.origin.map((t, i) => (
        <Text key={i} style={[s.storyP, rtl]}>{t}</Text>
      ))}

      <Text style={[s.storyLead, s.storyP, center, { marginTop: 6 }]}>{STORY.closing}</Text>
      <Text style={[s.storyFooterName, center]}>{STORY.footerName}</Text>
      <Text style={[s.storyFooterLine, center]}>{STORY.footerLine}</Text>
    </View>
  );
});

/** بطاقة مختصرة في الرئيسية تقود لقراءة القصة كاملة */
export const StoryTeaser = React.memo(function StoryTeaser({ onMore }: { onMore?: () => void }) {
  return (
    <View style={s.block}>
      <Text style={[s.storyTagline, center]}>{STORY.tagline}</Text>
      <Text style={[s.storyP, rtl, s.storyLead]}>{STORY.intro[0]}</Text>
      <Text style={[s.storyP, rtl]}>{STORY.closing}</Text>
      {onMore && (
        <TouchableOpacity style={s.audBtn} onPress={onMore} accessibilityRole="button">
          <Text style={s.audBtnText}>{STORY.originTitle} ‹</Text>
        </TouchableOpacity>
      )}
    </View>
  );
});

/** الرسالة الجوهرية */
export const CoreMessage = React.memo(function CoreMessage() {
  return (
    <View style={s.block}>
      <Text style={[s.blockTitle, rtl]}>{BRAND.discover}</Text>
      <Text style={[s.audBody, rtl]}>{BRAND.journey}</Text>
      <Text style={[s.audBody, rtl, { marginTop: 8 }]}>{BRAND.core}</Text>
    </View>
  );
});

/** الأقسام الأربعة بالتفصيل (الرسالة التسويقية الكاملة لكل مجال) */
export const LensDetails = React.memo(function LensDetails() {
  return (
    <View>
      <Text style={[s.blockTitle, rtl, { marginBottom: 10 }]}>{BRAND.fourDims}</Text>
      {LENSES.map((l) => (
        <View key={l.id} style={s.block}>
          <Text style={[s.lensTitle, rtl]}>
            {l.icon} {l.heading} <Text style={s.lensEn}>{l.en.toUpperCase()}</Text>
          </Text>
          <Text style={[s.detailQuestion, rtl]}>{l.question}</Text>
          <Text style={[s.audBody, rtl]}>{l.description}</Text>
          <Text style={[s.audBody, rtl, { marginTop: 8 }]}>{l.summary}</Text>
          <Text style={[s.lensCta, rtl, { marginTop: 10 }]}>{l.message}</Text>
        </View>
      ))}
    </View>
  );
});

/** لماذا تبدأ رحلتك؟ */
export const WhyStart = React.memo(function WhyStart() {
  return (
    <View style={s.block}>
      <Text style={[s.blockTitle, rtl]}>لماذا تبدأ رحلتك؟</Text>
      {WHY_START.map((t, i) => (
        <View key={i} style={s.whyRow}>
          <View style={s.whyDot} />
          <Text style={[s.audBody, rtl, { flex: 1 }]}>{t}</Text>
        </View>
      ))}
    </View>
  );
});

/** شريط ختامي: اكتشف. افهم. طوّر. + الإخلاء */
export const BrandFooter = React.memo(function BrandFooter() {
  return (
    <View style={s.footer}>
      <Text style={[s.closing, center]}>{BRAND.closing}</Text>
      <Text style={[s.disclaimer, center]}>{BRAND.disclaimer}</Text>
    </View>
  );
});

const s = StyleSheet.create({
  hero: { alignItems: 'center', paddingVertical: 18, paddingHorizontal: 8, marginBottom: 12 },
  appName: { color: '#9fb0c3', fontSize: 12, letterSpacing: 0.5, marginBottom: 8 },
  identity: { color: '#d4af37', fontSize: 24, fontWeight: 'bold', lineHeight: 36 },
  teaser: { color: '#ffffff', fontSize: 17, fontWeight: 'bold', marginTop: 10, lineHeight: 26 },
  support: { color: '#b9c4d2', fontSize: 13, marginTop: 8, lineHeight: 22 },

  teaserLine: { color: '#d4af37', fontSize: 13, marginBottom: 10 },

  block: { backgroundColor: '#0f2438', borderRadius: 14, padding: 14, marginBottom: 16, borderWidth: 1, borderColor: '#1a3b5d' },
  blockTitle: { color: '#d4af37', fontSize: 15, fontWeight: 'bold', marginBottom: 12 },

  grid: { flexDirection: 'row-reverse', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 },
  lens: { width: '48.5%', backgroundColor: '#1a3b5d', borderRadius: 12, padding: 12, minHeight: 138 },
  lensIcon: { fontSize: 24, marginBottom: 6, textAlign: 'right' },
  lensTitle: { color: '#ffffff', fontSize: 14, fontWeight: 'bold', marginBottom: 4 },
  lensEn: { color: '#7f8ea3', fontSize: 10, fontWeight: 'normal' },
  lensHook: { color: '#d8dee6', fontSize: 12, lineHeight: 19, flexShrink: 1 },
  lensCta: { color: '#d4af37', fontSize: 11, fontWeight: 'bold', marginTop: 8 },

  tabs: { flexDirection: 'row-reverse', gap: 8, marginBottom: 12 },
  tab: { flex: 1, paddingVertical: 9, borderRadius: 10, backgroundColor: '#1a3b5d', alignItems: 'center' },
  tabActive: { backgroundColor: '#d4af37' },
  tabText: { color: '#e8e8e8', fontSize: 12, fontWeight: 'bold' },
  tabTextActive: { color: '#0a192f' },
  audTitle: { color: '#ffffff', fontSize: 16, fontWeight: 'bold', marginBottom: 6 },
  audQuestion: { color: '#d4af37', fontSize: 13, fontWeight: 'bold', lineHeight: 22, marginBottom: 6 },
  audBody: { color: '#c9d2dc', fontSize: 13, lineHeight: 22 },
  audNote: { color: '#e6b866', fontSize: 11, lineHeight: 18, marginTop: 8 },
  audBtn: { marginTop: 12, paddingVertical: 12, borderRadius: 10, borderWidth: 1, borderColor: '#d4af37', alignItems: 'center' },
  audBtnText: { color: '#d4af37', fontWeight: 'bold', fontSize: 13 },

  storyTagline: { color: '#d4af37', fontSize: 18, fontWeight: 'bold', lineHeight: 30, marginBottom: 14 },
  storyP: { color: '#d8dee6', fontSize: 14, lineHeight: 25, marginBottom: 12 },
  storyLead: { color: '#ffffff', fontWeight: 'bold', fontSize: 15 },
  storyH: { color: '#d4af37', fontSize: 16, fontWeight: 'bold', marginTop: 8, marginBottom: 10 },
  storyLabel: { color: '#ffffff', fontWeight: 'bold' },
  verseBox: { backgroundColor: 'rgba(212, 175, 55, 0.10)', borderRadius: 12, borderWidth: 1, borderColor: '#d4af37', paddingVertical: 16, paddingHorizontal: 12, marginBottom: 14 },
  verse: { color: '#f0e0a0', fontSize: 20, lineHeight: 38, fontWeight: 'bold' },
  storyFooterName: { color: '#d4af37', fontSize: 15, fontWeight: 'bold', marginTop: 10 },
  storyFooterLine: { color: '#9fb0c3', fontSize: 12, marginTop: 4 },
  detailQuestion: { color: '#ffffff', fontSize: 15, fontWeight: 'bold', lineHeight: 24, marginVertical: 6 },
  whyRow: { flexDirection: 'row-reverse', alignItems: 'flex-start', marginBottom: 6 },
  whyDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#d4af37', marginTop: 9, marginHorizontal: 8 },
  footer: { alignItems: 'center', paddingVertical: 14 },
  closing: { color: '#d4af37', fontSize: 16, fontWeight: 'bold', letterSpacing: 1 },
  disclaimer: { color: '#7f8ea3', fontSize: 10.5, lineHeight: 17, marginTop: 8, paddingHorizontal: 12 },
});
