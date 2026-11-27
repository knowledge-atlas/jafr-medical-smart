import 'react-native-gesture-handler';
import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, ActivityIndicator, StyleSheet, TouchableOpacity } from 'react-native';
import { NavigationContainer, useNavigation } from '@react-navigation/native';
import { DirectionProvider } from './src/utils/DirectionContext';
import { PremiumProvider, usePremium } from './src/context/PremiumContext';
import FreeRootScreen from './src/screens/FreeRootScreen';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useFonts } from 'expo-font';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { consentStorage } from './src/utils/consentStorage';
import { analytics } from './src/utils/analytics';
import { FLAGS } from './src/config/featureFlags';
import ComingSoonScreen from './src/screens/ComingSoonScreen';
import AboutScreen from './src/screens/AboutScreen';
import LegalScreen from './src/screens/LegalScreen';
import PaywallScreen from './src/screens/PaywallScreen';
import OwnerUnlockScreen from './src/screens/OwnerUnlockScreen';
import { importExternalToKB } from './src/kb/importers/externalImporters';
import { CAIRO_FONTS, applyGlobalFont } from './src/theme/typography';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BOTTOM_INSET } from './src/theme/insets';

import HomeScreen from './src/screens/HomeScreen';
import ReportScreen from './src/screens/ReportScreen';
import ReportChatScreen from './src/screens/ReportChatScreen';
import ProductPickerScreen from './src/screens/ProductPickerScreen';
import CompatibilityScreen from './src/screens/CompatibilityScreen';
import BrandScreen from './src/screens/BrandScreen';
import TemporalScreen from './src/screens/TemporalScreen';
import RemedyScreen from './src/screens/RemedyScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import SearchScreen from './src/screens/SearchScreen';
import EntityDetailScreen from './src/screens/EntityDetailScreen';
import AssistantScreen from './src/screens/AssistantScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import CompareScreen from './src/screens/CompareScreen';
import ConsentScreen from './src/screens/ConsentScreen';
import TraditionalReportScreen from './src/screens/TraditionalReportScreen';
import TraditionalTabScreen from './src/screens/TraditionalTabScreen';
import ReflectiveReportScreen from './src/screens/ReflectiveReportScreen';
import ErrorLogScreen from './src/screens/ErrorLogScreen';
import HealthScreen from './src/screens/HealthScreen';
import OnboardingScreen, { ONBOARDING_STORAGE_KEY } from './src/screens/OnboardingScreen';
import ExternalKnowledgeScreen from './src/screens/ExternalKnowledgeScreen';
import ImportExternalScreen from './src/screens/ImportExternalScreen';
import ErrorBoundary from './src/components/ErrorBoundary';

applyGlobalFont();

const log = (...a: any[]) => { if (__DEV__) console.log(...a); };

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();


function PremiumGuard({ children, title }: any) {
  const navigation = useNavigation<any>();
  const { isPremium } = usePremium();
  if (isPremium) return children;
  return (
    <View style={{ flex: 1, backgroundColor: '#0a192f', justifyContent: 'center', alignItems: 'center', padding: 20 }}>
      <Text style={{ fontSize: 60, marginBottom: 20 }}>🔒</Text>
      <Text style={{ color: '#d4af37', fontSize: 22, fontWeight: 'bold', marginBottom: 10, textAlign: 'center' }}>{title} مقفل</Text>
      <Text style={{ color: '#e8e8e8', fontSize: 16, textAlign: 'center', lineHeight: 26, marginBottom: 30 }}>
        لقد أتحنا لك "الجذر الحقيقي" مجاناً. للوصول إلى هذا التقرير، يرجى تفعيل العضوية.
      </Text>
      <TouchableOpacity style={{ backgroundColor: '#d4af37', paddingVertical: 15, paddingHorizontal: 40, borderRadius: 25 }} onPress={() => navigation.navigate('Paywall')}>
        <Text style={{ color: '#0a192f', fontWeight: 'bold', fontSize: 18 }}>اشترك الآن</Text>
      </TouchableOpacity>
    </View>
  );
}

const TAB_ICON = (name: any) => ({ color, size }: any) => <Ionicons name={name} size={size} color={color} />;

function MainTabs() {
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, BOTTOM_INSET);
  return (
    <Tab.Navigator
      initialRouteName="HomeTab"
      screenOptions={{
        headerStyle: { backgroundColor: '#1a3b5d' },
        headerTintColor: '#ffffff',
        headerTitleStyle: { fontWeight: 'bold' },
        headerTitleAlign: 'center',
        lazy: true,
        freezeOnBlur: true,
        animation: 'fade',
        tabBarStyle: {
          backgroundColor: '#0f2438',
          borderTopColor: '#1a3b5d',
          height: 64 + bottomInset,
          paddingBottom: 8 + bottomInset,
          paddingTop: 4,
          flexDirection: 'row-reverse',
        },
        tabBarItemStyle: { flexDirection: 'column' },
        tabBarActiveTintColor: '#d4af37',
        tabBarInactiveTintColor: '#7f8ea3',
        tabBarLabelStyle: { fontSize: 10, fontWeight: 'bold' },
      }}
    >
      <Tab.Screen name="HomeTab" component={HomeScreen} options={{ title: 'الرئيسية', tabBarIcon: TAB_ICON('home-outline') }} />
      <Tab.Screen name="AccountTab" component={PaywallScreen} options={{ title: 'الحساب', tabBarIcon: TAB_ICON('person-circle-outline') }} />
      <Tab.Screen name="ReflectionsTab" component={HistoryScreen} options={{ title: 'التأملات', tabBarIcon: TAB_ICON('sparkles-outline') }} />
      <Tab.Screen name="AboutTab" component={AboutScreen} options={{ title: 'حول', tabBarIcon: TAB_ICON('information-circle-outline') }} />
      <Tab.Screen name="LegalTab" component={LegalScreen} options={{ title: 'القانوني', tabBarIcon: TAB_ICON('document-text-outline') }} />
      <Tab.Screen name="SettingsTab" component={SettingsScreen} options={{ title: 'الإعدادات', tabBarIcon: TAB_ICON('settings-outline') }} />
    </Tab.Navigator>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({
    ...Ionicons.font,
    ...CAIRO_FONTS,
  });

  const [consented, setConsented] = useState<boolean | null>(null);
  const [showOnboarding, setShowOnboarding] = useState<boolean | null>(null);
  const [kbReady, setKbReady] = useState(false);

  // ═══ 1) فحص حالة الموافقة + بدء التهيئة الخفيفة ═══
  useEffect(() => {
    const bootstrap = async () => {
      const t0 = Date.now();
      log('⏱️ START bootstrap');

      await analytics.trackLaunch();
      const ob = await AsyncStorage.getItem(ONBOARDING_STORAGE_KEY);
      setShowOnboarding(ob !== 'true');
      const stored = await consentStorage.get();
      log(`⏱️ consent check: ${Date.now() - t0}ms`);
      setConsented(stored === 'accepted');

      // تحميل KB في الخلفية بعد تأخير بسيط
      setTimeout(async () => {
        const tKB = Date.now();
        try {
          const { KnowledgeBase, importAll } = await import('./src/kb');
          log(`⏱️ KB import: ${Date.now() - tKB}ms`);
          const tInit = Date.now();
          await KnowledgeBase.initialize();
          log(`⏱️ KB init: ${Date.now() - tInit}ms`);
          const stats = KnowledgeBase.stats();
          if (stats.totalEntities === 0) {
            const tImp = Date.now();
            await importAll();
            importExternalToKB(KnowledgeBase);
            log(`⏱️ KB importAll: ${Date.now() - tImp}ms`);
          }
          setKbReady(true);
          log(`⏱️ TOTAL KB: ${Date.now() - tKB}ms`);
        } catch (e) {
          console.warn('⚠️ KB load failed:', e);
          setKbReady(true);
        }
      }, 50);
    };

    bootstrap();
  }, []);

  const handleAccept = useCallback(async () => {
    await consentStorage.accept();
    setConsented(true);
  }, []);

  const handleDecline = useCallback(async () => {
    await consentStorage.decline();
    setConsented(false);
  }, []);

  if (showOnboarding === true) {
    return <OnboardingScreen onDone={() => setShowOnboarding(false)} />;
  }

  if (consented === null || showOnboarding === null) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#d4af37" />
        <Text style={styles.loadingText}>جارٍ التحميل...</Text>
      </View>
    );
  }

  if (consented === false) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0a1628', paddingBottom: BOTTOM_INSET }}>
        <ConsentScreen
          onAccept={handleAccept}
          onDecline={handleDecline}
        />
      </View>
    );
  }

  return (
    <ErrorBoundary>
      <PremiumProvider>
      <DirectionProvider>
      <NavigationContainer>
      <Stack.Navigator
        screenOptions={({ navigation }) => ({
          cardStyle: { paddingBottom: BOTTOM_INSET },
          headerStyle: { backgroundColor: '#1a3b5d' },
          headerTintColor: '#ffffff',
          headerTitleStyle: { fontWeight: 'bold' },
          headerTitleAlign: 'center',
          headerRight: () => (
            <TouchableOpacity
              onPress={() => navigation.navigate('Settings')}
              style={{ paddingHorizontal: 12 }}
            >
              <Ionicons name="settings-outline" size={22} color="#d4af37" />
            </TouchableOpacity>
          ),
        })}
      >
        <Stack.Screen name="Main" options={{ headerShown: false, cardStyle: { paddingBottom: 0 } }}>
          {() => <MainTabs />}
        </Stack.Screen>
        <Stack.Screen name="Report" options={{ title: 'التقرير' }}>
          {(props) => <PremiumGuard title="التقرير العميق"><ReportScreen {...props} /></PremiumGuard>}
        </Stack.Screen>
        <Stack.Screen name="Library" options={{ title: 'المكتبة' }}>
          {(props) => <PremiumGuard title="المكتبة"><SearchScreen {...props} /></PremiumGuard>}
        </Stack.Screen>
        <Stack.Screen name="ReportChat" component={ReportChatScreen} options={{ title: '✨ اسأل عن التقرير' }} />
        <Stack.Screen name="FreeRoot" component={FreeRootScreen} options={{ title: 'الجذر الحقيقي (مجاني)' }} />
        <Stack.Screen name="ProductPicker" options={{ title: 'اختر التقرير' }}>
          {(props) => <PremiumGuard title="اختر التقرير"><ProductPickerScreen {...props} /></PremiumGuard>}
        </Stack.Screen>
        <Stack.Screen name="Compatibility" options={{ title: 'التوافق' }}>
          {(props) => <PremiumGuard title="التوافق"><CompatibilityScreen {...props} /></PremiumGuard>}
        </Stack.Screen>
        <Stack.Screen name="Brand" options={{ title: 'القراءة التجارية' }}>
          {(props) => <PremiumGuard title="القراءة التجارية"><BrandScreen {...props} /></PremiumGuard>}
        </Stack.Screen>
        <Stack.Screen name="Temporal" options={{ title: 'التقويم الزمني' }}>
          {(props) => <PremiumGuard title="التقويم الزمني"><TemporalScreen {...props} /></PremiumGuard>}
        </Stack.Screen>
        <Stack.Screen name="Remedy" options={{ title: 'متتبع الالتزام' }}>
          {(props) => <PremiumGuard title="متتبع الالتزام"><RemedyScreen {...props} /></PremiumGuard>}
        </Stack.Screen>
        <Stack.Screen name="History" component={HistoryScreen} options={{ title: 'السجل' }} />
        <Stack.Screen name="Assistant" component={AssistantScreen} options={{ title: 'المساعد' }} />
        <Stack.Screen name="TraditionalTab" options={{ title: 'التقليدي' }}>
          {(props) => <PremiumGuard title="التقرير التقليدي"><TraditionalTabScreen {...props} /></PremiumGuard>}
        </Stack.Screen>
        <Stack.Screen name="Compare" options={{ title: 'المقارنة' }}>
          {(props) => <PremiumGuard title="المقارنة"><CompareScreen {...props} /></PremiumGuard>}
        </Stack.Screen>
        <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'الإعدادات' }} />
        <Stack.Screen name="EntityDetail" component={EntityDetailScreen} options={{ title: 'تفاصيل الكيان' }} />
        <Stack.Screen name="TraditionalReport" options={{ title: '📜 التقرير التقليدي' }}>
          {(props) => <PremiumGuard title="التقرير التقليدي الشامل"><TraditionalReportScreen {...props} /></PremiumGuard>}
        </Stack.Screen>
        <Stack.Screen name="ReflectiveReport" options={{ title: '🧠 الملف النفسي' }}>
          {(props) => <PremiumGuard title="الملف النفسي"><ReflectiveReportScreen {...props} /></PremiumGuard>}
        </Stack.Screen>
        <Stack.Screen name="ErrorLog" component={ErrorLogScreen} options={{ title: '🔴 سجل الأخطاء' }} />
        <Stack.Screen name="Health" component={HealthScreen} options={{ title: '📊 صحة التطبيق' }} />
        <Stack.Screen name="ExternalKnowledge" component={ExternalKnowledgeScreen} options={{ title: '📚 المعرفة الخارجية' }} />
        <Stack.Screen name="ComingSoon" component={ComingSoonScreen} options={{ title: '🔮 قريباً' }} />
        <Stack.Screen name="About" component={AboutScreen} options={{ title: 'عن التطبيق' }} />
        <Stack.Screen name="Legal" component={LegalScreen} options={{ title: 'وثائق قانونية' }} />
        <Stack.Screen name="OwnerUnlock" component={OwnerUnlockScreen} options={{ title: 'فتح المالك' }} />
        <Stack.Screen name="Paywall" component={PaywallScreen} options={{ title: 'التجربة المجانية' }} />
        <Stack.Screen name="ImportExternal" component={ImportExternalScreen} options={{ title: '📥 استيراد ملف' }} />
      </Stack.Navigator>
      </NavigationContainer>
      </DirectionProvider>
      </PremiumProvider>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0a1628' },
  loadingText: { color: '#d4af37', fontSize: 14, marginTop: 12, fontWeight: 'bold' },
});
