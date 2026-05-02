import './TaskCard.css';

const STATUS_LABELS = {
  pendiente: 'Pendiente',
  'en progreso': 'En Progreso',
  completado: 'Completado',
};

export default function TaskCard({ task, onEdit, onDelete }) {
  const statusKey = task.status?.toLowerCase() || 'pendiente';
  const id = task._id || task.id;

  return (
    <div className={`task-card status-${statusKey.replace(' ', '-')}`}>
      <div className="task-card-header">
        <span className="task-number">#{String(id).slice(-6)}</span>
        <span className={`badge badge-${statusKey.replace(' ', '-')}`}>
          {STATUS_LABELS[statusKey] || task.status}
        </span>
      </div>

      <h3 className="task-title">{task.title}</h3>

      {task.description && (
        <p className="task-description">{task.description}</p>
      )}

      {task.createdAt && (
        <p className="task-date">
          {new Date(task.createdAt).toLocaleDateString('es-ES', {
            day: '2-digit', month: 'short', year: 'numeric',
          })}
        </p>
      )}

      <div className="task-actions">
        <button className="btn btn-edit" onClick={() => onEdit(task)}>
          Editar
        </button>
        <button className="btn btn-delete" onClick={() => onDelete(id)}>
          Eliminar
        </button>
      </div>
    </div>
  );
}
