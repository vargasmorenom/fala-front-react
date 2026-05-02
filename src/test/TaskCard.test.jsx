import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TaskCard from '../components/TaskCard.jsx';

const BASE_TASK = {
  _id: 'abc123456',
  title: 'Implementar login',
  description: 'Agregar autenticación JWT',
  status: 'en progreso',
  createdAt: '2024-03-15T10:00:00Z',
};

describe('TaskCard', () => {
  it('muestra el título y la descripción de la tarea', () => {
    render(<TaskCard task={BASE_TASK} onEdit={vi.fn()} onDelete={vi.fn()} />);
    expect(screen.getByText('Implementar login')).toBeInTheDocument();
    expect(screen.getByText('Agregar autenticación JWT')).toBeInTheDocument();
  });

  it('muestra el badge de estado correcto', () => {
    render(<TaskCard task={BASE_TASK} onEdit={vi.fn()} onDelete={vi.fn()} />);
    expect(screen.getByText('En Progreso')).toBeInTheDocument();
  });

  it('muestra el número de tarea (últimos 6 caracteres del id)', () => {
    render(<TaskCard task={BASE_TASK} onEdit={vi.fn()} onDelete={vi.fn()} />);
    expect(screen.getByText('#123456')).toBeInTheDocument();
  });

  it('no muestra la descripción si la tarea no la tiene', () => {
    const task = { ...BASE_TASK, description: undefined };
    render(<TaskCard task={task} onEdit={vi.fn()} onDelete={vi.fn()} />);
    expect(screen.queryByText('Agregar autenticación JWT')).not.toBeInTheDocument();
  });

  it('usa pendiente como status por defecto si no hay status', () => {
    const task = { ...BASE_TASK, status: undefined };
    const { container } = render(<TaskCard task={task} onEdit={vi.fn()} onDelete={vi.fn()} />);
    expect(container.querySelector('.status-pendiente')).toBeInTheDocument();
  });

  it('llama onEdit con la tarea completa al hacer clic en Editar', async () => {
    const onEdit = vi.fn();
    render(<TaskCard task={BASE_TASK} onEdit={onEdit} onDelete={vi.fn()} />);
    await userEvent.click(screen.getByText('Editar'));
    expect(onEdit).toHaveBeenCalledWith(BASE_TASK);
  });

  it('llama onDelete con el id al hacer clic en Eliminar', async () => {
    const onDelete = vi.fn();
    render(<TaskCard task={BASE_TASK} onEdit={vi.fn()} onDelete={onDelete} />);
    await userEvent.click(screen.getByText('Eliminar'));
    expect(onDelete).toHaveBeenCalledWith('abc123456');
  });

  it('usa task.id cuando no hay _id', async () => {
    const task = { id: 'xyz789', title: 'Otra', status: 'completado' };
    const onDelete = vi.fn();
    render(<TaskCard task={task} onEdit={vi.fn()} onDelete={onDelete} />);
    await userEvent.click(screen.getByText('Eliminar'));
    expect(onDelete).toHaveBeenCalledWith('xyz789');
  });

  it('muestra la fecha formateada cuando existe createdAt', () => {
    render(<TaskCard task={BASE_TASK} onEdit={vi.fn()} onDelete={vi.fn()} />);
    // La fecha 2024-03-15 se formatea en español
    expect(screen.getByText(/mar|2024/i)).toBeInTheDocument();
  });
});
