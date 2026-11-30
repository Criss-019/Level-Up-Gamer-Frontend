import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import AdminLayout from '../../components/AdminLayout'
import api from '../../js/api'

function AdminUsuarios() {
  const [usuarios, setUsuarios] = useState([])
  const [cargando, setCargando] = useState(true)
  const [errorConexion, setErrorConexion] = useState('')

  const mapearRol = (rol) => {
    if (rol === 'ROLE_ADMIN' || rol === 'Administrador') return 'Administrador'
    if (rol === 'ROLE_VENDEDOR' || rol === 'Vendedor') return 'Vendedor'
    return 'Cliente'
  }

  const cargarUsuarios = async () => {
    setCargando(true)
    setErrorConexion('')
    try {
      const res = await api.get('/usuarios')
      const lista = Array.isArray(res.data) ? res.data : []
      setUsuarios(
        lista.map(u => ({
          ...u,
          correo: u.email || u.correo,
          tipoUsuario: mapearRol(u.rol || u.tipoUsuario)
        }))
      )
    } catch (err) {
      console.error('Error al cargar usuarios desde el backend:', err.message)
      setErrorConexion('No se pudo cargar la lista de usuarios desde el servidor backend.')
      setUsuarios([])
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    cargarUsuarios()
  }, [])

  const alternarEstadoUsuario = async (usuarioTarget) => {
    const userStr = localStorage.getItem('usuarioActual')
    let usuarioActual = null
    if (userStr) {
      try {
        usuarioActual = JSON.parse(userStr)
      } catch {
        usuarioActual = null
      }
    }

    if (usuarioActual && (usuarioActual.id === usuarioTarget.id || usuarioActual.email === usuarioTarget.correo)) {
      alert('No puedes desactivar tu propia cuenta de Administrador.')
      return
    }

    try {
      const nuevoEstado = !(usuarioTarget.activo !== false)
      await api.put(`/usuarios/${usuarioTarget.id}`, { ...usuarioTarget, activo: nuevoEstado })
      alert(`Usuario ${usuarioTarget.nombre} ${usuarioTarget.apellidos || ''} ${nuevoEstado ? 'reactivado' : 'dado de baja'}.`)
      await cargarUsuarios()
    } catch (err) {
      console.error('Error al actualizar usuario en el backend:', err.message)
      alert(`Error al actualizar usuario en el servidor: ${err.message || 'Backend no disponible'}`)
    }
  }

  return (
    <AdminLayout activeTab="usuarios">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="brand-font text-light mb-0">
          <i className="bi bi-people text-electric"></i> Gestión de <span className="text-electric">Usuarios</span>
        </h2>
        <Link to="/registro" className="btn btn-electric">
          <i className="bi bi-person-plus-fill me-1"></i> Registrar Nuevo Usuario
        </Link>
      </div>

      {/* TABLA DE USUARIOS */}
      {errorConexion && (
        <div className="alert alert-danger" role="alert">
          <i className="bi bi-exclamation-triangle-fill me-2"></i>
          {errorConexion}
        </div>
      )}
      <div className="card card-gamer p-3">
        <div className="table-responsive">
          <table className="table table-gamer table-hover">
            <thead>
              <tr>
                <th>RUN / ID</th>
                <th>Nombre Completo</th>
                <th>Correo</th>
                <th>Tipo de Usuario</th>
                <th>Región</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {cargando ? (
                <tr>
                  <td colSpan="7" className="text-center py-4">Cargando usuarios desde el servidor...</td>
                </tr>
              ) : usuarios.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-4">No hay usuarios registrados.</td>
                </tr>
              ) : (
                usuarios.map(u => (
                  <tr key={u.id || u.run}>
                    <td><strong>{u.run || `#${u.id}`}</strong></td>
                    <td>{u.nombre} {u.apellidos}</td>
                    <td>{u.correo}</td>
                    <td>
                      <span className={`badge ${u.tipoUsuario === 'Administrador' ? 'bg-warning text-dark' : 'bg-info'}`}>
                        {u.tipoUsuario}
                      </span>
                    </td>
                    <td>{u.region || 'Metropolitana'}</td>
                    <td>
                      {u.activo !== false ? (
                        <span className="badge bg-success">Activo</span>
                      ) : (
                        <span className="badge bg-secondary">Dado de baja</span>
                      )}
                    </td>
                    <td>
                      <button
                        onClick={() => alternarEstadoUsuario(u)}
                        className={`btn btn-outline-${u.activo !== false ? 'warning' : 'success'} btn-sm`}
                        title={u.activo !== false ? 'Dar de Baja' : 'Reactivar'}
                      >
                        <i className={`bi bi-${u.activo !== false ? 'person-dash' : 'person-check'}`}></i>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  )
}

export default AdminUsuarios
