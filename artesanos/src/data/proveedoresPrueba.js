// Datos de prueba de la pantalla de Proveedores.  //borrar
// TODO: reemplazar por la API:
//   GET    /api/proveedores?tipo=&estado=&q=   -> lista
//   POST   /api/proveedores                    -> crear
//   PUT    /api/proveedores/:id                -> modificar (incluye la lista de teléfonos)
//   DELETE /api/proveedores/:id                -> eliminar (el servidor responde 409 si tiene pedidos)
//
// Reglas que debe cumplir el servidor:
//   - Un proveedor sin pedidos (pedidos = 0) se puede eliminar; con pedidos solo se inactiva.
//   - Un proveedor sin pedidos hace más de 90 días pasa solo a "Inactivo" (tarea programada).

// Los tipos también pueden venir de una tabla "tipos_proveedor" o de un CHECK en la base de datos.
export const TIPOS = {
    Insumos: { etiqueta: "Insumos & Alimentos", icono: "egg_alt" },
    Bebidas: { etiqueta: "Bebidas & Refrescos", icono: "sports_bar" },
    Empaques: { etiqueta: "Empaques & Desechables", icono: "inventory_2" },
    Mantenimiento: { etiqueta: "Servicios & Mantenimiento", icono: "build" },
};

// "telefonos": solo dígitos; el PRIMERO es el activo y los demás son el historial (inactivos).
// "diasSinOrden": días desde el último pedido (null si nunca ha tenido uno).
export const PROVEEDORES = [
    { id: 1, nit: "900.432.891-4", nombre: "Lácteos del Caquetá S.A.S.", tipo: "Insumos", estado: "Activo", nota: "Proveedor Preferencial", telefonos: ["3115428901", "3208841290"], correo: "pedidos@lacteosdelcaqueta.co", direccion: "Km 4 Vía Morelia, Florencia, Caquetá", pedidos: 24, diasSinOrden: 6 },
    { id: 2, nit: "813.004.992-1", nombre: "Empaques del Sur Andino SAS", tipo: "Empaques", estado: "Activo", nota: "Cajas Kraft & Bolsas de Yute", telefonos: ["3187203341"], correo: "ventas@empaquesur.com.co", direccion: "Zona Industrial Los Comuneros, Pitalito, Huila", pedidos: 11, diasSinOrden: 14 },
    { id: 3, nit: "901.129.445-8", nombre: "Cervecería Artesanal del Macizo", tipo: "Bebidas", estado: "Inactivo", nota: "", telefonos: ["3159902104"], correo: "contacto@cervezamacizo.co", direccion: "Vereda Criollo, San Agustín, Huila", pedidos: 7, diasSinOrden: 120 },
    { id: 4, nit: "901.884.221-0", nombre: "Refractarios & Hornos del Valle", tipo: "Mantenimiento", estado: "Activo", nota: "", telefonos: ["3104439098", "6088361122"], correo: "soporte@hornoslaboyanos.com", direccion: "Carrera 4 # 11-28, Barrio Centro, Pitalito", pedidos: 0, diasSinOrden: null },
];
