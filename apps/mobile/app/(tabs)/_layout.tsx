import { SymbolView } from 'expo-symbols';
import { Tabs } from 'expo-router';

import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { useI18n } from '@/components/I18nContext';
import { colors as dsColors, fonts } from '@/constants/Theme';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const { t } = useI18n();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme].tint,
        tabBarInactiveTintColor: dsColors.terrain,
        headerShown: false,
        sceneStyle: { flex: 1, backgroundColor: Colors[colorScheme].background },
        tabBarStyle: {
          backgroundColor: colorScheme === 'dark' ? dsColors.olive : dsColors.white,
          borderTopColor: colorScheme === 'dark' ? dsColors.terrain : dsColors.ice,
          borderTopWidth: 1,
          height: 72,
          paddingBottom: 12,
        },
        tabBarLabelStyle: {
          fontFamily: fonts.mono,
          fontSize: 10,
          textTransform: 'uppercase',
          letterSpacing: 0.08,
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: t('tabRides'),
          tabBarIcon: ({ color }) => (
            <SymbolView
              name={{
                ios: 'calendar',
                android: 'calendar_today',
                web: 'calendar_today',
              }}
              tintColor={color}
              size={28}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="trails"
        options={{
          title: t('tabTrails'),
          tabBarIcon: ({ color }) => (
            <SymbolView
              name={{
                ios: 'map',
                android: 'map',
                web: 'map',
              }}
              tintColor={color}
              size={28}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="more"
        options={{
          title: t('tabMore'),
          tabBarIcon: ({ color }) => (
            <SymbolView
              name={{
                ios: 'ellipsis.circle',
                android: 'more_horiz',
                web: 'more_horiz',
              }}
              tintColor={color}
              size={28}
            />
          ),
        }}
      />
    </Tabs>
  );
}
