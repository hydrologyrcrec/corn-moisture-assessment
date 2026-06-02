import { APP_CONSTANTS } from "@/constants/AppConstants";
const DEVICE_ID_KEY = APP_CONSTANTS.STORAGE_KEYS.DEVICE_ID;
const hasStorage = () =>
  typeof window !== "undefined" && Boolean(window.localStorage);
export async function getStoredDeviceId(): Promise<string | null> {
  return hasStorage() ? window.localStorage.getItem(DEVICE_ID_KEY) : null;
}
export async function saveStoredDeviceId(deviceId: string): Promise<void> {
  if (hasStorage()) window.localStorage.setItem(DEVICE_ID_KEY, deviceId);
}
export async function clearStoredDeviceId(): Promise<void> {
  if (hasStorage()) window.localStorage.removeItem(DEVICE_ID_KEY);
}
