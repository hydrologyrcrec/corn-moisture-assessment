"use client";
import { useEffect } from "react";
import { APP_CONSTANTS } from "@/constants/AppConstants";
export default function AnimatedSplash({
  onComplete,
}: {
  onComplete: () => void;
}) {
  useEffect(() => {
    const timeout = window.setTimeout(
      onComplete,
      APP_CONSTANTS.SPLASH.DURATION_MS
    );
    return () => window.clearTimeout(timeout);
  }, [onComplete]);
  return (
    <div className="splash">
      <h1>Corn MoistureIQ</h1>
    </div>
  );
}
