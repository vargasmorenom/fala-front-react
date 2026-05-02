import { useState, useMemo } from 'react';

const getId = t => t._id || t.id;

export function useTaskFilters(tasks) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('todos');

  const filteredTasks = useMemo(() => tasks.filter(task => {
    const matchesStatus =
      statusFilter === 'todos' || task.status?.toLowerCase() === statusFilter;
    const query = search.toLowerCase();
    const matchesSearch =
      !query ||
      String(getId(task)).includes(query) ||
      task.title?.toLowerCase().includes(query) ||
      task.status?.toLowerCase().includes(query);
    return matchesStatus && matchesSearch;
  }), [tasks, search, statusFilter]);

  const stats = useMemo(() => ({
    total: tasks.length,
    pendiente: tasks.filter(t => t.status?.toLowerCase() === 'pendiente').length,
    'en-progreso': tasks.filter(t => t.status?.toLowerCase() === 'en progreso').length,
    completado: tasks.filter(t => t.status?.toLowerCase() === 'completado').length,
  }), [tasks]);

  return { search, setSearch, statusFilter, setStatusFilter, filteredTasks, stats };
}
