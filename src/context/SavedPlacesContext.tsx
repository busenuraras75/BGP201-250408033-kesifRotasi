import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { isFirebaseConfigured } from '../config/firebase';
import { useAuth } from './AuthContext';
import { addPlannedPlaceToFirestore, deletePlannedPlace, subscribeToPlannedPlaces, updatePlannedPlace, type PlannedPlace } from '../services/plannedPlacesApi';
import type { Place } from '../types';

type SavedPlacesContextValue = {
  plannedPlaces: PlannedPlace[];
  favoritePlaces: Place[];
  placePhotos: Record<string, string>;
  isSyncing: boolean;
  addPlannedPlace: (place: Place) => Promise<void>;
  toggleCompleted: (place: PlannedPlace) => Promise<void>;
  removePlannedPlace: (placeId: string) => Promise<void>;
  isFavorite: (placeId: string) => boolean;
  toggleFavorite: (place: Place) => void;
  savePlacePhoto: (placeId: string, photoUri: string) => void;
};

const SavedPlacesContext = createContext<SavedPlacesContextValue | null>(null);

export function SavedPlacesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [plannedPlaces, setPlannedPlaces] = useState<PlannedPlace[]>([]);
  const [favoritePlaces, setFavoritePlaces] = useState<Place[]>([]);
  const [placePhotos, setPlacePhotos] = useState<Record<string, string>>({});
  const [isSyncing, setIsSyncing] = useState(false);
  const favoriteKey = `kesif-rotasi:favorites:${user?.uid ?? 'guest'}`;
  const loadedFavoriteKey = useRef<string | null>(null);
  const loadedPhotoKey = useRef<string | null>(null);

  useEffect(() => {
    setPlannedPlaces([]);
    if (!isFirebaseConfigured || !user) return undefined;
    setIsSyncing(true);
    return subscribeToPlannedPlaces(user.uid, (places) => {
      setPlannedPlaces(places);
      setIsSyncing(false);
    });
  }, [user]);

  useEffect(() => {
    let isActive = true;
    loadedFavoriteKey.current = null;
    setFavoritePlaces([]);

    AsyncStorage.getItem(favoriteKey)
      .then((value) => {
        if (!isActive) return;
        if (value) {
          try {
            const parsed: unknown = JSON.parse(value);
            if (Array.isArray(parsed)) {
              setFavoritePlaces(parsed.filter((item): item is Place => isPlace(item)));
            }
          } catch {
            setFavoritePlaces([]);
          }
        }
        loadedFavoriteKey.current = favoriteKey;
      })
      .catch(() => {
        if (isActive) loadedFavoriteKey.current = favoriteKey;
      });

    return () => { isActive = false; };
  }, [favoriteKey]);

  useEffect(() => {
    if (loadedFavoriteKey.current !== favoriteKey) return;
    void AsyncStorage.setItem(favoriteKey, JSON.stringify(favoritePlaces));
  }, [favoriteKey, favoritePlaces]);

  const photoKey = `kesif-rotasi:photos:${user?.uid ?? 'guest'}`;

  useEffect(() => {
    let isActive = true;
    loadedPhotoKey.current = null;
    setPlacePhotos({});
    AsyncStorage.getItem(photoKey)
      .then((value) => {
        if (!isActive) return;
        if (value) {
          try {
            const parsed: unknown = JSON.parse(value);
            if (isPhotoMap(parsed)) setPlacePhotos(parsed);
          } catch {
            setPlacePhotos({});
          }
        }
        loadedPhotoKey.current = photoKey;
      })
      .catch(() => {
        if (isActive) loadedPhotoKey.current = photoKey;
      });
    return () => { isActive = false; };
  }, [photoKey]);

  useEffect(() => {
    if (loadedPhotoKey.current !== photoKey) return;
    void AsyncStorage.setItem(photoKey, JSON.stringify(placePhotos));
  }, [photoKey, placePhotos]);

  async function addPlannedPlace(place: Place) {
    if (!isFirebaseConfigured || !user) {
      setPlannedPlaces((currentPlaces) => [{ ...place, completed: false }, ...currentPlaces]);
      return;
    }
    setIsSyncing(true);
    try {
      await addPlannedPlaceToFirestore(user.uid, place);
    } finally {
      setIsSyncing(false);
    }
  }

  async function toggleCompleted(place: PlannedPlace) {
    const completed = !place.completed;
    if (!isFirebaseConfigured || !user) {
      setPlannedPlaces((currentPlaces) => currentPlaces.map((item) => item.id === place.id ? { ...item, completed } : item));
      return;
    }
    await updatePlannedPlace(user.uid, place.id, completed);
  }

  async function removePlannedPlace(placeId: string) {
    if (!isFirebaseConfigured || !user) {
      setPlannedPlaces((currentPlaces) => currentPlaces.filter((item) => item.id !== placeId));
      return;
    }
    await deletePlannedPlace(user.uid, placeId);
  }

  function isFavorite(placeId: string) {
    return favoritePlaces.some((place) => place.id === placeId);
  }

  function toggleFavorite(place: Place) {
    setFavoritePlaces((currentPlaces) => {
      if (currentPlaces.some((item) => item.id === place.id)) {
        return currentPlaces.filter((item) => item.id !== place.id);
      }
      return [place, ...currentPlaces];
    });
  }

  function savePlacePhoto(placeId: string, photoUri: string) {
    setPlacePhotos((currentPhotos) => ({ ...currentPhotos, [placeId]: photoUri }));
  }

  return <SavedPlacesContext.Provider value={{ plannedPlaces, favoritePlaces, placePhotos, isSyncing, addPlannedPlace, toggleCompleted, removePlannedPlace, isFavorite, toggleFavorite, savePlacePhoto }}>{children}</SavedPlacesContext.Provider>;
}

function isPlace(value: unknown): value is Place {
  if (typeof value !== 'object' || value === null) return false;
  const place = value as Partial<Place>;
  return [place.id, place.name, place.cityName, place.category, place.summary, place.description, place.icon]
    .every((field) => typeof field === 'string');
}

function isPhotoMap(value: unknown): value is Record<string, string> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  return Object.values(value).every((item) => typeof item === 'string');
}

export function useSavedPlaces() {
  const context = useContext(SavedPlacesContext);
  if (!context) throw new Error('useSavedPlaces, SavedPlacesProvider içinde kullanılmalı.');
  return context;
}
