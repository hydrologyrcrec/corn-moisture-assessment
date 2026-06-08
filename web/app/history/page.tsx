"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import PredictionResultCardV2 from "@/src/components/PredictionResultCardV2";
import ActionConfirmModal from "@/src/components/ui/ActionConfirmModal";
import {
  addImageDescription,
  deleteAllImages,
  deleteImageDescription,
  deleteImageRecord,
  editImageDescription,
  fetchPredictionHistory,
} from "@/src/services/api/imageApi";
import type { ImagePrediction } from "@/src/types/image";
type ModalMode =
  | null
  | "add-description"
  | "edit-description"
  | "delete-description"
  | "delete-image"
  | "clear-history";
export default function HistoryScreen() {
  const [history, setHistory] = useState<ImagePrediction[]>([]);
  const [selectedImage, setSelectedImage] = useState<ImagePrediction | null>(
    null
  );
  const [openMenuImageId, setOpenMenuImageId] = useState<string | null>(null);
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [descriptionInput, setDescriptionInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  async function loadHistory() {
    try {
      setLoading(true);
      const data = await fetchPredictionHistory();
      setHistory(data);
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    loadHistory();
  }, []);
  function openImageAction(
    mode: Exclude<ModalMode, null | "clear-history">,
    item: ImagePrediction
  ) {
    setOpenMenuImageId(null);
    setSelectedImage(item);
    setModalMode(mode);
    setDescriptionInput(
      mode === "edit-description" ? item.image_desc ?? "" : ""
    );
  }
  function closeModal() {
    setModalMode(null);
    setSelectedImage(null);
    setDescriptionInput("");
  }
  async function handleConfirm() {
    try {
      setActionLoading(true);
      if (modalMode === "add-description" && selectedImage)
        await addImageDescription(selectedImage.image_id, descriptionInput);
      if (modalMode === "edit-description" && selectedImage)
        await editImageDescription(selectedImage.image_id, descriptionInput);
      if (modalMode === "delete-description" && selectedImage)
        await deleteImageDescription(selectedImage.image_id);
      if (modalMode === "delete-image" && selectedImage)
        await deleteImageRecord(selectedImage.image_id);
      if (modalMode === "clear-history") await deleteAllImages();
      closeModal();
      await loadHistory();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Action failed."
      );
    } finally {
      setActionLoading(false);
    }
  }
  return (
    <main className="page" style={{ padding: "16px 12px 100px" }}>
      {loading && (
        <div className="center">
          <div className="spinner" />
        </div>
      )}
      {!loading && errorMessage && (
        <p style={{ color: "red", fontSize: 16, margin: 12 }}>{errorMessage}</p>
      )}
      {!loading && !errorMessage && history.length === 0 && (
        <div className="center">
          <p style={{ color: "#555", fontSize: 16 }}>No history found.</p>
        </div>
      )}
      {!loading && !errorMessage && history.length > 0 && (
        <div className="prediction-v2-list">
          {history.map((item) => (
            <PredictionResultCardV2
              key={item.image_id}
              item={item}
              onAction={openImageAction}
              isMenuVisible={openMenuImageId === item.image_id}
              onToggleMenu={() =>
                setOpenMenuImageId((prev) =>
                  prev === item.image_id ? null : item.image_id
                )
              }
            />
          ))}
        </div>
      )}
      {history.length > 0 && (
        <button
          className="clear-history"
          onClick={() => setModalMode("clear-history")}
          aria-label="Clear history"
        >
          <Image
            src="/images/delete-history.png"
            alt=""
            width={32}
            height={32}
          />
        </button>
      )}
      <ActionConfirmModal
        visible={modalMode !== null}
        title={getModalTitle(modalMode)}
        message={getModalMessage(modalMode)}
        showInput={
          modalMode === "add-description" || modalMode === "edit-description"
        }
        inputValue={descriptionInput}
        inputPlaceholder="Add Description"
        confirmLabel={getConfirmLabel(modalMode)}
        confirmDanger={
          modalMode === "delete-description" ||
          modalMode === "delete-image" ||
          modalMode === "clear-history"
        }
        loading={actionLoading}
        onChangeInput={setDescriptionInput}
        onCancel={closeModal}
        onConfirm={handleConfirm}
      />
    </main>
  );
}
function getModalTitle(mode: ModalMode) {
  switch (mode) {
    case "add-description":
      return "Add Description";
    case "edit-description":
      return "Edit Description";
    case "delete-description":
      return "Delete Description";
    case "delete-image":
      return "Delete Image";
    case "clear-history":
      return "Clear History";
    default:
      return "";
  }
}
function getModalMessage(mode: ModalMode) {
  switch (mode) {
    case "delete-description":
      return "Are you sure you want to delete this description?";
    case "delete-image":
      return "Are you sure you want to delete this image?";
    case "clear-history":
      return "Are you sure you want to delete all image history from this device?";
    default:
      return undefined;
  }
}
function getConfirmLabel(mode: ModalMode) {
  switch (mode) {
    case "add-description":
      return "Add Description";
    case "edit-description":
      return "Edit Description";
    case "delete-description":
      return "Delete Description";
    case "delete-image":
      return "Delete Image";
    case "clear-history":
      return "Clear History";
    default:
      return "Confirm";
  }
}
