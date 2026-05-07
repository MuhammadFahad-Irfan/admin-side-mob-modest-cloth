import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

/**
 * Cross-platform secure storage for the admin JWT.
 *
 * - Native (iOS/Android): expo-secure-store (Keychain / EncryptedSharedPreferences)
 * - Web: localStorage fallback so dev builds work in a browser
 */

const TOKEN_KEY = 'admin_token';

async function setItem(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, value);
    }
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

async function getItem(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(key);
    }
    return null;
  }
  return SecureStore.getItemAsync(key);
}

async function deleteItem(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(key);
    }
    return;
  }
  await SecureStore.deleteItemAsync(key);
}

export const storage = {
  saveToken: (token: string) => setItem(TOKEN_KEY, token),
  getToken: () => getItem(TOKEN_KEY),
  clearToken: () => deleteItem(TOKEN_KEY),
};
