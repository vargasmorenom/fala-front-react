import { vi, describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';

vi.mock('../services/api.js', () => ({
  authService: {
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
    me: vi.fn(),
  },
  setLogoutCallback: vi.fn(),
}));

import { useAuth } from '../hooks/useAuth.js';
import { authService, setLogoutCallback } from '../services/api.js';

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
  // Por defecto /me falla (sesión vacía) para que initializing se resuelva rápido en cada test
  authService.me.mockRejectedValue(new Error('Unauthorized'));
});

describe('useAuth', () => {
  it('isAuthenticated es false sin sesión guardada', async () => {
    const { result } = renderHook(() => useAuth());
    await waitFor(() => expect(result.current.initializing).toBe(false));
    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.user).toBeNull();
  });

  it('verifica sesión con /me al montar y actualiza el usuario si es válida', async () => {
    authService.me.mockResolvedValueOnce({ id: '1', name: 'Juan', email: 'j@x.com', role: 'user' });
    const { result } = renderHook(() => useAuth());
    await waitFor(() => expect(result.current.initializing).toBe(false));
    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.user.name).toBe('Juan');
  });

  it('borra usuario del localStorage si /me falla al montar', async () => {
    localStorage.setItem('user', JSON.stringify({ name: 'Stale' }));
    const { result } = renderHook(() => useAuth());
    await waitFor(() => expect(result.current.initializing).toBe(false));
    expect(result.current.isAuthenticated).toBe(false);
    expect(localStorage.getItem('user')).toBeNull();
  });

  it('login guarda usuario en localStorage', async () => {
    authService.login.mockResolvedValueOnce({ user: { name: 'Ana', email: 'a@x.com' } });
    const { result } = renderHook(() => useAuth());
    await waitFor(() => expect(result.current.initializing).toBe(false));

    await act(async () => {
      await result.current.login('ana@x.com', '123');
    });

    expect(localStorage.getItem('user')).toContain('Ana');
    expect(result.current.user.name).toBe('Ana');
    expect(result.current.isAuthenticated).toBe(true);
  });

  it('login establece error cuando falla', async () => {
    authService.login.mockRejectedValueOnce({
      response: { data: { message: 'Credenciales incorrectas' } },
    });
    const { result } = renderHook(() => useAuth());
    await waitFor(() => expect(result.current.initializing).toBe(false));

    await act(async () => {
      await result.current.login('x@x.com', 'mal').catch(() => {});
    });

    expect(result.current.error).toBe('Credenciales incorrectas');
    expect(result.current.isAuthenticated).toBe(false);
  });

  it('register guarda sesión correctamente', async () => {
    authService.register.mockResolvedValueOnce({ user: { name: 'Luis', email: 'l@x.com' } });
    const { result } = renderHook(() => useAuth());
    await waitFor(() => expect(result.current.initializing).toBe(false));

    await act(async () => {
      await result.current.register('Luis', 'luis@x.com', 'pass');
    });

    expect(result.current.user.name).toBe('Luis');
    expect(result.current.isAuthenticated).toBe(true);
  });

  it('logout limpia el localStorage y el estado', async () => {
    authService.me.mockResolvedValueOnce({ id: '1', name: 'Pedro', email: 'p@x.com', role: 'user' });
    authService.logout.mockResolvedValueOnce({});
    const { result } = renderHook(() => useAuth());
    await waitFor(() => expect(result.current.isAuthenticated).toBe(true));

    await act(async () => {
      await result.current.logout();
    });

    expect(result.current.isAuthenticated).toBe(false);
    expect(localStorage.getItem('user')).toBeNull();
  });

  it('clearError limpia el error', async () => {
    authService.login.mockRejectedValueOnce({ response: { data: { message: 'Error' } } });
    const { result } = renderHook(() => useAuth());
    await waitFor(() => expect(result.current.initializing).toBe(false));

    await act(async () => {
      await result.current.login('x@x.com', 'mal').catch(() => {});
    });
    expect(result.current.error).toBe('Error');

    act(() => result.current.clearError());
    expect(result.current.error).toBeNull();
  });

  it('setLogoutCallback registrado limpia la sesión al invocar el callback', async () => {
    authService.me.mockResolvedValueOnce({ id: '1', name: 'Rosa', email: 'r@x.com', role: 'user' });

    let capturedCallback = null;
    setLogoutCallback.mockImplementation(cb => { capturedCallback = cb; });

    const { result } = renderHook(() => useAuth());
    await waitFor(() => expect(result.current.isAuthenticated).toBe(true));
    expect(setLogoutCallback).toHaveBeenCalled();

    await act(async () => {
      capturedCallback?.();
    });

    expect(result.current.isAuthenticated).toBe(false);
  });
});
