"use client";
import type { ReactNode } from "react";
type Props = {
  visible: boolean;
  title: string;
  message?: string;
  inputValue?: string;
  inputPlaceholder?: string;
  showInput?: boolean;
  confirmLabel: string;
  confirmDanger?: boolean;
  loading?: boolean;
  children?: ReactNode;
  onChangeInput?: (value: string) => void;
  onCancel: () => void;
  onConfirm: () => void;
};
export default function ActionConfirmModal({
  visible,
  title,
  message,
  inputValue,
  inputPlaceholder = "Add Description",
  showInput = false,
  confirmLabel,
  confirmDanger = false,
  loading = false,
  children,
  onChangeInput,
  onCancel,
  onConfirm,
}: Props) {
  if (!visible) return null;
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal">
        <h2>{title}</h2>
        {message && <p>{message}</p>}
        {showInput && (
          <textarea
            value={inputValue}
            placeholder={inputPlaceholder}
            onChange={(e) => onChangeInput?.(e.target.value)}
          />
        )}{" "}
        {children}
        <div className="modal-actions">
          <button onClick={onCancel} disabled={loading}>
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className={confirmDanger ? "danger" : "confirm"}
          >
            {loading ? "Please wait..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
