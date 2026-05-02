import TaskCard from './TaskCard';
import './TaskCard.css';

export default function TaskList({ tasks, loading, error, onEdit, onDelete }) {
  if (loading) {
    return (
      <div className="state-container">
        <div className="spinner" />
        <p>Cargando tareas...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="state-container error">
        <p>{error}</p>
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="state-container">
        <p>No se encontraron tareas</p>
      </div>
    );
  }

  return (
    <div className="task-grid">
      {tasks.map(task => (
        <TaskCard
          key={task._id || task.id}
          task={task}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
