"use client";
import { useEffect, useState } from "react";
import PredictionResultCardV2 from "@/src/components/PredictionResultCardV2";
import ActionConfirmModal from "@/src/components/ui/ActionConfirmModal";
import {
  addImageDescription,
  deleteImageDescription,
  deleteImageRecord,
  editImageDescription,
  fetchLatestResult,
} from "@/src/services/api/imageApi";
import type { ImagePrediction } from "@/src/types/image";
type ModalMode =
  | null
  | "add-description"
  | "edit-description"
  | "delete-description"
  | "delete-image";
export default function ResultsScreen() {
  const [result, setResult] = useState<ImagePrediction | null>(null);
  const [isMenuVisible, setIsMenuVisible] = useState(false);
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [descriptionInput, setDescriptionInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  async function loadLatestResult() {
    try {
      setLoading(true);
      const data = await fetchLatestResult();
      setResult(data);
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
    loadLatestResult();
  }, []);
  function openAction(mode: Exclude<ModalMode, null>, item: ImagePrediction) {
    setIsMenuVisible(false);
    setModalMode(mode);
    setDescriptionInput(
      mode === "edit-description" ? item.image_desc ?? "" : ""
    );
  }
  function closeModal() {
    setModalMode(null);
    setDescriptionInput("");
  }
  async function handleConfirm() {
    if (!result) return;
    try {
      setActionLoading(true);
      if (modalMode === "add-description")
        await addImageDescription(result.image_id, descriptionInput);
      if (modalMode === "edit-description")
        await editImageDescription(result.image_id, descriptionInput);
      if (modalMode === "delete-description")
        await deleteImageDescription(result.image_id);
      if (modalMode === "delete-image") {
        await deleteImageRecord(result.image_id);
        setResult(null);
        closeModal();
        return;
      }
      closeModal();
      await loadLatestResult();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Action failed."
      );
    } finally {
      setActionLoading(false);
    }
  }
  return (
    <main className="page" style={{ padding: 20, paddingBottom: 100 }}>
      <div>
        {loading && (
          <div className="center">
            <div className="spinner" />
          </div>
        )}
        {!loading && errorMessage && (
          <p
            style={{
              textAlign: "center",
              color: "#555",
              marginTop: 20,
              fontSize: 16,
            }}
          >
            No results found.
          </p>
        )}
        {!loading && result && (
          <div className="prediction-v2-list">
            <PredictionResultCardV2
              item={result}
              onAction={openAction}
              isMenuVisible={isMenuVisible}
              onToggleMenu={() => setIsMenuVisible((prev) => !prev)}
            />
          </div>
        )}
      </div>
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
          modalMode === "delete-description" || modalMode === "delete-image"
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
    default:
      return "Confirm";
  }
}
