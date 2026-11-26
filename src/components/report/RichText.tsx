import React from 'react';
import { Text, StyleProp, TextStyle } from 'react-native';
import { parseInline } from '../../utils/markdownParser';
import { humanizeIds } from '../../utils/displayText';

const RLM = '\u200F';
const LRM = '\u200E';

const boldStyle: TextStyle = { fontWeight: 'bold', color: '#ffffff' };
const italicStyle: TextStyle = { fontStyle: 'italic' };
const codeStyle: TextStyle = { backgroundColor: '#1a3b5d', color: '#d4af37', fontFamily: 'monospace' };

/** نص بتنسيق مضمَّن (غامق/مائل/كود) مع اتجاه صريح. لا تظهر علامات ** أبداً. */
export const RichText = React.memo(function RichText({
  text,
  style,
  rtl = true,
}: {
  text: string;
  style?: StyleProp<TextStyle>;
  rtl?: boolean;
}) {
  const tokens = parseInline(humanizeIds(text));
  return (
    <Text style={style}>
      {rtl ? RLM : LRM}
      {tokens.map((tk, i) => {
        if (tk.t === 'bold') return <Text key={i} style={boldStyle}>{tk.v}</Text>;
        if (tk.t === 'italic') return <Text key={i} style={italicStyle}>{tk.v}</Text>;
        if (tk.t === 'code') return <Text key={i} style={codeStyle}>{tk.v}</Text>;
        return <React.Fragment key={i}>{tk.v}</React.Fragment>;
      })}
    </Text>
  );
});

export default RichText;
