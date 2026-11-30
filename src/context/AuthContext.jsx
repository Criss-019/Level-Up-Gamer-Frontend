import React, { createContext, useContext, useState, useEffect } from "react";
import api from "../js/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  // 1. Token JWT persistente para recargas de página
  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem("token") || "";
    } catch {
      return "";
    }
  });

  // 2. Cargar la sesión actual desde localStorage (persistencia ante recargas de página)
  const [usuario, setUsuario] = useState(() => {
    try {
      const sesion = localStorage.getItem("usuarioSesion") || localStorage.getItem("usuarioActual");
      return sesion ? JSON.parse(sesion) : null;
    } catch (error) {
      console.error("Error al leer sesión de localStorage:", error);
      return null;
    }
  });

  const [mostrarModalSalir, setMostrarModalSalir] = useState(false);

  // Sincronizar Sesión activa y Token con localStorage
  useEffect(() => {
    if (usuario) {
      try {
        localStorage.setItem("usuarioSesion", JSON.stringify(usuario));
        localStorage.setItem("usuarioActual", JSON.stringify(usuario));
      } catch (error) {
        console.error("Error al guardar sesión:", error);
      }
    } else {
      localStorage.removeItem("usuarioSesion");
      localStorage.removeItem("usuarioActual");
    }
  }, [usuario]);

  useEffect(() => {
    if (token) {
      localStorage.setItem("token", token);
    } else {
      localStorage.removeItem("token");
    }
  }, [token]);

  // Mapear rol de Spring Security a nombre legible del frontend
  const normalizarRol = (rolBackend) => {
    if (rolBackend === "ROLE_ADMIN" || rolBackend === "Administrador") return "Administrador";
    if (rolBackend === "ROLE_VENDEDOR" || rolBackend === "Vendedor") return "Vendedor";
    return "Cliente";
  };

  // Registrar usuario exclusivamente mediante Backend Spring Boot
  const registrarUsuario = async (datos) => {
    const {
      run = "",
      nombre = "",
      apellidos = "",
      correo = "",
      email = "",
      edad = 18,
      fechaNacimiento = "",
      password = "",
      region = "",
      comuna = "",
      direccion = "",
      referido = ""
    } = datos;

    const emailPrincipal = (email || correo || "").trim().toLowerCase();

    // Validación de edad mínima
    if (Number(edad) < 18) {
      return {
        ok: false,
        msj: "Debes ser mayor de 18 años para registrarte en Level-Up Gamer.",
      };
    }

    try {
      const resp = await api.post("/auth/registro", {
        run: run || `R${Date.now().toString().slice(-8)}`,
        nombre: nombre.trim(),
        apellidos: apellidos.trim(),
        email: emailPrincipal,
        username: emailPrincipal,
        password,
        fechaNacimiento,
        region,
        comuna,
        direccion,
        referido
      });

      const esDuoc =
        emailPrincipal.endsWith("@duocuc.cl") ||
        emailPrincipal.endsWith("@profesor.duoc.cl") ||
        emailPrincipal.endsWith("@duoc.cl");

      return {
        ok: true,
        msj: "¡Cuenta creada con éxito! Redirigiendo a Iniciar Sesión...",
        usuario: {
          ...resp.data,
          email: emailPrincipal,
          esDuoc,
          descuentoDuoc: esDuoc
        }
      };
    } catch (apiError) {
      console.error("Error al registrar usuario en backend:", apiError.message);
      return {
        ok: false,
        msj: apiError.status
          ? apiError.message
          : "No se pudo conectar con el servidor backend para registrar tu cuenta."
      };
    }
  };

  // Iniciar sesión exclusivamente con JWT y Spring Security
  const iniciarSesion = async (emailOcorreo, password) => {
    const credencialLimpia = (emailOcorreo || "").trim().toLowerCase();

    try {
      const res = await api.post("/auth/login", {
        username: credencialLimpia,
        password: password
      });

      if (res.data && res.data.token) {
        const tokenRecibido = res.data.token;
        setToken(tokenRecibido);
        localStorage.setItem("token", tokenRecibido);

        const tipoUsuarioNormalizado = normalizarRol(res.data.rol);
        const usuarioSesion = {
          id: res.data.id,
          username: res.data.username || credencialLimpia,
          nombre: res.data.nombre || res.data.username || "Usuario",
          apellidos: res.data.apellidos || "",
          email: res.data.email || credencialLimpia,
          correo: res.data.email || credencialLimpia,
          tipoUsuario: tipoUsuarioNormalizado,
          puntos: res.data.puntos ?? 50,
          puntosLevelUp: res.data.puntos ?? 50,
          esDuoc: res.data.esDuoc ?? false,
          descuentoDuoc: res.data.esDuoc ?? false,
          token: tokenRecibido
        };

        setUsuario(usuarioSesion);
        return {
          ok: true,
          msj: `¡Bienvenido ${usuarioSesion.nombre}! (Sesión JWT iniciada)`,
          usuario: usuarioSesion
        };
      }

      return {
        ok: false,
        msj: "No se recibió un token de autenticación válido."
      };
    } catch (apiError) {
      console.error("Error en login contra API Spring Boot:", apiError.message);
      return {
        ok: false,
        msj: apiError.status
          ? apiError.message
          : "No se pudo conectar con el servidor backend. Verifica que la API esté activa."
      };
    }
  };

  // Cerrar sesión
  const cerrarSesion = () => {
    setUsuario(null);
    setToken("");
    localStorage.removeItem("token");
    localStorage.removeItem("usuarioSesion");
    localStorage.removeItem("usuarioActual");
    setMostrarModalSalir(false);
  };

  const solicitarCerrarSesion = () => setMostrarModalSalir(true);
  const cancelarCerrarSesion = () => setMostrarModalSalir(false);

  // Sumar puntos LevelUp
  const agregarPuntos = (cantidadPuntos) => {
    if (!usuario) {
      return { ok: false, msj: "Debes iniciar sesión para acumular puntos." };
    }

    const puntosASumar = Number(cantidadPuntos) || 0;
    if (puntosASumar <= 0) {
      return { ok: false, msj: "La cantidad de puntos debe ser mayor a 0." };
    }

    setUsuario((prevUsuario) => {
      if (!prevUsuario) return null;

      const puntosActuales = Number(prevUsuario.puntos || prevUsuario.puntosLevelUp) || 0;
      const nuevosPuntos = puntosActuales + puntosASumar;
      return {
        ...prevUsuario,
        puntos: nuevosPuntos,
        puntosLevelUp: nuevosPuntos
      };
    });

    return { ok: true, msj: `¡Has acumulado ${puntosASumar} puntos LevelUp!` };
  };

  const esAdmin = usuario?.tipoUsuario === "Administrador";
  const esVendedor = usuario?.tipoUsuario === "Vendedor";
  const esCliente = !esAdmin && !esVendedor;

  return (
    <AuthContext.Provider
      value={{
        usuario,
        token,
        esAdmin,
        esVendedor,
        esCliente,
        registrarUsuario,
        iniciarSesion,
        cerrarSesion,
        solicitarCerrarSesion,
        confirmarCerrarSesion: cerrarSesion,
        cancelarCerrarSesion,
        mostrarModalSalir,
        agregarPuntos,
        sumarPuntos: agregarPuntos,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe ser utilizado dentro de un AuthProvider");
  }
  return context;
};

export default AuthContext;
