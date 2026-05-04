import { useCallback, useState } from "react";
import { bootstrapDevice } from "@/src/features/bootstrap/services/bootstrapDevice";
import { requestCameraPermission } from "@/src/services/permissions/camera";
import {
  getStoredDeviceId,
  saveStoredDeviceId,
} from "@/src/services/storage/deviceStorage";
import { CameraPermissionState } from "@/src/types/device";
import { logger } from "@/src/utils/logger";

type BootstrapStage = "splash" | "bootstrapping" | "ready" | "error";

export function useAppBootstrap() {
  const [stage, setStage] = useState<BootstrapStage>("splash");
  const [cameraPermission, setCameraPermission] =
    useState<CameraPermissionState>("undetermined");
  const [deviceId, setDeviceId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const runBootstrap = useCallback(async () => {
    try {
      setStage("bootstrapping");
  
      // 1. Camera permission
      const permission = await requestCameraPermission();
      setCameraPermission(permission);
  
      // 2. Get stored device_id
      const localDeviceId = await getStoredDeviceId();
  
      // 3. ALWAYS call backend
      const response = await bootstrapDevice({
        device_id: localDeviceId ?? "",
      });
  
      // 4. Save (important for first-time or restore)
      await saveStoredDeviceId(response.device_id);
      setDeviceId(response.device_id);
      setStage("ready");
    } catch (err) {
      logger.error("Bootstrap failed:", err);
      setError(err instanceof Error ? err.message : "Unknown bootstrap error");
      setStage("error");
    }
  }, []);

  return {
    stage,
    cameraPermission,
    deviceId,
    error,
    runBootstrap,
  };
}