import { Tabs, type BottomTabBarProps } from 'expo-router/tabs';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { C, F } from '@/brand/theme';
import { Icon, type IconName } from '@/components/Icon';
import { Press, Txt } from '@/components/ui';
import { useApp } from '@/lib/store';

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: C.night } }} tabBar={(props) => <TabBar {...props} />}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="atlas" />
      <Tabs.Screen name="agent" />
      <Tabs.Screen name="progress" />
    </Tabs>
  );
}

function TabBar({ state, navigateToTab }: BottomTabBarProps) {
  const { t } = useApp();
  const insets = useSafeAreaInsets();
  const items: Record<string, [IconName, string]> = {
    index: ['today', t.tabToday],
    atlas: ['atlas', t.tabAtlas],
    agent: ['agent', t.tabAgent],
    progress: ['progress', t.tabProgress],
  };
  return (
    <View style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 12) }]}>
      <View style={styles.bar}>
        {state.routes.map((route, i) => {
          const focused = state.index === i;
          const [icon, label] = items[route.name] ?? ['today', route.name];
          const agent = route.name === 'agent';
          return (
            <Press key={route.key} onPress={() => !focused && navigateToTab(route.key)} style={styles.item} outer={{ flex: 1 }} scaleTo={0.88}>
              <View style={[styles.iconWrap, agent && styles.agent, focused && !agent && styles.iconOn]}>
                <Icon name={icon} color={agent ? C.night : focused ? C.citrusHi : C.mute} size={22} />
              </View>
              <Txt style={[styles.label, focused && { color: C.ink }]}>{label}</Txt>
            </Press>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 14 },
  bar: { flexDirection: 'row', backgroundColor: 'rgba(9,44,34,0.97)', borderRadius: 30, paddingVertical: 8, borderWidth: 1, borderColor: C.line, shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 20, shadowOffset: { width: 0, height: 8 } },
  item: { flex: 1, alignItems: 'center', gap: 2 },
  iconWrap: { width: 46, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  iconOn: { backgroundColor: 'rgba(255,181,71,0.14)' },
  agent: { backgroundColor: C.citrus },
  label: { fontFamily: F.semi, fontSize: 11, color: C.mute },
});
