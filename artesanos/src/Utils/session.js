// Manejo simple de la sesión en el navegador.
// Más adelante se reemplaza por un AuthContext + token JWT del backend.

const CLAVE = "usuario";

export const obtenerUsuario = () => {
    try {
        return JSON.parse(localStorage.getItem(CLAVE));
    } catch {
        return null;
    }
};

export const guardarUsuario = (usuario) => {
    localStorage.setItem(CLAVE, JSON.stringify(usuario));
};

export const cerrarSesion = () => {
    localStorage.removeItem(CLAVE);
};

// "Sofía Andrade" -> "SA"
export const iniciales = (nombre = "") =>
    nombre
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase() ?? "")
        .join("") || "?";
