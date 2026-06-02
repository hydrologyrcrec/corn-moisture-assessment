"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { uploadImageForPrediction } from "@/src/services/api/imageApi";
import CameraTopOverlay from "./CameraTopOverlay";
export default function PreviewScreen({
  photoUrl,
  photoFile,
  onRetake,
  onUse,
}: {
  photoUrl: string;
  photoFile: File;
  onRetake: () => void;
  onUse: () => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const router = useRouter();
  async function handleUsePhoto() {
    if (uploading) return;
    try {
      setUploading(true);
      setErrorMessage(null);
      await uploadImageForPrediction(photoFile);
      onUse();
      router.push("/results");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to upload image."
      );
    } finally {
      setUploading(false);
    }
  }
  return (
    <div className="capture-page">
      <img
        className="preview-image"
        src={photoUrl}
        alt="Selected corn preview"
      />
      <CameraTopOverlay />
      {errorMessage && (
        <div
          style={{
            position: "absolute",
            top: 100,
            left: 20,
            right: 20,
            background: "#fee2e2",
            padding: 12,
            borderRadius: 10,
            color: "#991b1b",
            textAlign: "center",
          }}
        >
          {errorMessage}
        </div>
      )}
      <div className="preview-actions">
        <button onClick={onRetake} disabled={uploading}>
          Retake
        </button>
        <button onClick={handleUsePhoto} disabled={uploading}>
          {uploading ? "Please wait..." : "Use"}
        </button>
      </div>
    </div>
  );
}
