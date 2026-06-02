"use client";
import Image from "next/image";
import type { ImagePrediction } from "@/src/types/image";
type CardAction =
  | "add-description"
  | "edit-description"
  | "delete-description"
  | "delete-image";
type Props = {
  item: ImagePrediction;
  onAction?: (action: CardAction, item: ImagePrediction) => void;
  isMenuVisible: boolean;
  onToggleMenu: () => void;
};
const icons: Record<CardAction, string> = {
  "add-description": "/images/add-description.png",
  "edit-description": "/images/edit-description.png",
  "delete-description": "/images/delete-description.png",
  "delete-image": "/images/delete-image.png",
};
function formatDate(value: string) {
  return new Date(value).toLocaleString();
}
function formatPrediction(value: number | null) {
  if (value === null || value === undefined) return "Not ready";
  return `${value.toFixed(2)}%`;
}
export default function PredictionResultCard({
  item,
  onAction,
  isMenuVisible,
  onToggleMenu,
}: Props) {
  const hasDescription = Boolean(item.image_desc?.trim());
  const handleAction = (action: CardAction) => onAction?.(action, item);
  return (
    <article className="result-card" style={{ zIndex: isMenuVisible ? 20 : 1 }}>
      <button
        className="result-menu-btn"
        onClick={onToggleMenu}
        aria-label="Open image actions"
      >
        <Image src="/images/dots.png" alt="" width={16} height={16} />
      </button>
      {isMenuVisible && (
        <div className="menu">
          <MenuItem
            id="add-description"
            label="Add Description"
            disabled={hasDescription}
            onPress={() => handleAction("add-description")}
          />
          <MenuItem
            id="edit-description"
            label="Edit Description"
            disabled={!hasDescription}
            onPress={() => handleAction("edit-description")}
          />
          <MenuItem
            id="delete-description"
            label="Delete Description"
            disabled={!hasDescription}
            onPress={() => handleAction("delete-description")}
          />
          <MenuItem
            id="delete-image"
            label="Delete Image"
            onPress={() => handleAction("delete-image")}
          />
        </div>
      )}
      <div className="result-image">
        {item.image_url ? (
          <img
            src={item.image_url}
            alt="Corn prediction"
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : (
          <span>No image</span>
        )}
      </div>
      <div style={{ flex: 1, justifyContent: "center", paddingRight: 28 }}>
        <div style={{ fontWeight: 700, fontSize: 16 }}>
          Image ID: <strong style={{ fontWeight: 500 }}>{item.image_id}</strong>
        </div>
        <div style={{ marginTop: 6, fontSize: 12 }}>
          Date: {formatDate(item.created_at)}
        </div>
        <div style={{ marginTop: 4, fontSize: 12 }}>Status: {item.status}</div>
        <div style={{ marginTop: 4, fontSize: 14, fontWeight: 700 }}>
          Moisture: {formatPrediction(item.prediction)}
        </div>
        {hasDescription && (
          <div style={{ marginTop: 8, fontSize: 13, color: "#334155" }}>
            Description: {item.image_desc}
          </div>
        )}
      </div>
    </article>
  );
}
function MenuItem({
  id,
  label,
  disabled,
  onPress,
}: {
  id: CardAction;
  label: string;
  disabled?: boolean;
  onPress: () => void;
}) {
  return (
    <button disabled={disabled} onClick={onPress}>
      <Image src={icons[id]} alt="" width={20} height={20} />
      <span>{label}</span>
    </button>
  );
}
