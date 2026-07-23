import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';
import { supabase } from './supabase';

export interface PickedAvatar {
  uri: string;
  base64?: string | null;
  mimeType?: string | null;
}

/** Raised when the user denies photo-library access on a native platform. */
export const AVATAR_PERMISSION_DENIED = 'avatar-permission-denied';

/**
 * Open the system photo library and return the chosen image, or null if the
 * user cancels. Works on web, iOS and Android. Throws AVATAR_PERMISSION_DENIED
 * when native permission is refused.
 */
export async function pickAvatarImage(): Promise<PickedAvatar | null> {
  if (Platform.OS !== 'web') {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) throw new Error(AVATAR_PERMISSION_DENIED);
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.7,
    base64: true,
  });

  if (result.canceled || result.assets.length === 0) return null;
  const asset = result.assets[0];
  return { uri: asset.uri, base64: asset.base64, mimeType: asset.mimeType };
}

// --- base64 → bytes (dependency-free, works on native and web) ------------
const B64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const B64_LOOKUP = new Uint8Array(256);
for (let i = 0; i < B64_CHARS.length; i += 1) {
  B64_LOOKUP[B64_CHARS.charCodeAt(i)] = i;
}

function decodeBase64(input: string): Uint8Array {
  const str = input.replace(/[^A-Za-z0-9+/=]/g, '');
  let byteLength = Math.floor((str.length * 3) / 4);
  if (str.endsWith('==')) byteLength -= 2;
  else if (str.endsWith('=')) byteLength -= 1;

  const bytes = new Uint8Array(byteLength);
  let p = 0;
  for (let i = 0; i < str.length; i += 4) {
    const e0 = B64_LOOKUP[str.charCodeAt(i)];
    const e1 = B64_LOOKUP[str.charCodeAt(i + 1)];
    const e2 = B64_LOOKUP[str.charCodeAt(i + 2)];
    const e3 = B64_LOOKUP[str.charCodeAt(i + 3)];
    if (p < byteLength) bytes[p++] = (e0 << 2) | (e1 >> 4);
    if (p < byteLength) bytes[p++] = ((e1 & 15) << 4) | (e2 >> 2);
    if (p < byteLength) bytes[p++] = ((e2 & 3) << 6) | (e3 & 63);
  }
  return bytes;
}

function fileMeta(mimeType?: string | null, uri?: string): { ext: string; contentType: string } {
  const mime = (mimeType ?? '').toLowerCase();
  if (mime.includes('png')) return { ext: 'png', contentType: 'image/png' };
  if (mime.includes('webp')) return { ext: 'webp', contentType: 'image/webp' };
  if (mime.includes('jpeg') || mime.includes('jpg')) return { ext: 'jpg', contentType: 'image/jpeg' };

  const uriExt = uri?.split('?')[0].split('.').pop()?.toLowerCase();
  if (uriExt === 'png') return { ext: 'png', contentType: 'image/png' };
  if (uriExt === 'webp') return { ext: 'webp', contentType: 'image/webp' };
  return { ext: 'jpg', contentType: 'image/jpeg' };
}

async function toBytes(asset: PickedAvatar): Promise<Uint8Array> {
  if (asset.base64) return decodeBase64(asset.base64);
  const response = await fetch(asset.uri);
  return new Uint8Array(await response.arrayBuffer());
}

/**
 * Upload an avatar into the "avatars" bucket under the user's own folder and
 * return a cache-busted public URL. Storage RLS only permits writes to
 * "<userId>/…", so callers must pass the authenticated user's id.
 */
export async function uploadAvatar(userId: string, asset: PickedAvatar): Promise<string> {
  const { ext, contentType } = fileMeta(asset.mimeType, asset.uri);
  const path = `${userId}/avatar-${Date.now()}.${ext}`;
  const bytes = await toBytes(asset);

  const { error } = await supabase.storage.from('avatars').upload(path, bytes, {
    contentType,
    cacheControl: '3600',
    upsert: true,
  });
  if (error) throw error;

  const { data } = supabase.storage.from('avatars').getPublicUrl(path);
  return `${data.publicUrl}?v=${Date.now()}`;
}
