import { addDoc, collection, limit, onSnapshot, orderBy, query, serverTimestamp, type Unsubscribe } from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { getFirebaseDb, getFirebaseStorage } from '../config/firebase';

export type SocialPost = {
  id: string;
  userId: string;
  authorName: string;
  caption: string;
  mediaUrl: string;
  mediaType: 'image' | 'video';
  createdAt: number;
};

export function subscribeToSocialFeed(onPosts: (posts: SocialPost[]) => void, onError: () => void): Unsubscribe {
  const postsQuery = query(collection(getFirebaseDb(), 'posts'), orderBy('createdAt', 'desc'), limit(50));
  return onSnapshot(postsQuery, (snapshot) => {
    onPosts(snapshot.docs.map((item) => {
      const data = item.data();
      return {
        id: item.id,
        userId: String(data.userId ?? ''),
        authorName: String(data.authorName ?? 'Gezgin'),
        caption: String(data.caption ?? ''),
        mediaUrl: String(data.mediaUrl ?? ''),
        mediaType: data.mediaType === 'video' ? 'video' : 'image',
        createdAt: typeof data.createdAt?.toMillis === 'function' ? data.createdAt.toMillis() : 0,
      };
    }));
  }, onError);
}

export async function createSocialPost(input: {
  uri: string;
  mimeType: string;
  mediaType: 'image' | 'video';
  caption: string;
  userId: string;
  authorName: string;
}) {
  const response = await fetch(input.uri);
  if (!response.ok) throw new Error('Seçilen medya okunamadı.');
  const blob = await response.blob();
  const extension = input.mediaType === 'video' ? 'mp4' : 'jpg';
  const storageRef = ref(getFirebaseStorage(), `posts/${input.userId}/${Date.now()}.${extension}`);
  await uploadBytes(storageRef, blob, { contentType: input.mimeType || (input.mediaType === 'video' ? 'video/mp4' : 'image/jpeg') });
  const mediaUrl = await getDownloadURL(storageRef);
  await addDoc(collection(getFirebaseDb(), 'posts'), {
    userId: input.userId,
    authorName: input.authorName,
    caption: input.caption.trim(),
    mediaUrl,
    mediaType: input.mediaType,
    createdAt: serverTimestamp(),
  });
}
