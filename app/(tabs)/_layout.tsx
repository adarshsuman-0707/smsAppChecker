import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';

import { HapticTab } from '@/components/HapticTab';
import { useTheme } from '@/src/design/tokens';

const icon = (name: React.ComponentProps<typeof MaterialCommunityIcons>['name']) =>
  ({ color }: { color: string }) => <MaterialCommunityIcons name={name} size={26} color={color} />;

export default function TabLayout() {
  const t = useTheme();
  return (
    <Tabs screenOptions={{
      headerShown: false, tabBarButton: HapticTab, tabBarActiveTintColor: t.primary, tabBarInactiveTintColor: t.muted,
      tabBarStyle: { backgroundColor: '#07122A', borderTopColor: t.border, height: 62, paddingBottom: 8, paddingTop: 6 },
      tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
    }}>
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: icon('shield-check') }} />
      <Tabs.Screen name="messages" options={{ title: 'Messages', tabBarIcon: icon('message-text') }} />
      <Tabs.Screen name="scan" options={{ title: 'Scan', tabBarIcon: icon('line-scan') }} />
      <Tabs.Screen name="learn" options={{ title: 'Learn', tabBarIcon: icon('school') }} />
      <Tabs.Screen name="settings" options={{ title: 'Settings', tabBarIcon: icon('cog') }} />
    </Tabs>
  );
}
