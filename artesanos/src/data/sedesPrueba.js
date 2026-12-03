// Datos de prueba de la pantalla de Sedes.  //borrar
// TODO: reemplazar por la API:
//   GET    /api/sedes        -> lista (el backend cuenta los trabajadores activos de cada sede)
//   POST   /api/sedes        -> crear
//   PUT    /api/sedes/:id    -> modificar nombre o estado
//   DELETE /api/sedes/:id    -> eliminar (el servidor responde 409 si la sede tiene trabajadores)

export const SEDES_INICIALES = [
    { id: 1, nombre: "Sede Florencia", estado: "Activo", trabajadores: 3 },
    { id: 2, nombre: "Sede Pitalito", estado: "Activo", trabajadores: 1 },
];
