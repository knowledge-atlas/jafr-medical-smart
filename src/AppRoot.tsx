import React from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import App from '../App';

/** غلاف التطبيق. الهوامش السفلية (أزرار النظام) تعالجها App.tsx وحدها فلا تُضاف هنا مرة ثانية. */
export default function AppRoot() {
  return (
    <SafeAreaProvider>
      <View style={{ flex: 1, backgroundColor: '#0f2438' }}>
        <App />
      </View>
    </SafeAreaProvider>
  );
}
