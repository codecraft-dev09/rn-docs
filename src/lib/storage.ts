// Token storage. Docs: https://docs.expo.dev/versions/v57.0.0/sdk/securestore/
// SecureStore has no web support, so web falls back to localStorage
// (same approach as https://docs.expo.dev/router/advanced/authentication/).
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

export const TOKEN_KEY = "auth_token";

export async function getStorageItem(key: string): Promise<string | null> {
  if (Platform.OS === "web") return localStorage.getItem(key);
  return SecureStore.getItemAsync(key);
}

export async function setStorageItem(key: string, value: string) {
  if (Platform.OS === "web") localStorage.setItem(key, value);
  else await SecureStore.setItemAsync(key, value);
}

export async function removeStorageItem(key: string) {
  if (Platform.OS === "web") localStorage.removeItem(key);
  else await SecureStore.deleteItemAsync(key);
}
