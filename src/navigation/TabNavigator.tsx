import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';
import { COLORS } from '../constants/theme';
import FavoritesScreen from '../screens/FavoritesScreen';
import FeedScreen from '../screens/FeedScreen';
import HomeScreen from '../screens/HomeScreen';
import ProfileScreen from '../screens/ProfileScreen';
import TripPlanScreen from '../screens/TripPlanScreen';
import type { TabParamList } from './types';

const Tab = createBottomTabNavigator<TabParamList>();

const TAB_ICONS: Record<keyof TabParamList, string> = {
  Feed: '📷',
  Explore: '🧭',
  TripPlan: '🗺️',
  Favorites: '♡',
  Profile: '👤',
};

export default function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.muted,
        tabBarStyle: {
          height: 66,
          paddingTop: 7,
          paddingBottom: 7,
          borderTopColor: COLORS.border,
          backgroundColor: COLORS.surface,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarIcon: ({ size }) => <Text style={{ fontSize: size }}>{TAB_ICONS[route.name]}</Text>,
      })}
    >
      <Tab.Screen name="Explore" component={HomeScreen} options={{ tabBarLabel: 'Keşfet' }} />
      <Tab.Screen name="TripPlan" component={TripPlanScreen} options={{ tabBarLabel: 'Planım' }} />
      <Tab.Screen name="Favorites" component={FavoritesScreen} options={{ tabBarLabel: 'Favoriler' }} />
      <Tab.Screen name="Feed" component={FeedScreen} options={{ tabBarLabel: 'Akış' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ tabBarLabel: 'Profil' }} />
    </Tab.Navigator>
  );
}
