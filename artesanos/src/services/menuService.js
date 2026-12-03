
const API_URL = "http://localhost:3000/api";

export const obtenerPlatos = async () => {
    const respuesta = await fetch(`${API_URL}/menu`);

    if (!respuesta.ok) {
        throw new Error("No se pudieron obtener los platos");
    }

    return await respuesta.json();
};
