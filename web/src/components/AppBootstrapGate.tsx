"use client";
import { useEffect } from "react";
import { useAppBootstrap } from "@/src/hooks/useAppBootstrap";
import CameraPermissionGate from "@/src/components/ui/camera/CameraPermissionGate";
import InfoScreenContent from "@/src/components/InfoScreenContent";
export default function AppBootstrapGate() {
  const { stage, cameraPermission, error, runBootstrap } = useAppBootstrap();
  useEffect(() => {
    if (stage === "splash") runBootstrap();
  }, [stage, runBootstrap]);
  if (stage === "bootstrapping")
    return (
      <div className="center">
        <div className="spinner" />
        <p>Preparing app...</p>
      </div>
    );
  if (stage === "error")
    return (
      <div className="center">
        <h1 style={{ color: "#B91C1C" }}>Startup failed</h1>
        <p>{error}</p>
        <button className="primary-button" onClick={runBootstrap}>
          Retry
        </button>
      </div>
    );
  if (cameraPermission === "denied")
    return <CameraPermissionGate permission={cameraPermission} />;
  return <InfoScreenContent />;
}
