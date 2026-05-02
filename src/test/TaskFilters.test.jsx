import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TaskFilters from '../components/TaskFilters.jsx';

const DEFAULT_PROPS = {
  search: '',
  onSearchChange: vi.fn(),
  status: 'todos',
  onStatusChange: vi.fn(),
};

describe('TaskFilters', () => {
  it('renderiza el input de búsqueda con el valor actual', () => {
    render(<TaskFilters {...DEFAULT_PROPS} search="login" />);
    expect(screen.getByPlaceholderText(/buscar/i)).toHaveValue('login');
  });

  it('muestra los cuatro botones de estado', () => {
    render(<TaskFilters {...DEFAULT_PROPS} />);
    expect(screen.getByText('Todos')).toBeInTheDocument();
    expect(screen.getByText('Pendiente')).toBeInTheDocument();
    expect(screen.getByText('En progreso')).toBeInTheDocument();
    expect(screen.getByText('Completado')).toBeInTheDocument();
  });

  it('el botón activo tiene la clase active', () => {
    render(<TaskFilters {...DEFAULT_PROPS} status="pendiente" />);
    expect(screen.getByText('Pendiente')).toHaveClass('active');
    expect(screen.getByText('Todos')).not.toHaveClass('active');
  });

  it('llama onSearchChange al escribir en el input', async () => {
    const onSearchChange = vi.fn();
    render(<TaskFilters {...DEFAULT_PROPS} onSearchChange={onSearchChange} />);
    await userEvent.type(screen.getByPlaceholderText(/buscar/i), 'abc');
    expect(onSearchChange).toHaveBeenCalledTimes(3);
    expect(onSearchChange).toHaveBeenLastCalledWith('c');
  });

  it('muestra el botón limpiar solo cuando hay texto de búsqueda', () => {
    const { rerender } = render(<TaskFilters {...DEFAULT_PROPS} search="" />);
    expect(screen.queryByText('✕')).not.toBeInTheDocument();

    rerender(<TaskFilters {...DEFAULT_PROPS} search="tarea" />);
    expect(screen.getByText('✕')).toBeInTheDocument();
  });

  it('llama onSearchChange con cadena vacía al limpiar', async () => {
    const onSearchChange = vi.fn();
    render(<TaskFilters {...DEFAULT_PROPS} search="algo" onSearchChange={onSearchChange} />);
    await userEvent.click(screen.getByText('✕'));
    expect(onSearchChange).toHaveBeenCalledWith('');
  });

  it('llama onStatusChange al hacer clic en un filtro de estado', async () => {
    const onStatusChange = vi.fn();
    render(<TaskFilters {...DEFAULT_PROPS} onStatusChange={onStatusChange} />);
    await userEvent.click(screen.getByText('Completado'));
    expect(onStatusChange).toHaveBeenCalledWith('completado');
  });
});
