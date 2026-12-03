import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import type { Place } from '../types';

type SavedPlacesContextValue = {
  plannedPlaces: Place[];
  addPlannedPlace: (place: Place) => void;
};

const SavedPlacesContext = createContext<SavedPlacesContextValue | null>(null);

type ProviderProps = {
  children: ReactNode;
};

export function SavedPlacesProvider({ children }: ProviderProps) {
  const [plannedPlaces, setPlannedPlaces] = useState<Place[]>([]);

  function addPlannedPlace(place: Place) {
    setPlannedPlaces((currentPlaces) => [place, ...currentPlaces]);
  }

  return (
    <SavedPlacesContext.Provider value={{ plannedPlaces, addPlannedPlace }}>
      {children}
    </SavedPlacesContext.Provider>
  );
}

export function useSavedPlaces() {
  const context = useContext(SavedPlacesContext);
  if (!context) {
    throw new Error('useSavedPlaces, SavedPlacesProvider içinde kullanılmalıdır.');
  }
  return context;
}
