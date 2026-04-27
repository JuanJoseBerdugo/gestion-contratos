import "./Modal.css";

export default function Modal({ isOpen, title, message, onConfirm, onCancel }) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal__title">{title}</div>
        <div className="modal__message">{message}</div>
        <div className="modal__actions">
          <button className="modal__btn modal__btn--cancel" onClick={onCancel}>
            CANCELAR
          </button>
          <button className="modal__btn modal__btn--confirm" onClick={onConfirm}>
            ELIMINAR
          </button>
        </div>
      </div>
    </div>
  );
}
