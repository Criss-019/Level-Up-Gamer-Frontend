import { render, screen, renderHook, act } from '@testing-library/react';
import { describe, test, expect, beforeEach, vi } from 'vitest';
import { AuthProvider, useAuth } from './AuthContext';
import api from '../js/api';

vi.mock('../js/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

// Componente auxiliar para probar la disponibilidad del contexto
const ComponenteDePrueba = () => {
  const auth = useAuth();
  return (
    <div>
      <span data-testid="auth-context-ok">
        {auth ? 'Contexto Cargado' : 'Error'}
      </span>
      <span data-testid="usuario-estado">
        {auth?.usuario ? 'Autenticado' : 'Sin Sesión'}
      </span>
    </div>
  );
};

describe('Contexto AuthContext', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  test('1. Provee el contexto de autenticación correctamente a sus componentes hijos', () => {
    render(
      <AuthProvider>
        <ComponenteDePrueba />
      </AuthProvider>
    );

    expect(screen.getByTestId('auth-context-ok')).toHaveTextContent('Contexto Cargado');
  });

  test('2. Inicia con el estado por defecto sin usuario autenticado', () => {
    render(
      <AuthProvider>
        <ComponenteDePrueba />
      </AuthProvider>
    );

    expect(screen.getByTestId('usuario-estado')).toHaveTextContent('Sin Sesión');
  });

  test('3. Permite iniciar sesión con credenciales válidas y cerrar sesión', async () => {
    api.post.mockResolvedValueOnce({
      data: {
        token: 'jwt-token-mock',
        id: 1,
        username: 'admin',
        nombre: 'Administrador',
        email: 'admin@duoc.cl',
        rol: 'ROLE_ADMIN',
        puntos: 500,
        esDuoc: true,
      },
    });

    const wrapper = ({ children }) => <AuthProvider>{children}</AuthProvider>;
    const { result } = renderHook(() => useAuth(), { wrapper });

    await act(async () => {
      const loginRes = await result.current.iniciarSesion('admin@duoc.cl', 'admin123');
      expect(loginRes.ok).toBe(true);
    });

    expect(result.current.usuario).not.toBeNull();
    expect(result.current.usuario.nombre).toBe('Administrador');

    act(() => {
      result.current.cerrarSesion();
    });

    expect(result.current.usuario).toBeNull();
  });

  test('4. Registra un nuevo usuario con éxito y calcula descuento si es de Duoc', async () => {
    api.post.mockResolvedValueOnce({
      data: {
        id: 4,
        username: 'gamer@duocuc.cl',
        mensaje: 'Usuario registrado exitosamente',
      },
    });

    const wrapper = ({ children }) => <AuthProvider>{children}</AuthProvider>;
    const { result } = renderHook(() => useAuth(), { wrapper });

    let registroRes;
    await act(async () => {
      registroRes = await result.current.registrarUsuario({
        nombre: 'Gamer Nuevo',
        email: 'gamer@duocuc.cl',
        edad: 20,
        password: 'password123',
      });
    });

    expect(registroRes.ok).toBe(true);
    expect(registroRes.usuario.esDuoc).toBe(true);
    expect(registroRes.usuario.descuentoDuoc).toBe(true);
  });

  test('5. Rechaza login y registro si el backend no está disponible', async () => {
    api.post.mockRejectedValue(new Error('fetch failed'));

    const wrapper = ({ children }) => <AuthProvider>{children}</AuthProvider>;
    const { result } = renderHook(() => useAuth(), { wrapper });

    let loginRes;
    await act(async () => {
      loginRes = await result.current.iniciarSesion('admin@duoc.cl', 'admin123');
    });

    expect(loginRes.ok).toBe(false);
    expect(result.current.usuario).toBeNull();

    let registroRes;
    await act(async () => {
      registroRes = await result.current.registrarUsuario({
        nombre: 'Offline',
        email: 'offline@duocuc.cl',
        edad: 20,
        password: 'password123',
      });
    });

    expect(registroRes.ok).toBe(false);
  });
});
