import type { CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { Place } from '../types';

export type RootStackParamList = {
  MainTabs: undefined;
  Places: { cityName: string; latitude: number; longitude: number };
  ProvinceDirectory: undefined;
  PlaceDetail: Place;
  AddPlace: undefined;
};

export type TabParamList = {
  Explore: undefined;
  TripPlan: undefined;
  Favorites: undefined;
  Feed: undefined;
  Profile: undefined;
};

export type TabAndStackScreenProps<T extends keyof TabParamList> = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, T>,
  NativeStackScreenProps<RootStackParamList>
>;
