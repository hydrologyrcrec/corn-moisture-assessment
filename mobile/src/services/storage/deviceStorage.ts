import AsyncStorage from "@react-native-async-storage/async-storage";
import { APP_CONSTANTS } from "@/constants/AppConstants";

const DEVICE_ID_KEY = APP_CONSTANTS.STORAGE_KEYS.DEVICE_ID;

export async function getStoredDeviceId(): Promise<string | null> {
  return AsyncStorage.getItem(DEVICE_ID_KEY);
}

export async function saveStoredDeviceId(deviceId: string): Promise<void> {
  await AsyncStorage.setItem(DEVICE_ID_KEY, deviceId);
}

export async function clearStoredDeviceId(): Promise<void> {
  await AsyncStorage.removeItem(DEVICE_ID_KEY);
}