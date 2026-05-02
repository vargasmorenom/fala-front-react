import { useState } from 'react';
import { useTasks } from '../hooks/useTasks';
import { useToast } from '../hooks/useToast';
import { useTaskFilters } from '../hooks/useTaskFilters';
import TaskFilters from '../components/TaskFilters';
import TaskList from '../components/TaskList';
import TaskForm from '../components/TaskForm';
import ConfirmDialog from '../components/ConfirmDialog';
import './TasksPage.css';

const getId = t => t._id || t.id;

export default function TasksPage({ user, onLogout }) {
  const { tasks, loading, error, mutating, createTask, updateTask, deleteTask } = useTasks(true);
  const { toast, showToast } = useToast();
  const { search, setSearch, statusFilter, setStatusFilter, filteredTasks, stats } = useTaskFilters(tasks);

  const [editingTask, setEditingTask] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [confirmId, setConfirmId] = useState(null);

  const handleEdit = (task) => { setEditingTask(task); setShowForm(true); };

  const handleFormSubmit = async (formData) => {
    if (editingTask) {
      await updateTask(getId(editingTask), formData);
      showToast('Tarea actualizada correctamente');
    } else {
      await createTask(formData);
      showToast('Tarea creada correctamente');
    }
  };

  const handleDeleteConfirm = async () => {
    await deleteTask(confirmId);
    setConfirmId(null);
    showToast('Tarea eliminada', 'info');
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <div className="header-title">
            <h1>Gestión de Tareas</h1>
            <p>Bienvenido, {user?.name || user?.email}</p>
          </div>
          <div className="header-actions">
            <button
              className="btn btn-primary btn-lg"
              onClick={() => { setEditingTask(null); setShowForm(true); }}
              disabled={mutating}
            >
              + Nueva Tarea
            </button>
            <button className="btn btn-ghost" onClick={onLogout} title="Cerrar sesión">
              Salir
            </button>
          </div>
        </div>

        <div className="stats-bar">
          <div className="stat">
            <span className="stat-value">{stats.total}</span>
            <span className="stat-label">Total</span>
          </div>
          <div className="stat stat-pendiente">
            <span className="stat-value">{stats.pendiente}</span>
            <span className="stat-label">Pendientes</span>
          </div>
          <div className="stat stat-en-progreso">
            <span className="stat-value">{stats['en-progreso']}</span>
            <span className="stat-label">En Progreso</span>
          </div>
          <div className="stat stat-completado">
            <span className="stat-value">{stats.completado}</span>
            <span className="stat-label">Completadas</span>
          </div>
        </div>
      </header>

      <main className="app-main">
        <TaskFilters
          search={search}
          onSearchChange={setSearch}
          status={statusFilter}
          onStatusChange={setStatusFilter}
        />

        <div className="results-info">
          <span>
            {filteredTasks.length} tarea{filteredTasks.length !== 1 ? 's' : ''} encontrada{filteredTasks.length !== 1 ? 's' : ''}
          </span>
        </div>

        <TaskList
          tasks={filteredTasks}
          loading={loading}
          error={error}
          onEdit={handleEdit}
          onDelete={setConfirmId}
        />
      </main>

      {showForm && (
        <TaskForm
          task={editingTask}
          onSubmit={handleFormSubmit}
          onClose={() => { setShowForm(false); setEditingTask(null); }}
        />
      )}

      {confirmId && (
        <ConfirmDialog
          message="¿Estás seguro de que deseas eliminar esta tarea? Esta acción no se puede deshacer."
          onConfirm={handleDeleteConfirm}
          onCancel={() => setConfirmId(null)}
          disabled={mutating}
        />
      )}

      {toast && (
        <div className={`toast toast-${toast.type}`}>{toast.message}</div>
      )}
    </div>
  );
}
