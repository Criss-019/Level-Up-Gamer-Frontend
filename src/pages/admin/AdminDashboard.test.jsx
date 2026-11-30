import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import AdminDashboard from './AdminDashboard';

vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({
    usuario: { nombre: 'Admin Master', tipoUsuario: 'Administrador' },
    cerrarSesion: vi.fn(),
  }),
}));

vi.mock('../../js/api', () => ({
  default: {
    get: vi.fn((endpoint) => {
      if (endpoint === '/productos') {
        return Promise.resolve({
          data: [
            { codigo: 'JM01', nombre: 'Juego 1', stock: 10, stockCritico: 3 },
            { codigo: 'JM02', nombre: 'Juego 2 (Critico)', stock: 2, stockCritico: 3 },
          ],
        });
      }
      if (endpoint === '/usuarios') {
        return Promise.resolve({
          data: [
            { id: 1, nombre: 'User 1' },
            { id: 2, nombre: 'User 2' },
            { id: 3, nombre: 'User 3' },
          ],
        });
      }
      return Promise.resolve({ data: [] });
    }),
  },
}));

describe('Página <AdminDashboard />', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('1. Renderiza el saludo de administrador y tarjetas de métricas', () => {
    render(
      <MemoryRouter>
        <AdminDashboard />
      </MemoryRouter>
    );

    expect(screen.getByText(/¡HOLA, ADMINISTRADOR!/i)).toBeInTheDocument();
    expect(screen.getByText(/Total Productos/i)).toBeInTheDocument();
    expect(screen.getByText(/Alertas Stock Crítico/i)).toBeInTheDocument();
    expect(screen.getByText(/Usuarios Registrados/i)).toBeInTheDocument();
  });

  it('2. Calcula y muestra los contadores de inventario y usuarios correctamente', async () => {
    render(
      <MemoryRouter>
        <AdminDashboard />
      </MemoryRouter>
    );

    expect(await screen.findByText('2')).toBeInTheDocument(); // 2 productos
    expect(await screen.findByText('1')).toBeInTheDocument(); // 1 stock critico
    expect(await screen.findByText('3')).toBeInTheDocument(); // 3 usuarios
  });
});
