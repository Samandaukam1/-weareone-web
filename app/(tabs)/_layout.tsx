import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { uz } from '@/constants/strings';
import { useAppTheme } from '@/store/ThemeContext';

type IconName = keyof typeof Ionicons.glyphMap;

function tabIcon(focused: IconName, unfocused: IconName) {
  return ({ color, focused: isFocused }: { color: string; focused: boolean }) => (
    <Ionicons name={isFocused ? focused : unfocused} size={22} color={color} />
  );
}

export default function TabsLayout() {
  const { colors } = useAppTheme();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopWidth: StyleSheetHairline,
          borderTopColor: colors.divider,
          elevation: 0,
          shadowOpacity: 0,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '500',
        },
        tabBarItemStyle: {
          paddingVertical: 2,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: uz.tabs.home, tabBarIcon: tabIcon('home', 'home-outline') }}
      />
      <Tabs.Screen
        name="communities"
        options={{ title: uz.tabs.communities, tabBarIcon: tabIcon('people', 'people-outline') }}
      />
      <Tabs.Screen
        name="listings"
        options={{ title: uz.tabs.listings, tabBarIcon: tabIcon('pricetags', 'pricetags-outline') }}
      />
      <Tabs.Screen
        name="messages"
        options={{ title: uz.messages.title, tabBarIcon: tabIcon('chatbubbles', 'chatbubbles-outline') }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: uz.tabs.profile, tabBarIcon: tabIcon('person-circle', 'person-circle-outline') }}
      />
      {/* People directory stays reachable from search/quick actions, not the bar. */}
      <Tabs.Screen name="people" options={{ href: null }} />
    </Tabs>
  );
}

const StyleSheetHairline = 1;
