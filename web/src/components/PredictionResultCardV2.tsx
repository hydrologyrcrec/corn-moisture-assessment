"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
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
  return new Date(value).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatPrediction(value: number | null) {
  if (value === null || value === undefined) {
    return "Pending";
  }

  return `${value.toFixed(2)}%`;
}

function normalizeStatus(status: string) {
  return status.trim().toLowerCase();
}

function getStatusLabel(status: string) {
  const normalized = normalizeStatus(status);

  if (!normalized) return "Unknown";

  return normalized
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function getStatusClass(status: string) {
  const normalized = normalizeStatus(status);

  if (["completed", "succeeded", "success"].includes(normalized)) {
    return "prediction-v2-status prediction-v2-status-completed";
  }

  if (["queued", "processing", "pending"].includes(normalized)) {
    return "prediction-v2-status prediction-v2-status-queued";
  }

  return "prediction-v2-status prediction-v2-status-error";
}

export default function PredictionResultCardV2({
  item,
  onAction,
  isMenuVisible,
  onToggleMenu,
}: Props) {
  const hasDescription = Boolean(item.image_desc?.trim());
  const [isImageOverlayOpen, setIsImageOverlayOpen] = useState(false);

  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isImageOverlayOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsImageOverlayOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isImageOverlayOpen]);
  function handleAction(action: CardAction) {
    onAction?.(action, item);
  }

  return (
    <>
      <article
        className={`prediction-v2-card ${
          isMenuVisible ? "prediction-v2-card-menu-open" : ""
        }`}
      >
        <button
          type="button"
          className="prediction-v2-menu-button"
          onClick={onToggleMenu}
          aria-label="Open image actions"
        >
          <Image src="/images/dots.png" alt="" width={18} height={18} />
        </button>

        {isMenuVisible && (
          <div className="prediction-v2-menu">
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
              danger
              onPress={() => handleAction("delete-image")}
            />
          </div>
        )}
        <div className="prediction-v2-image-shell">
          {item.image_url ? (
            <button
              type="button"
              className="prediction-v2-image-clickable"
              onClick={() => setIsImageOverlayOpen(true)}
              aria-label="Open corn image preview"
            >
              <img
                src={item.image_url}
                alt="Corn sample"
                className="prediction-v2-image"
              />
            </button>
          ) : (
            <div className="prediction-v2-image-empty">No image</div>
          )}
        </div>

        <div className="prediction-v2-content">
          <div className="prediction-v2-header">
            <h2 className="prediction-v2-title" title={item.image_id}>
              Image ID: {item.image_id}
            </h2>

            <p className="prediction-v2-date">{formatDate(item.created_at)}</p>
          </div>

          <div className="prediction-v2-pill-row">
            <span className={getStatusClass(item.status)}>
              {getStatusLabel(item.status)}
            </span>

            <span className="prediction-v2-moisture-pill">
              <strong>
                {" "}
                <span>Moisture: {formatPrediction(item.prediction)}</span>
              </strong>
            </span>
          </div>

          <div className="prediction-v2-description-row">
            <span className="prediction-v2-description-label">
              Description:
            </span>

            <div className="prediction-v2-description-scroll">
              {hasDescription ? (
                <p>{item.image_desc}</p>
              ) : (
                <p className="prediction-v2-description-empty">
                  No description added yet.
                </p>
              )}
            </div>
          </div>
        </div>
        {item.image_url && isImageOverlayOpen && (
          <div
            className="image-preview-overlay"
            role="dialog"
            aria-modal="true"
            aria-label="Corn image preview"
            onClick={() => setIsImageOverlayOpen(false)}
          >
            <button
              type="button"
              className="image-preview-close"
              onClick={() => setIsImageOverlayOpen(false)}
              aria-label="Close image preview"
            >
              ×
            </button>

            <img
              src={item.image_url}
              alt="Corn sample preview"
              className="image-preview-full"
              onClick={(event) => event.stopPropagation()}
            />
          </div>
        )}
      </article>
      {isMounted &&
        item.image_url &&
        isImageOverlayOpen &&
        createPortal(
          <div
            className="image-preview-overlay"
            role="dialog"
            aria-modal="true"
            aria-label="Corn image preview"
            onClick={() => setIsImageOverlayOpen(false)}
          >
            <button
              type="button"
              className="image-preview-close"
              onClick={() => setIsImageOverlayOpen(false)}
              aria-label="Close image preview"
            >
              ×
            </button>

            <img
              src={item.image_url}
              alt="Corn sample preview"
              className="image-preview-full"
              onClick={(event) => event.stopPropagation()}
            />
          </div>,
          document.body
        )}
    </>
  );
}

function MenuItem({
  id,
  label,
  disabled,
  danger,
  onPress,
}: {
  id: CardAction;
  label: string;
  disabled?: boolean;
  danger?: boolean;
  onPress: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onPress}
      className={danger ? "prediction-v2-menu-danger" : ""}
    >
      <Image src={icons[id]} alt="" width={20} height={20} />
      <span>{label}</span>
    </button>
  );
}
