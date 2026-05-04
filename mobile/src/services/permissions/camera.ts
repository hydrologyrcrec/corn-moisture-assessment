import { Camera } from "expo-camera";
import { CameraPermissionState } from "@/src/types/device";

export async function requestCameraPermission(): Promise<CameraPermissionState> {
  const result = await Camera.requestCameraPermissionsAsync();
  return result.status;
}