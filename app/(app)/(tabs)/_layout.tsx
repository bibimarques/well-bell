import { Tabs } from 'expo-router/tabs';

import { TabBar } from '@/components';
import { useTheme } from '@/theme';

export const unstable_settings = { anchor: 'home' };

export default function AppLayout() {
  const { colors } = useTheme();
  return (
    <Tabs
      backBehavior="initialRoute"
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.background } }}
    >
      <Tabs.Screen name="home" />
      <Tabs.Screen name="methods" />
      <Tabs.Screen name="meditate" />
      <Tabs.Screen name="journal" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}
