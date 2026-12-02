# Level-Up Gamer — Plataforma Web Integrada

> **Arquitectura:** Frontend React 19 (Vite 8 + React Router v7 + Bootstrap 5) conectado 100% al Backend Spring Boot + MySQL mediante `fetch` nativo (`src/js/api.js`)

---

## 1. DESCRIPCIÓN DEL PROYECTO

Plataforma de comercio electrónico de productos gamer, videojuegos, consolas, accesorios y hardware para **Level-Up Gamer**. Integra la tienda pública (catálogo filtrable, detalle de producto, carrito de compras, cálculo automático de 20% de descuento para correos `@duoc.cl` / `@duocuc.cl`, emisión real de boletas con descuento de stock en MySQL y perfil de cuenta) con un panel administrativo y de ventas protegido por roles (`ROLE_ADMIN`, `ROLE_VENDEDOR`, `ROLE_CLIENTE`) mediante **JWT**.

### Integrantes del Equipo (Duoc UC)
* **Cristián Carvajal**
* **Sebastián Castillo**

* **Repositorio Frontend:** https://github.com/Criss-019/Level-Up-Gamer.git
* **Repositorio Backend:** https://github.com/Criss-019/Level-Up-Gamer-Backend.git

---

## 2. REQUISITOS PREVIOS Y VERSIONES

* **Node.js:** Versión `20.x` o superior (compilado en Docker con `node:20-alpine` y verificado con Node 20 / 24).
* **Backend & BD:** Java 21 + Spring Boot 4.1.3 + MySQL 8.0 (o **Docker Desktop** con `docker compose`).
* **Navegador Web:** Google Chrome, Microsoft Edge o Mozilla Firefox actualizado.

---

## 3. USUARIOS Y CREDENCIALES DE PRUEBA

El sistema arranca con cuentas precargadas por `DataInitializer.java` en el backend:

| Rol (`Enum Rol`) | Correo Electrónico | Contraseña | Vistas y Permisos Asociados |
| :--- | :--- | :--- | :--- |
| **Administrador (`ROLE_ADMIN`)** | `admin@duoc.cl` | `admin123` | Acceso completo al panel (`/admin`), Dashboard, CRUD de Productos, Órdenes/Boletas, Gestión de Usuarios y Respaldos + 20% descuento Duoc. |
| **Vendedor (`ROLE_VENDEDOR`)** | `vendedor@duoc.cl` | `vendedor123` | Acceso limitado en el panel a **Productos** (`/admin/productos`) y **Órdenes y Boletas** (`/admin/ordenes`). Sin acceso a módulos exclusivos de Administrador. |
| **Cliente (`ROLE_CLIENTE`)** | `juan.perez@gmail.com` | `user123` | Tienda pública, carrito de compras, emisión de boletas e historial de órdenes en `/cuenta`. |

---

## 4. INSTRUCCIONES DE EJECUCIÓN

### Opción 1: Con Docker Compose (Recomendada)

Con el backend levantado y **Docker Desktop** abierto, ejecuta desde la raíz de `Level-Up Gamer/`:

```bash
docker compose up --build -d
```

* Compila el bundle con `VITE_API_URL=http://localhost:8089/api/v1` y sirve la aplicación con **Nginx** (`nginx.conf` con `try_files $uri $uri/ /index.html;` para rutas SPA de React Router).
* **Puerto de la tienda:** http://localhost:5173

### Opción 2: Desarrollo Local con Vite

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar el servidor de desarrollo Vite
npm run dev
```

* **Puerto de la tienda:** http://localhost:5173

---

## 5. CONEXIÓN AL BACKEND Y CONTROL DE ACCESO (RBAC)

* **Cliente HTTP con `fetch` nativo (`src/js/api.js`):** No utiliza Axios. Centraliza `get`, `post`, `put` y `delete` sobre `fetch`, lee `import.meta.env.VITE_API_URL || 'http://localhost:8089/api/v1'` e inyecta automáticamente la cabecera `Authorization: Bearer <token>` desde `localStorage`.
* **100% conectado al backend (sin fallbacks de `localStorage`):** Si el backend está apagado o falla la conexión, la aplicación **no simula datos ni compras desde `localStorage`**, sino que muestra alertas rojas (`alert-danger`) y mensajes de error explícitos:
  * **`src/pages/Productos.jsx`:** Muestra alerta roja (`No se pudo conectar con el servidor backend. Verifica que la API esté ejecutándose.`) y deja el listado vacío.
  * **`src/pages/Carrito.jsx`:** Muestra alerta roja (`errorCompra`) si falla `POST /api/v1/boletas` o si hay stock insuficiente, sin generar órdenes falsas ni vaciar el carrito.
  * **`src/context/AuthContext.jsx`:** Rechaza `iniciarSesion` y `registrarUsuario` devolviendo `{ ok: false, msj: ... }` cuando el backend no responde.
* **Protección de rutas en `src/components/AdminLayout.jsx`:**
  * Si un usuario no autenticado o un **Cliente** (`ROLE_CLIENTE`) intenta ingresar a cualquier ruta `/admin*`, es redirigido a `/` (`Home`).
  * Si un **Vendedor** (`ROLE_VENDEDOR`) intenta acceder por URL directa a vistas exclusivas de Administrador (`/admin`, `/admin/usuarios`, `/admin/respaldos`), `AdminLayout.jsx` lo redirige automáticamente al Home (`/`).

---

## 6. EJECUCIÓN DE PRUEBAS UNITARIAS (VITEST)

Las pruebas unitarias están implementadas con **Vitest** y **React Testing Library** sobre `jsdom`, validando renderizado, flujos de autenticación, carrito, formularios, control de acceso en `src/components/AdminLayout.jsx` y el rechazo sin fallback cuando el backend está desconectado:

```bash
# Ejecutar todas las pruebas una vez
npm run test:run

# Modo interactivo (watch)
npm test

# Generar reporte de cobertura de código
npm run test:coverage
```

El reporte gráfico de cobertura queda generado en `coverage/index.html`.

---

## 7. MAPA DE VISTAS Y ENDPOINTS CONSUMIDOS (`/api/v1/...`)

| Sección | Módulo / Vista | Ruta en el Frontend | Acceso | Endpoint Consumido |
| :--- | :--- | :--- | :--- | :--- |
| **Tienda** | Inicio (Destacados) | `/` | Público | `GET /api/v1/productos` |
| **Tienda** | Catálogo y Filtros | `/productos` | Público | `GET /api/v1/productos` |
| **Tienda** | Detalle de Producto | `/detalle-producto` | Público | `GET /api/v1/productos` |
| **Tienda** | Carrito y Checkout | `/carrito` | Autenticado | `POST /api/v1/boletas` |
| **Tienda** | Iniciar Sesión | `/login` | Público | `POST /api/v1/auth/login` |
| **Tienda** | Registro de Cuenta | `/registro` | Público | `POST /api/v1/auth/registro` |
| **Tienda** | Mi Cuenta e Historial | `/cuenta` | Autenticado | `GET /api/v1/boletas` |
| **Tienda** | Blog Gamer | `/blog` y `/detalle-blog` | Público | Contenido informativo local |
| **Tienda** | Nosotros y Contacto | `/nosotros` y `/contacto` | Público | Vistas informativas y formulario validado |
| **Admin** | Dashboard General | `/admin` | Solo `ROLE_ADMIN` | `GET /api/v1/productos` y `GET /api/v1/usuarios` |
| **Admin / Ventas** | Gestión de Productos | `/admin/productos` | `ROLE_ADMIN` y `ROLE_VENDEDOR` *(solo lectura para Vendedor)* | `GET /api/v1/productos`, `POST /api/v1/productos` y `PUT /api/v1/productos/{id}` |
| **Admin / Ventas** | Órdenes y Boletas | `/admin/ordenes` | `ROLE_ADMIN` y `ROLE_VENDEDOR` | `GET /api/v1/boletas` |
| **Admin** | Gestión de Usuarios | `/admin/usuarios` | Solo `ROLE_ADMIN` | `GET /api/v1/usuarios` y `PUT /api/v1/usuarios/{id}` |
| **Admin** | Respaldos | `/admin/respaldos` | Solo `ROLE_ADMIN` | Exportación/limpieza local (`localStorage`) |
