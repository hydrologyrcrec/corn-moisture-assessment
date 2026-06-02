"use client";
import { useCallback, useState } from "react";
import { bootstrapDevice } from "@/src/services/bootstrapDevice";
import {
  getStoredDeviceId,
  saveStoredDeviceId,
} from "@/src/services/storage/deviceStorage";
import type { CameraPermissionState } from "@/src/types/device";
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
      setCameraPermission(
        typeof navigator !== "undefined" && navigator.mediaDevices
          ? "granted"
          : "undetermined"
      );
      const localDeviceId = await getStoredDeviceId();
      const response = await bootstrapDevice({
        device_id: localDeviceId ?? "",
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
  return { stage, cameraPermission, deviceId, error, runBootstrap };
}
