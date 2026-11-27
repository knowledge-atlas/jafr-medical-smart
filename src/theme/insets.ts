/**
 * هوامش النظام السفلية/العلوية (أزرار التنقل في أندرويد).
 * قيمة ثابتة وقت الإقلاع فلا تحتاج SafeAreaProvider، وتُستخدم خارج الملاحة
 * (التعريف والموافقة) وفي cardStyle لشاشات Stack.
 */
import { initialWindowMetrics } from 'react-native-safe-area-context';

export const BOTTOM_INSET: number = Math.round(initialWindowMetrics?.insets.bottom ?? 0);
export const TOP_INSET: number = Math.round(initialWindowMetrics?.insets.top ?? 0);
