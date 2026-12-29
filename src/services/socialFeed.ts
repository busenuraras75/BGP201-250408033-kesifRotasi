import AsyncStorage from '@react-native-async-storage/async-storage';
import { File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

const STORAGE_KEY = 'kesif-rotasi:local-feed:v1';
const MAX_POSTS = 50;
const WEB_DB_NAME = 'kesif-rotasi-local-feed';
const WEB_STORE_NAME = 'posts';

export type SocialPost = {
  id: string;
  authorName: string;
  caption: string;
  mediaUrl: string;
  mediaType: 'image' | 'video';
  createdAt: number;
};

type Listener = (posts: SocialPost[]) => void;
const listeners = new Set<Listener>();
const webMediaUrls = new Map<string, string>();

type WebPostRecord = { post: Omit<SocialPost, 'mediaUrl'>; blob: Blob };

function openWebDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(WEB_DB_NAME, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(WEB_STORE_NAME)) request.result.createObjectStore(WEB_STORE_NAME, { keyPath: 'post.id' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Yerel medya deposu açılamadı.'));
  });
}

async function readWebPosts(): Promise<SocialPost[]> {
  const database = await openWebDatabase();
  const records = await new Promise<WebPostRecord[]>((resolve, reject) => {
    const request = database.transaction(WEB_STORE_NAME, 'readonly').objectStore(WEB_STORE_NAME).getAll();
    request.onsuccess = () => resolve(request.result as WebPostRecord[]);
    request.onerror = () => reject(request.error ?? new Error('Yerel akış okunamadı.'));
  });
  return records.map(({ post, blob }) => {
    let mediaUrl = webMediaUrls.get(post.id);
    if (!mediaUrl) {
      mediaUrl = URL.createObjectURL(blob);
      webMediaUrls.set(post.id, mediaUrl);
    }
    return { ...post, mediaUrl };
  }).sort((left, right) => right.createdAt - left.createdAt);
}

async function readPosts(): Promise<SocialPost[]> {
  if (Platform.OS === 'web') return readWebPosts();
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  const value: unknown = JSON.parse(raw);
  if (!Array.isArray(value)) return [];
  return value.filter(isSocialPost);
}

function isSocialPost(value: unknown): value is SocialPost {
  if (typeof value !== 'object' || value === null) return false;
  const post = value as Partial<SocialPost>;
  return typeof post.id === 'string' && typeof post.authorName === 'string' &&
    typeof post.caption === 'string' && typeof post.mediaUrl === 'string' &&
    (post.mediaType === 'image' || post.mediaType === 'video') &&
    typeof post.createdAt === 'number';
}

function notify(posts: SocialPost[]) {
  listeners.forEach((listener) => listener(posts));
}

export function subscribeToSocialFeed(onPosts: Listener, onError: () => void): () => void {
  listeners.add(onPosts);
  let active = true;
  void readPosts().then((posts) => {
    if (active) onPosts(posts);
  }).catch(() => {
    if (active) onError();
  });
  return () => {
    active = false;
    listeners.delete(onPosts);
  };
}

export async function createSocialPost(input: {
  uri: string;
  fileName?: string | null;
  mediaType: 'image' | 'video';
  caption: string;
}) {
  const id = `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const extension = input.fileName?.match(/\.([a-zA-Z0-9]{1,8})$/)?.[1]?.toLowerCase() || (input.mediaType === 'video' ? 'mp4' : 'jpg');
  let mediaUrl = input.uri;
  let webBlob: Blob | undefined;
  if (Platform.OS === 'web') {
    const response = await fetch(input.uri);
    if (!response.ok) throw new Error('Seçilen medya okunamadı.');
    webBlob = await response.blob();
    mediaUrl = '';
  } else {
    const destination = new File(Paths.document, `feed-${id}.${extension}`);
    await new File(input.uri).copy(destination);
    mediaUrl = destination.uri;
  }

  const posts = await readPosts();
  const nextPosts: SocialPost[] = [{
    id,
    authorName: 'Ben',
    caption: input.caption.trim(),
    mediaUrl,
    mediaType: input.mediaType,
    createdAt: Date.now(),
  }, ...posts].slice(0, MAX_POSTS);
  if (Platform.OS === 'web' && webBlob) {
    const database = await openWebDatabase();
    const transaction = database.transaction(WEB_STORE_NAME, 'readwrite');
    const store = transaction.objectStore(WEB_STORE_NAME);
    const newestPost = nextPosts[0];
    store.put({
      post: { id: newestPost.id, authorName: newestPost.authorName, caption: newestPost.caption, mediaType: newestPost.mediaType, createdAt: newestPost.createdAt },
      blob: webBlob,
    } satisfies WebPostRecord);
    const removedPosts = posts.filter((post) => !nextPosts.some((nextPost) => nextPost.id === post.id));
    removedPosts.forEach((post) => store.delete(post.id));
    await new Promise<void>((resolve, reject) => {
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error ?? new Error('Gönderi yerel olarak kaydedilemedi.'));
      transaction.onabort = () => reject(transaction.error ?? new Error('Gönderi yerel olarak kaydedilemedi.'));
    });
    removedPosts.forEach((post) => {
      const oldUrl = webMediaUrls.get(post.id);
      if (oldUrl) URL.revokeObjectURL(oldUrl);
      webMediaUrls.delete(post.id);
    });
  } else {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(nextPosts));
  }
  const retainedIds = new Set(nextPosts.map((post) => post.id));
  if (Platform.OS !== 'web') {
    await Promise.all(posts.filter((post) => !retainedIds.has(post.id) && post.mediaUrl.startsWith(Paths.document.uri))
      .map(async (post) => {
        try { await new File(post.mediaUrl).delete(); } catch { /* Ignore already removed media files. */ }
      }));
  }
  notify(Platform.OS === 'web' ? await readWebPosts() : nextPosts);
}
