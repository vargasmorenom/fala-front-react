import './ConfirmDialog.css';

export default function ConfirmDialog({ message, onConfirm, onCancel, disabled }) {
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onCancel()}>
      <div className="modal modal-sm">
        <div className="modal-header">
          <h2>Confirmar eliminación</h2>
          <button className="modal-close" onClick={onCancel}>Cerrar</button>
        </div>
        <p className="confirm-message">{message}</p>
        <div className="form-actions">
          <button className="btn btn-secondary" onClick={onCancel} disabled={disabled}>Cancelar</button>
          <button className="btn btn-danger" onClick={onConfirm} disabled={disabled}>
            {disabled ? 'Eliminando...' : 'Eliminar'}
          </button>
        </div>
      </div>
    </div>
  );
}
