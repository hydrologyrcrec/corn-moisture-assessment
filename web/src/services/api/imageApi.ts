import type {
  DeleteResponse,
  ImageHistoryResponse,
  ImageMutationResponse,
  ImagePrediction,
} from "@/src/types/image";
import { getStoredDeviceId } from "@/src/services/storage/deviceStorage";
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "";
async function getRequiredDeviceId() {
  const deviceId = await getStoredDeviceId();
  if (!deviceId) throw new Error("Device ID not found.");
  return deviceId;
}
async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  if (!API_BASE_URL)
    throw new Error("NEXT_PUBLIC_API_BASE_URL is not configured.");
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers ?? {}),
    },
  });
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || "Request failed.");
  }
  return response.json();
}
export async function fetchLatestResult(): Promise<ImagePrediction> {
  const deviceId = await getRequiredDeviceId();
  return requestJson<ImagePrediction>(
    `${API_BASE_URL}/predictions/devices/${deviceId}`
  );
}
export async function fetchPredictionHistory(): Promise<ImagePrediction[]> {
  const deviceId = await getRequiredDeviceId();
  const data = await requestJson<ImageHistoryResponse>(
    `${API_BASE_URL}/predictions/history/devices/${deviceId}`
  );
  return data.images;
}
export async function uploadImageForPrediction(file: File) {
  const deviceId = await getRequiredDeviceId();
  const formData = new FormData();
  formData.append("device_id", deviceId);
  formData.append(
    "image_file",
    file,
    file.name || `corn-image-${Date.now()}.jpg`
  );
  const response = await fetch(`${API_BASE_URL}/images/upload`, {
    method: "POST",
    body: formData,
  });
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || "Image upload failed.");
  }
  return response.json();
}
export async function addImageDescription(
  imageId: string,
  imageDesc: string
): Promise<ImageMutationResponse> {
  const deviceId = await getRequiredDeviceId();
  return requestJson<ImageMutationResponse>(
    `${API_BASE_URL}/images/add-description`,
    {
      method: "POST",
      body: JSON.stringify({
        image_id: imageId,
        device_id: deviceId,
        image_desc: imageDesc,
      }),
    }
  );
}
export async function editImageDescription(
  imageId: string,
  newDescription: string
): Promise<ImageMutationResponse> {
  const deviceId = await getRequiredDeviceId();
  return requestJson<ImageMutationResponse>(
    `${API_BASE_URL}/images/edit-description`,
    {
      method: "PATCH",
      body: JSON.stringify({
        image_id: imageId,
        device_id: deviceId,
        new_description: newDescription,
      }),
    }
  );
}
export async function deleteImageDescription(
  imageId: string
): Promise<ImageMutationResponse> {
  const deviceId = await getRequiredDeviceId();
  return requestJson<ImageMutationResponse>(
    `${API_BASE_URL}/images/del-description`,
    {
      method: "DELETE",
      body: JSON.stringify({ image_id: imageId, device_id: deviceId }),
    }
  );
}
export async function deleteImageRecord(
  imageId: string
): Promise<DeleteResponse> {
  const deviceId = await getRequiredDeviceId();
  return requestJson<DeleteResponse>(`${API_BASE_URL}/images/delete`, {
    method: "DELETE",
    body: JSON.stringify({ image_id: imageId, device_id: deviceId }),
  });
}
export async function deleteAllImages(): Promise<DeleteResponse> {
  const deviceId = await getRequiredDeviceId();
  return requestJson<DeleteResponse>(`${API_BASE_URL}/images/delete-all`, {
    method: "DELETE",
    body: JSON.stringify({ device_id: deviceId }),
  });
}
