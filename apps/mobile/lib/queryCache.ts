import { Platform } from 'react-native';

import * as FileSystem from 'expo-file-system/legacy';

export type CachedEntry<T> = {
  savedAt: number;
  data: T;
};

const WEB_PREFIX = 'rebas-cache:';
const NATIVE_DIR = `${FileSystem.documentDirectory}query-cache/`;

export function buildCacheKey(namespace: string, raw: string): string {
  let hash = 2166136261;
  for (let i = 0; i < raw.length; i++) {
    hash ^= raw.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `${namespace}:${(hash >>> 0).toString(36)}`;
}

async function webRead<T>(key: string): Promise<CachedEntry<T> | null> {
  try {
    const raw = localStorage.getItem(WEB_PREFIX + key);
    return raw ? (JSON.parse(raw) as CachedEntry<T>) : null;
  } catch {
    return null;
  }
}

async function webWrite<T>(key: string, entry: CachedEntry<T>): Promise<void> {
  try {
    localStorage.setItem(WEB_PREFIX + key, JSON.stringify(entry));
  } catch {}
}

async function nativeRead<T>(key: string): Promise<CachedEntry<T> | null> {
  try {
    const uri = `${NATIVE_DIR}${encodeURIComponent(key)}.json`;
    const info = await FileSystem.getInfoAsync(uri);
    if (!info.exists) return null;
    const raw = await FileSystem.readAsStringAsync(uri);
    return JSON.parse(raw) as CachedEntry<T>;
  } catch {
    return null;
  }
}

async function nativeWrite<T>(key: string, entry: CachedEntry<T>): Promise<void> {
  try {
    await FileSystem.makeDirectoryAsync(NATIVE_DIR, { intermediates: true });
    const uri = `${NATIVE_DIR}${encodeURIComponent(key)}.json`;
    await FileSystem.writeAsStringAsync(uri, JSON.stringify(entry));
  } catch {}
}

export async function readCache<T>(key: string): Promise<CachedEntry<T> | null> {
  return Platform.OS === 'web' ? webRead<T>(key) : nativeRead<T>(key);
}

export async function writeCache<T>(key: string, data: T): Promise<void> {
  const entry: CachedEntry<T> = { savedAt: Date.now(), data };
  if (Platform.OS === 'web') {
    await webWrite(key, entry);
  } else {
    await nativeWrite(key, entry);
  }
}
