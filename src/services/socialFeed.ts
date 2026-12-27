import { addDoc, collection, limit, onSnapshot, orderBy, query, serverTimestamp, type Unsubscribe } from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { File } from 'expo-file-system';
import { Platform } from 'react-native';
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
  const file = Platform.OS === 'web' ? null : new File(input.uri);
  if (file && !file.exists) throw new Error('Selected media file is unavailable.');
  if (file?.size != null && file.size >= 100 * 1024 * 1024) throw new Error('Selected media must be smaller than 100 MB.');
  const data = file ?? await (async () => {
    const response = await fetch(input.uri);
    if (!response.ok) throw new Error('Selected media could not be read.');
    return response.blob();
  })();
  const extension = input.mediaType === 'video' ? 'mp4' : 'jpg';
  const storageRef = ref(getFirebaseStorage(), `posts/${input.userId}/${Date.now()}.${extension}`);
  await uploadBytes(storageRef, data, { contentType: input.mimeType || (input.mediaType === 'video' ? 'video/mp4' : 'image/jpeg') });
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
