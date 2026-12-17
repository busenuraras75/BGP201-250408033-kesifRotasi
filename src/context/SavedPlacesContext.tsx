import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { isFirebaseConfigured } from '../config/firebase';
import { useAuth } from './AuthContext';
import { addPlannedPlaceToFirestore, deletePlannedPlace, subscribeToPlannedPlaces, updatePlannedPlace, type PlannedPlace } from '../services/plannedPlacesApi';
import type { Place } from '../types';

type SavedPlacesContextValue = {
  plannedPlaces: PlannedPlace[];
  isSyncing: boolean;
  addPlannedPlace: (place: Place) => Promise<void>;
  toggleCompleted: (place: PlannedPlace) => Promise<void>;
  removePlannedPlace: (placeId: string) => Promise<void>;
};

const SavedPlacesContext = createContext<SavedPlacesContextValue | null>(null);

export function SavedPlacesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [plannedPlaces, setPlannedPlaces] = useState<PlannedPlace[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    setPlannedPlaces([]);
    if (!isFirebaseConfigured || !user) return undefined;
    setIsSyncing(true);
    return subscribeToPlannedPlaces(user.uid, (places) => {
      setPlannedPlaces(places);
      setIsSyncing(false);
    });
  }, [user]);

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

  return <SavedPlacesContext.Provider value={{ plannedPlaces, isSyncing, addPlannedPlace, toggleCompleted, removePlannedPlace }}>{children}</SavedPlacesContext.Provider>;
}

export function useSavedPlaces() {
  const context = useContext(SavedPlacesContext);
  if (!context) throw new Error('useSavedPlaces, SavedPlacesProvider içinde kullanılmalı.');
  return context;
}
