import { useState, useEffect, useCallback } from 'react';
import { taskService } from '../services/api';

const getId = t => t._id || t.id;

export function useTasks(isAuthenticated) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [mutating, setMutating] = useState(false);
  const [error, setError] = useState(null);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await taskService.getAll();
      setTasks(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al cargar las tareas');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) fetchTasks();
    else setTasks([]);
  }, [isAuthenticated, fetchTasks]);

  const createTask = async (taskData) => {
    setMutating(true);
    try {
      const newTask = await taskService.create(taskData);
      setTasks(prev => [newTask, ...prev]);
      return newTask;
    } finally {
      setMutating(false);
    }
  };

  const updateTask = async (id, taskData) => {
    setMutating(true);
    try {
      const updated = await taskService.update(id, taskData);
      setTasks(prev => prev.map(t => (getId(t) === id ? updated : t)));
      return updated;
    } finally {
      setMutating(false);
    }
  };

  const deleteTask = async (id) => {
    setMutating(true);
    try {
      await taskService.remove(id);
      setTasks(prev => prev.filter(t => getId(t) !== id));
    } finally {
      setMutating(false);
    }
  };

  return { tasks, loading, mutating, error, fetchTasks, createTask, updateTask, deleteTask };
}
