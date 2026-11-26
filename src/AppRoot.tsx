import React from 'react';
import { View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import App from '../App';

/**
 * إطار آمن للنظام: على أندرويد 15+ (edge-to-edge) يرسم التطبيق خلف أزرار التنقل
 * فتختفي الأزرار والتبويبات السفلية. هنا نترك مساحة سفلية بقدر شريط النظام لكل الشاشات.
 */
function Frame({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  return <View style={{ flex: 1, backgroundColor: '#0f2438', paddingBottom: insets.bottom }}>{children}</View>;
}

export default function AppRoot() {
  return (
    <SafeAreaProvider>
      <Frame>
        <App />
      </Frame>
    </SafeAreaProvider>
  );
}
