function ConfirmModal({
  open,
  title,
  message,
  confirmText = "Delete",
  cancelText = "Cancel",
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  return (
    <div className="confirm-overlay">
      <div className="confirm-box">
        <h2>{title}</h2>
        <p>{message}</p>

        <div className="confirm-actions">
          <button className="primary-btn" onClick={onCancel}>
            {cancelText}
          </button>

          <button className="delete-btn" onClick={onConfirm}>
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmModal;