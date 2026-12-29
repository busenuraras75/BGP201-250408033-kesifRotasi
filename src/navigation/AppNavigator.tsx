import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { COLORS } from '../constants/theme';
import AddPlaceScreen from '../screens/AddPlaceScreen';
import PlaceDetailScreen from '../screens/PlaceDetailScreen';
import PlacesScreen from '../screens/PlacesScreen';
import ProvinceDirectoryScreen from '../screens/ProvinceDirectoryScreen';
import type { RootStackParamList } from './types';
import TabNavigator from './TabNavigator';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: COLORS.background },
          headerTintColor: COLORS.primaryDark,
          headerTitleStyle: { fontWeight: '700' },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: COLORS.background },
        }}
      >
        <Stack.Screen name="MainTabs" component={TabNavigator} options={{ headerShown: false }} />
        <Stack.Screen
          name="Places"
          component={PlacesScreen}
          options={({ route }) => ({ title: route.params.cityName })}
        />
        <Stack.Screen name="ProvinceDirectory" component={ProvinceDirectoryScreen} options={{ title: '81 ilin rehberi' }} />
        <Stack.Screen
          name="PlaceDetail"
          component={PlaceDetailScreen}
          options={({ route }) => ({ title: route.params.name })}
        />
        <Stack.Screen name="AddPlace" component={AddPlaceScreen} options={{ title: 'Yeni yer ekle' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
