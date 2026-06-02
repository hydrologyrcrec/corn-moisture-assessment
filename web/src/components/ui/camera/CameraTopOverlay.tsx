"use client";
import { useRouter } from "next/navigation";
export default function CameraTopOverlay() {
  const router = useRouter();
  return (
    <div className="camera-top">
      <button onClick={() => router.replace("/")}>Cancel</button>
    </div>
  );
}
