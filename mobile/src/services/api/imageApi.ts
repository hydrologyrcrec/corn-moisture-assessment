import { ImageHistoryResponse, ImagePrediction } from "@/src/types/image";
import { getStoredDeviceId } from "@/src/services/storage/deviceStorage";

const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL;

export async function fetchLatestResult(): Promise<ImagePrediction> {
    const deviceId = await getStoredDeviceId();

    if (!deviceId) {
        throw new Error("Device ID not found.");
    }

    const response = await fetch(
        `${API_BASE_URL}/predictions/devices/${deviceId}`
    );

    if (!response.ok) {
        throw new Error("Failed to fetch latest result.");
    }

    return response.json();
}

export async function fetchPredictionHistory(): Promise<ImagePrediction[]> {
    const deviceId = await getStoredDeviceId();

    if (!deviceId) {
        throw new Error("Device ID not found.");
    }

    const response = await fetch(
        `${API_BASE_URL}/predictions/history/devices/${deviceId}`
    );

    if (!response.ok) {
        throw new Error("Failed to fetch prediction history.");
    }

    const data: ImageHistoryResponse = await response.json();
    return data.images;
}

export async function uploadImageForPrediction(photoUri: string) {
    const deviceId = await getStoredDeviceId();

    if (!deviceId) {
        throw new Error("Device ID not found.");
    }

    const formData = new FormData();
    formData.append("device_id", deviceId);
    formData.append("image_file", {
        uri: photoUri,
        name: `corn-image-${Date.now()}.jpg`,
        type: "image/jpeg",
    } as any);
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