"use client";
export default function CaptureButton({
  onPress,
  disabled,
}: {
  onPress: () => void;
  disabled: boolean;
}) {
  return (
    <button
      aria-label="Capture photo"
      className="capture-btn"
      onClick={onPress}
      disabled={disabled}
    />
  );
}
