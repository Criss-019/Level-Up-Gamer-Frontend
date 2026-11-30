import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import AdminLayout from '../../components/AdminLayout'
import api from '../../js/api'

function AdminDashboard() {
  const [totalProductos, setTotalProductos] = useState(0)
  const [stockCriticoCount, setStockCriticoCount] = useState(0)
  const [totalUsuarios, setTotalUsuarios] = useState(0)
  const [errorConexion, setErrorConexion] = useState('')

  useEffect(() => {
    const cargarMetricas = async () => {
      setErrorConexion('')
      const [resProds, resUsers] = await Promise.allSettled([
        api.get('/productos'),
        api.get('/usuarios')
      ])

      if (resProds.status === 'fulfilled' && Array.isArray(resProds.value?.data)) {
        const prods = resProds.value.data
        setTotalProductos(prods.length)
        setStockCriticoCount(prods.filter(p => (p.stock ?? 0) <= (p.stockCritico ?? 2)).length)
      } else {
        setTotalProductos(0)
        setStockCriticoCount(0)
        setErrorConexion('No se pudieron cargar las métricas desde el servidor backend.')
      }

      if (resUsers.status === 'fulfilled' && Array.isArray(resUsers.value?.data)) {
        setTotalUsuarios(resUsers.value.data.length)
      } else {
        setTotalUsuarios(0)
      }
    }
    cargarMetricas()
  }, [])

  return (
    <AdminLayout activeTab="dashboard">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="brand-font text-light mb-0">¡HOLA, ADMINISTRADOR!</h2>
        <span className={`badge ${errorConexion ? 'bg-danger' : 'bg-success'} px-3 py-2 fs-6`}>
          {errorConexion ? 'Backend Desconectado' : 'Sistema Online'}
        </span>
      </div>

      {errorConexion && (
        <div className="alert alert-danger mb-4" role="alert">
          <i className="bi bi-exclamation-triangle-fill me-2"></i>
          {errorConexion}
        </div>
      )}

      {/* TARJETAS DE RESUMEN */}
      <div className="row g-4 mb-4">
        <div className="col-md-4">
          <div className="card card-gamer p-4 border-start border-4 border-info">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <h6 className="text-muted mb-1">Total Productos</h6>
                <h2 className="brand-font text-light mb-0">{totalProductos}</h2>
              </div>
              <i className="bi bi-controller display-4 text-electric"></i>
            </div>
            <Link to="/admin/productos" className="btn btn-link text-info p-0 mt-3 text-decoration-none">
              Gestionar productos &rarr;
            </Link>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card card-gamer p-4 border-start border-4 border-warning">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <h6 className="text-muted mb-1">Alertas Stock Crítico</h6>
                <h2 className="brand-font text-warning mb-0">{stockCriticoCount}</h2>
              </div>
              <i className="bi bi-exclamation-triangle display-4 text-warning"></i>
            </div>
            <Link to="/admin/productos" className="btn btn-link text-warning p-0 mt-3 text-decoration-none">
              Ver inventario &rarr;
            </Link>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card card-gamer p-4 border-start border-4 border-success">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <h6 className="text-muted mb-1">Usuarios Registrados</h6>
                <h2 className="brand-font text-neon mb-0">{totalUsuarios}</h2>
              </div>
              <i className="bi bi-people display-4 text-neon"></i>
            </div>
            <Link to="/admin/usuarios" className="btn btn-link text-neon p-0 mt-3 text-decoration-none">
              Gestionar usuarios &rarr;
            </Link>
          </div>
        </div>
      </div>

      {/* INSTRUCCIONES */}
      <div className="card card-gamer p-4">
        <h4 className="brand-font text-electric mb-3">
          <i className="bi bi-info-circle"></i> Panel de Control de Inventario y Usuarios
        </h4>
        <p className="text-light mb-0">
          Desde este módulo privado puedes crear nuevos productos, modificar precios y stock, gestionar las alertas de stock crítico y controlar el perfil de los usuarios del sistema Level-Up Gamer.
        </p>
      </div>
    </AdminLayout>
  )
}

export default AdminDashboard
