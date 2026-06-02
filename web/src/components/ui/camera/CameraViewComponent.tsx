"use client";
import { useEffect, useRef, useState } from "react";
import CameraTopOverlay from "./CameraTopOverlay";
import CaptureButton from "./CaptureButton";
import GalleryPreviewButton from "./GalleryPreviewButton";
import PreviewScreen from "./PreviewScreen";
type SelectedPhoto = { url: string; file: File };
function dataUrlToFile(dataUrl: string, filename: string): File {
  const [header, data] = dataUrl.split(",");
  const mime = header.match(/:(.*?);/)?.[1] ?? "image/jpeg";
  const binary = atob(data);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new File([bytes], filename, { type: mime });
}
export default function CameraViewComponent() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isTakingPhoto, setIsTakingPhoto] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<SelectedPhoto | null>(
    null
  );
  const [recentPhotoUri, setRecentPhotoUri] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    async function startCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
          audio: false,
        });
        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
        setHasPermission(true);
      } catch (error) {
        console.error("Camera error:", error);
        setHasPermission(false);
        setErrorMessage(
          "Camera access is required to capture a new image. You can still upload an image from your device."
        );
      }
    }
    if (typeof navigator !== "undefined" && navigator.mediaDevices) {
      startCamera();
    } else {
      setHasPermission(false);
      setErrorMessage(
        "This browser does not support camera capture. Please upload an image from your device."
      );
    }
    return () => {
      active = false;
      streamRef.current?.getTracks().forEach((track) => track.stop());
      if (recentPhotoUri) URL.revokeObjectURL(recentPhotoUri);
    };
  }, []);
  if (selectedPhoto) {
    return (
      <PreviewScreen
        photoUrl={selectedPhoto.url}
        photoFile={selectedPhoto.file}
        onRetake={() => setSelectedPhoto(null)}
        onUse={() => {}}
      />
    );
  }
  function takePicture() {
    const video = videoRef.current;
    if (!video || isTakingPhoto) return;
    try {
      setIsTakingPhoto(true);
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth || 1280;
      canvas.height = video.videoHeight || 720;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Could not capture image.");
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.95);
      const file = dataUrlToFile(dataUrl, `corn-image-${Date.now()}.jpg`);
      setSelectedPhoto({ url: dataUrl, file });
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Capture failed. Please try again."
      );
    } finally {
      setIsTakingPhoto(false);
    }
  }
  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    if (recentPhotoUri) URL.revokeObjectURL(recentPhotoUri);
    setRecentPhotoUri(objectUrl);
    setSelectedPhoto({ url: objectUrl, file });
  }
  return (
    <div className="capture-page">
      <video
        ref={videoRef}
        className="camera-video"
        autoPlay
        playsInline
        muted
      />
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
      <CameraTopOverlay />
      <div className="camera-bottom">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          style={{ display: "none" }}
          onChange={handleFileChange}
        />
        <GalleryPreviewButton
          previewUri={recentPhotoUri}
          onPress={() => fileInputRef.current?.click()}
        />
        {hasPermission && (
          <CaptureButton onPress={takePicture} disabled={isTakingPhoto} />
        )}
      </div>
    </div>
  );
}
