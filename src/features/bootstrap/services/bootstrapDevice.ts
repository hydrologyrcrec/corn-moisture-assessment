import { apiFetch } from "@/src/services/api/client";
import {
  DeviceBootstrapRequest,
  DeviceBootstrapResponse,
} from "@/src/types/device";

export async function bootstrapDevice(
  payload: DeviceBootstrapRequest
): Promise<DeviceBootstrapResponse> {
  return apiFetch<DeviceBootstrapResponse>("/devices/bootstrap", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}