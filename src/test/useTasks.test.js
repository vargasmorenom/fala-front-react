import { vi, describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';

vi.mock('../services/api.js', () => ({
  taskService: {
    getAll: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  },
}));

import { useTasks } from '../hooks/useTasks.js';
import { taskService } from '../services/api.js';

const TASKS = [
  { _id: '1', title: 'Tarea A', status: 'pendiente' },
  { _id: '2', title: 'Tarea B', status: 'completado' },
];

beforeEach(() => vi.clearAllMocks());

describe('useTasks', () => {
  it('carga tareas cuando isAuthenticated es true', async () => {
    taskService.getAll.mockResolvedValueOnce(TASKS);

    const { result } = renderHook(() => useTasks(true));

    // loading starts true while fetching
    expect(result.current.loading).toBe(true);

    await act(async () => {});

    expect(result.current.tasks).toEqual(TASKS);
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('no carga tareas cuando isAuthenticated es false', async () => {
    const { result } = renderHook(() => useTasks(false));
    await act(async () => {});

    expect(taskService.getAll).not.toHaveBeenCalled();
    expect(result.current.tasks).toEqual([]);
  });

  it('establece error cuando getAll falla', async () => {
    taskService.getAll.mockRejectedValueOnce({
      response: { data: { message: 'Sin acceso' } },
    });

    const { result } = renderHook(() => useTasks(true));
    await act(async () => {});

    expect(result.current.error).toBe('Sin acceso');
    expect(result.current.tasks).toEqual([]);
  });

  it('createTask agrega la nueva tarea al inicio de la lista', async () => {
    taskService.getAll.mockResolvedValueOnce(TASKS);
    const nueva = { _id: '3', title: 'Nueva', status: 'pendiente' };
    taskService.create.mockResolvedValueOnce(nueva);

    const { result } = renderHook(() => useTasks(true));
    await act(async () => {});

    await act(async () => {
      await result.current.createTask({ title: 'Nueva', status: 'pendiente' });
    });

    expect(result.current.tasks[0]).toEqual(nueva);
    expect(result.current.tasks).toHaveLength(3);
  });

  it('updateTask reemplaza la tarea existente en la lista', async () => {
    taskService.getAll.mockResolvedValueOnce(TASKS);
    const actualizada = { _id: '1', title: 'Tarea A editada', status: 'completado' };
    taskService.update.mockResolvedValueOnce(actualizada);

    const { result } = renderHook(() => useTasks(true));
    await act(async () => {});

    await act(async () => {
      await result.current.updateTask('1', { title: 'Tarea A editada', status: 'completado' });
    });

    const updated = result.current.tasks.find(t => t._id === '1');
    expect(updated.title).toBe('Tarea A editada');
    expect(result.current.tasks).toHaveLength(2);
  });

  it('deleteTask elimina la tarea de la lista', async () => {
    taskService.getAll.mockResolvedValueOnce(TASKS);
    taskService.remove.mockResolvedValueOnce({});

    const { result } = renderHook(() => useTasks(true));
    await act(async () => {});

    await act(async () => {
      await result.current.deleteTask('2');
    });

    expect(result.current.tasks).toHaveLength(1);
    expect(result.current.tasks.find(t => t._id === '2')).toBeUndefined();
  });

  it('fetchTasks limpia el error antes de recargar', async () => {
    taskService.getAll
      .mockRejectedValueOnce({ response: { data: { message: 'Error' } } })
      .mockResolvedValueOnce(TASKS);

    const { result } = renderHook(() => useTasks(true));
    await act(async () => {});
    expect(result.current.error).toBe('Error');

    await act(async () => {
      await result.current.fetchTasks();
    });

    expect(result.current.error).toBeNull();
    expect(result.current.tasks).toEqual(TASKS);
  });
});
