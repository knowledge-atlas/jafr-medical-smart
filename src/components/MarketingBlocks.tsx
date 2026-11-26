import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import {
  IDENTITY, HOOK, SUPPORT, CLOSING, FIELDS, FIELDS_TITLE, FIELDS_DISCLAIMER,
  AUDIENCE, pickDailyCuriosity,
} from '../content/marketing';

const rtl = { textAlign: 'right', writingDirection: 'rtl' } as const;

/** الهوية: الشعار الرئيسي + العبارة التشويقية (وسطر مساند اختياري) */
export const HeroTagline = React.memo(function HeroTagline({ showSupport = false }: { showSupport?: boolean }) {
  return (
    <View style={s.heroWrap}>
      <Text style={s.identity}>{IDENTITY}</Text>
      <Text style={s.hook}>{HOOK}</Text>
      {showSupport && <Text style={s.support}>{SUPPORT}</Text>}
    </View>
  );
});

/** المجالات الأربعة: بطاقات تتوسع عند اللمس */
export const FourFields = React.memo(function FourFields() {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <View style={s.section}>
      <Text style={s.sectionTitle}>{FIELDS_TITLE}</Text>
      <View style={s.grid}>
        {FIELDS.map((f) => {
          const active = open === f.id;
          return (
            <TouchableOpacity
              key={f.id}
              style={[s.fieldCard, active && s.fieldCardActive]}
              onPress={() => setOpen(active ? null : f.id)}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityState={{ expanded: active }}
              accessibilityLabel={`${f.ar}. ${f.tagline}`}
            >
              <Text style={s.fieldIcon}>{f.icon}</Text>
              <Text style={s.fieldAr}>{f.ar}</Text>
              <Text style={s.fieldEn}>{f.en}</Text>
              <Text style={s.fieldTagline}>{f.tagline}</Text>
              {active && (
                <View style={s.fieldMore}>
                  <Text style={s.fieldQuestion}>{f.question}</Text>
                  <Text style={s.fieldBlurb}>{f.blurb}</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
      <Text style={s.disclaimer}>{FIELDS_DISCLAIMER}</Text>
    </View>
  );
});

/** رسائل مخصصة: الأفراد / المؤسسات والمديرون */
export const AudienceSection = React.memo(function AudienceSection({ onCompare }: { onCompare?: () => void }) {
  const [id, setId] = useState<'individuals' | 'organizations'>('individuals');
  const msg = AUDIENCE.find((a) => a.id === id)!;
  return (
    <View style={s.section}>
      <View style={s.tabs}>
        {AUDIENCE.map((a) => (
          <TouchableOpacity
            key={a.id}
            style={[s.tab, id === a.id && s.tabActive]}
            onPress={() => setId(a.id)}
            accessibilityRole="button"
          >
            <Text style={[s.tabText, id === a.id && s.tabTextActive]}>{a.tab}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <View style={s.audienceCard}>
        <Text style={s.audienceHeadline}>{msg.headline}</Text>
        {msg.lines.map((l, i) => (
          <View key={i} style={s.lineRow}>
            <View style={s.dot} />
            <Text style={s.lineText}>{l}</Text>
          </View>
        ))}
        {msg.note && <Text style={s.note}>{msg.note}</Text>}
        {msg.cta && onCompare && (
          <TouchableOpacity style={s.cta} onPress={onCompare} accessibilityRole="button">
            <Text style={s.ctaText}>{msg.cta}</Text>
          </TouchableOpacity>
        )}
      </View>
      <Text style={s.closing}>{CLOSING}</Text>
    </View>
  );
});

/** سؤال اليوم: فضول خفيف يتبدل يومياً */
export const DailyCuriosity = React.memo(function DailyCuriosity() {
  return (
    <View style={s.curiosity}>
      <Text style={s.curiosityLabel}>✨ سؤال اليوم</Text>
      <Text style={s.curiosityText}>{pickDailyCuriosity()}</Text>
      <Text style={s.curiosityHint}>اكتب اسمًا في الأعلى وابدأ الاكتشاف.</Text>
    </View>
  );
});

const GOLD = '#d4af37';
const s = StyleSheet.create({
  heroWrap: { alignItems: 'center', marginTop: 6, paddingHorizontal: 8 },
  identity: { color: GOLD, fontSize: 17, fontWeight: 'bold', textAlign: 'center', writingDirection: 'rtl' },
  hook: { color: '#e8e8e8', fontSize: 14, marginTop: 6, textAlign: 'center', writingDirection: 'rtl' },
  support: { color: '#9fb0c3', fontSize: 12, marginTop: 6, textAlign: 'center', writingDirection: 'rtl' },

  section: { marginBottom: 20 },
  sectionTitle: { color: GOLD, fontSize: 16, fontWeight: 'bold', marginBottom: 10, ...rtl },

  grid: { flexDirection: 'row-reverse', flexWrap: 'wrap', justifyContent: 'space-between' },
  fieldCard: {
    width: '48.5%', backgroundColor: '#0f2438', borderRadius: 12, padding: 12, marginBottom: 10,
    borderWidth: 1, borderColor: '#1a3b5d', alignItems: 'flex-end',
  },
  fieldCardActive: { borderColor: GOLD, backgroundColor: '#12304a' },
  fieldIcon: { fontSize: 24, marginBottom: 4 },
  fieldAr: { color: GOLD, fontSize: 15, fontWeight: 'bold', ...rtl },
  fieldEn: { color: '#7f8ea3', fontSize: 11, marginBottom: 6, textAlign: 'right' },
  fieldTagline: { color: '#e8e8e8', fontSize: 12, lineHeight: 19, ...rtl },
  fieldMore: { marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: '#1a3b5d', alignSelf: 'stretch' },
  fieldQuestion: { color: '#f0e0a0', fontSize: 12, fontWeight: 'bold', marginBottom: 4, ...rtl },
  fieldBlurb: { color: '#b9c4d2', fontSize: 12, lineHeight: 19, ...rtl },
  disclaimer: { color: '#7f8ea3', fontSize: 11, lineHeight: 17, marginTop: 2, ...rtl },

  tabs: { flexDirection: 'row-reverse', backgroundColor: '#0f2438', borderRadius: 12, padding: 4, marginBottom: 10 },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 9, alignItems: 'center' },
  tabActive: { backgroundColor: GOLD },
  tabText: { color: '#b9c4d2', fontSize: 13, fontWeight: 'bold' },
  tabTextActive: { color: '#0a192f' },
  audienceCard: { backgroundColor: '#0f2438', borderRadius: 12, padding: 14, borderWidth: 1, borderColor: '#1a3b5d' },
  audienceHeadline: { color: GOLD, fontSize: 16, fontWeight: 'bold', marginBottom: 10, ...rtl },
  lineRow: { flexDirection: 'row-reverse', alignItems: 'flex-start', marginBottom: 8 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: GOLD, marginTop: 9, marginHorizontal: 8 },
  lineText: { flex: 1, color: '#e8e8e8', fontSize: 13, lineHeight: 22, ...rtl },
  note: { color: '#9fb0c3', fontSize: 12, lineHeight: 19, marginTop: 4, ...rtl },
  cta: { marginTop: 12, backgroundColor: '#1a3b5d', borderWidth: 1, borderColor: GOLD, borderRadius: 10, paddingVertical: 12, alignItems: 'center', minHeight: 46 },
  ctaText: { color: GOLD, fontWeight: 'bold', fontSize: 14 },
  closing: { color: '#7f8ea3', fontSize: 12, textAlign: 'center', marginTop: 12, writingDirection: 'rtl' },

  curiosity: { backgroundColor: '#12304a', borderRadius: 12, padding: 14, marginBottom: 16, borderWidth: 1, borderColor: GOLD },
  curiosityLabel: { color: GOLD, fontSize: 13, fontWeight: 'bold', marginBottom: 6, ...rtl },
  curiosityText: { color: '#ffffff', fontSize: 16, lineHeight: 26, fontWeight: 'bold', ...rtl },
  curiosityHint: { color: '#9fb0c3', fontSize: 12, marginTop: 6, ...rtl },
});
