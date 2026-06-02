import { apiFetch } from "@/src/services/api/client";
import type {
  DeviceBootstrapRequest,
  DeviceBootstrapResponse,
} from "@/src/types/device";
export async function bootstrapDevice(
  payload: DeviceBootstrapRequest
): Promise<DeviceBootstrapResponse> {
  return apiFetch<DeviceBootstrapResponse>("/registration", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
