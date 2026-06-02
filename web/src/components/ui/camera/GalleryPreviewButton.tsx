"use client";
export default function GalleryPreviewButton({
  previewUri,
  onPress,
}: {
  previewUri: string | null;
  onPress: () => void;
}) {
  return (
    <button
      aria-label="Choose image from gallery"
      className="gallery-btn"
      onClick={onPress}
    >
      {previewUri && (
        <img
          src={previewUri}
          alt="Selected preview"
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      )}
    </button>
  );
}
