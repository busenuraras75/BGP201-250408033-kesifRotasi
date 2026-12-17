import { addDoc, collection, deleteDoc, doc, onSnapshot, serverTimestamp, updateDoc, type DocumentData, type Timestamp } from 'firebase/firestore';
import { getFirebaseDb } from '../config/firebase';
import type { Place } from '../types';

export type PlannedPlace = Place & { completed: boolean; createdAt?: Timestamp };

function placesCollection(userId: string) { return collection(getFirebaseDb(), 'users', userId, 'plannedPlaces'); }

function readPlannedPlace(snapshotId: string, data: DocumentData): PlannedPlace | null {
  if (typeof data.name !== 'string' || typeof data.cityName !== 'string' || typeof data.category !== 'string' || typeof data.summary !== 'string' || typeof data.description !== 'string' || typeof data.icon !== 'string') return null;
  return { id: snapshotId, name: data.name, cityName: data.cityName, category: data.category, summary: data.summary, description: data.description, icon: data.icon, completed: data.completed === true, ...(data.createdAt ? { createdAt: data.createdAt as Timestamp } : {}) };
}

export function subscribeToPlannedPlaces(userId: string, callback: (places: PlannedPlace[]) => void) {
  return onSnapshot(placesCollection(userId), (snapshot) => {
    const places = snapshot.docs.map((item) => readPlannedPlace(item.id, item.data())).filter((place): place is PlannedPlace => place !== null).sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0));
    callback(places);
  });
}

export async function addPlannedPlaceToFirestore(userId: string, place: Place) {
  await addDoc(placesCollection(userId), { name: place.name, cityName: place.cityName, category: place.category, summary: place.summary, description: place.description, icon: place.icon, completed: false, createdAt: serverTimestamp() });
}

export function updatePlannedPlace(userId: string, placeId: string, completed: boolean) { return updateDoc(doc(getFirebaseDb(), 'users', userId, 'plannedPlaces', placeId), { completed }); }
export function deletePlannedPlace(userId: string, placeId: string) { return deleteDoc(doc(getFirebaseDb(), 'users', userId, 'plannedPlaces', placeId)); }
