import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useDirection } from './DirectionContext';
import { parseMarkdown } from './markdownParser';
import type { MdBlock } from './markdownParser';
import { humanizeIds } from './displayText';
import { polishReportText } from './textPolish';
import { RichText } from '../components/report/RichText';

/**
 * عارض ماركداون عربي موحّد لكل التقارير.
 * - يفسّر **غامق** و*مائل* و`كود` فعلياً (لا يعرض النجوم).
 * - الفاصل --- خط حقيقي، والعناوين بتدرّج واضح.
 * - الاتجاه صريح (row-reverse + textAlign) فلا يتأثر بإعدادات النظام.
 * - يخفي المعرّفات البرمجية مثل root_2 فيعرضها «الجذر 2».
 */
export const EnrichedMarkdownText = React.memo(function EnrichedMarkdownText({ markdown }: any) {
  const { isRTL } = useDirection();
  const blocks = useMemo(() => parseMarkdown(humanizeIds(polishReportText(markdown ?? ''))), [markdown]);
  if (!blocks.length) return null;

  const rowDir = isRTL ? ('row-reverse' as const) : ('row' as const);
  const dir = {
    textAlign: isRTL ? 'right' : 'left',
    writingDirection: isRTL ? 'rtl' : 'ltr',
  } as const;

  return (
    <View style={styles.container}>
      {blocks.map((b, i) => (
        <BlockView key={i} b={b} rowDir={rowDir} dir={dir} rtl={isRTL} />
      ))}
    </View>
  );
});

function BlockView({ b, rowDir, dir, rtl }: { b: MdBlock; rowDir: 'row' | 'row-reverse'; dir: any; rtl: boolean }) {
  switch (b.type) {
    case 'heading': {
      const style = b.level === 1 ? styles.h1 : b.level === 2 ? styles.h2 : b.level === 3 ? styles.h3 : styles.h4;
      return <RichText text={b.text} style={[style, dir]} rtl={rtl} />;
    }
    case 'paragraph':
      return <RichText text={b.text} style={[styles.paragraph, dir]} rtl={rtl} />;

    case 'bullets':
      return (
        <View style={styles.list}>
          {b.items.map((t, i) => (
            <View key={i} style={[styles.itemRow, { flexDirection: rowDir }]}>
              <View style={styles.dot} />
              <RichText text={t} style={[styles.itemText, dir]} rtl={rtl} />
            </View>
          ))}
        </View>
      );

    case 'numbered':
      return (
        <View style={styles.list}>
          {b.items.map((it, i) => (
            <View key={i} style={[styles.itemRow, { flexDirection: rowDir }]}>
              <Text style={styles.num}>{it.n}.</Text>
              <RichText text={it.text} style={[styles.itemText, dir]} rtl={rtl} />
            </View>
          ))}
        </View>
      );

    case 'quote':
      return (
        <View style={[styles.quote, { flexDirection: rowDir }]}>
          <View style={styles.quoteBar} />
          <RichText text={b.text} style={[styles.quoteText, dir]} rtl={rtl} />
        </View>
      );

    case 'table': {
      const cols = Math.max(b.headers.length, 1);
      const flexOf = (ci: number) => (cols === 2 ? (ci === 0 ? 1 : 2.5) : 1);
      return (
        <View style={styles.table}>
          <View style={[styles.tr, styles.thead, { flexDirection: rowDir }]}>
            {b.headers.map((h, ci) => (
              <View key={ci} style={[styles.td, { flex: flexOf(ci) }]}>
                <RichText text={h} style={[styles.thText, dir]} rtl={rtl} />
              </View>
            ))}
          </View>
          {b.rows.map((row, ri) => (
            <View key={ri} style={[styles.tr, ri % 2 === 1 && styles.trAlt, { flexDirection: rowDir }]}>
              {row.map((cell, ci) => (
                <View key={ci} style={[styles.td, { flex: flexOf(ci) }]}>
                  <RichText text={cell} style={[styles.tdText, dir]} rtl={rtl} />
                </View>
              ))}
            </View>
          ))}
        </View>
      );
    }

    case 'code':
      return (
        <View style={styles.codeBox}>
          <Text style={styles.codeText}>{b.text}</Text>
        </View>
      );

    case 'hr':
      return <View style={styles.hr} />;

    default:
      return null;
  }
}

const styles = StyleSheet.create({
  container: { width: '100%', paddingHorizontal: 6 },

  h1: { color: '#d4af37', fontSize: 24, fontWeight: 'bold', marginTop: 22, marginBottom: 12, borderBottomWidth: 2, borderBottomColor: '#d4af37', paddingBottom: 6 },
  h2: { color: '#d4af37', fontSize: 20, fontWeight: 'bold', marginTop: 20, marginBottom: 10 },
  h3: { color: '#f0e0a0', fontSize: 17, fontWeight: 'bold', marginTop: 16, marginBottom: 8 },
  h4: { color: '#e8e8e8', fontSize: 15, fontWeight: 'bold', marginTop: 12, marginBottom: 6 },

  paragraph: { color: '#e8e8e8', fontSize: 16, lineHeight: 29, marginBottom: 14 },

  list: { marginBottom: 12 },
  itemRow: { alignItems: 'flex-start', marginBottom: 8 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#d4af37', marginTop: 11, marginHorizontal: 8 },
  num: { color: '#d4af37', fontSize: 16, fontWeight: 'bold', lineHeight: 28, minWidth: 26, textAlign: 'center' },
  itemText: { flex: 1, color: '#e8e8e8', fontSize: 16, lineHeight: 28 },

  quote: { marginVertical: 10, backgroundColor: 'rgba(212, 175, 55, 0.08)', borderRadius: 8, overflow: 'hidden' },
  quoteBar: { width: 4, backgroundColor: '#d4af37' },
  quoteText: { flex: 1, color: '#e8e8e8', fontSize: 15, lineHeight: 26, padding: 12 },

  table: { borderWidth: 1, borderColor: '#2c5070', borderRadius: 8, marginVertical: 14, width: '100%', overflow: 'hidden' },
  tr: { borderBottomWidth: 1, borderBottomColor: '#2c5070' },
  trAlt: { backgroundColor: '#0f2438' },
  thead: { backgroundColor: '#1a3b5d' },
  td: { padding: 10, borderLeftWidth: 1, borderLeftColor: '#2c5070', justifyContent: 'center', minWidth: 0 },
  thText: { color: '#d4af37', fontWeight: 'bold', fontSize: 14 },
  tdText: { color: '#e8e8e8', fontSize: 14, lineHeight: 22 },

  codeBox: { backgroundColor: '#0f2438', borderRadius: 8, padding: 12, marginVertical: 8 },
  codeText: { color: '#e8e8e8', fontFamily: 'monospace', fontSize: 13, textAlign: 'left', writingDirection: 'ltr' },

  hr: { height: 1, backgroundColor: '#2c5070', marginVertical: 18 },
});
