import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import axios from 'axios';

// Mock axios before importing api so interceptors use the mock
vi.mock('axios', async () => {
  const actual = await vi.importActual('axios');
  const instance = {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
    interceptors: {
      request: { use: vi.fn() },
      response: { use: vi.fn() },
    },
  };
  return {
    default: {
      ...actual.default,
      create: vi.fn(() => instance),
      post: vi.fn(),
    },
    __instance: instance,
  };
});

// Re-import after mock is set up
const { authService, taskService } = await import('../services/api.js');
const axiosMock = (await import('axios')).default;
const instance = axiosMock.create();

describe('authService', () => {
  beforeEach(() => vi.clearAllMocks());

  it('login llama POST /api/auth/login y desenvuelve data.data', async () => {
    instance.post.mockResolvedValueOnce({ data: { data: { accessToken: 'tok' } } });
    const result = await authService.login({ email: 'a@b.com', password: '123' });
    expect(instance.post).toHaveBeenCalledWith('/api/auth/login', { email: 'a@b.com', password: '123' });
    expect(result).toEqual({ accessToken: 'tok' });
  });

  it('login desenvuelve data cuando no hay data.data', async () => {
    instance.post.mockResolvedValueOnce({ data: { accessToken: 'tok2' } });
    const result = await authService.login({ email: 'a@b.com', password: '123' });
    expect(result).toEqual({ accessToken: 'tok2' });
  });

  it('register llama POST /api/auth/register', async () => {
    instance.post.mockResolvedValueOnce({ data: { data: { user: { name: 'Juan' } } } });
    const result = await authService.register({ name: 'Juan', email: 'j@j.com', password: 'pass' });
    expect(instance.post).toHaveBeenCalledWith('/api/auth/register', { name: 'Juan', email: 'j@j.com', password: 'pass' });
    expect(result).toEqual({ user: { name: 'Juan' } });
  });

  it('me llama GET /api/auth/me', async () => {
    instance.get.mockResolvedValueOnce({ data: { data: { id: '1' } } });
    const result = await authService.me();
    expect(instance.get).toHaveBeenCalledWith('/api/auth/me');
    expect(result).toEqual({ id: '1' });
  });

  it('logout llama POST /api/auth/logout', async () => {
    instance.post.mockResolvedValueOnce({ data: {} });
    await authService.logout();
    expect(instance.post).toHaveBeenCalledWith('/api/auth/logout');
  });
});

describe('taskService', () => {
  beforeEach(() => vi.clearAllMocks());

  it('getAll llama GET /api/posts', async () => {
    instance.get.mockResolvedValueOnce({ data: { data: [{ id: '1', title: 'Tarea' }] } });
    const result = await taskService.getAll();
    expect(instance.get).toHaveBeenCalledWith('/api/posts');
    expect(result).toEqual([{ id: '1', title: 'Tarea' }]);
  });

  it('getById llama GET /api/posts/:id', async () => {
    instance.get.mockResolvedValueOnce({ data: { data: { id: '42', title: 'X' } } });
    const result = await taskService.getById('42');
    expect(instance.get).toHaveBeenCalledWith('/api/posts/42');
    expect(result).toEqual({ id: '42', title: 'X' });
  });

  it('create llama POST /api/posts', async () => {
    const task = { title: 'Nueva', status: 'pendiente' };
    instance.post.mockResolvedValueOnce({ data: { data: { id: '99', ...task } } });
    const result = await taskService.create(task);
    expect(instance.post).toHaveBeenCalledWith('/api/posts', task);
    expect(result.title).toBe('Nueva');
  });

  it('update llama PUT /api/posts/:id', async () => {
    const updates = { title: 'Actualizada' };
    instance.put.mockResolvedValueOnce({ data: { data: { id: '5', ...updates } } });
    const result = await taskService.update('5', updates);
    expect(instance.put).toHaveBeenCalledWith('/api/posts/5', updates);
    expect(result.title).toBe('Actualizada');
  });

  it('remove llama DELETE /api/posts/:id', async () => {
    instance.delete.mockResolvedValueOnce({ data: {} });
    await taskService.remove('7');
    expect(instance.delete).toHaveBeenCalledWith('/api/posts/7');
  });
});
