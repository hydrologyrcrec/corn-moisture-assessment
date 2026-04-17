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

      const permission = await requestCameraPermission();
      setCameraPermission(permission);

      const localDeviceId = await getStoredDeviceId();

      if (localDeviceId) {
        setDeviceId(localDeviceId);
        setStage("ready");
        return;
      }

      const response = await bootstrapDevice({
        device_id: "",
      });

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