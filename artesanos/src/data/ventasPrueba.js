// Datos de prueba de la pantalla de Ventas.  //borrar
// TODO: reemplazar por la API:
//   GET   /api/ordenes?estado=pendiente_cobro   -> ORDENES_PENDIENTES
//   GET   /api/ventas?turno=actual              -> VENTAS_INICIALES
//   POST  /api/ventas                           -> registrar el cobro de una orden
//   PATCH /api/ventas/:id                       -> corregir método de pago o anular (con motivo)

// El "precio" de cada línea ya es el valor de esa línea (cantidad incluida).
export const ORDENES_PENDIENTES = [
    {
        id: "106",
        cliente: "Carolina Gómez",
        etiqueta: "Orden #106 • Cocina Horno de Leña",
        items: [
            { nombre: "Pizza Margarita Clásica (Masa Madre)", cantidad: 1, precio: 38000 },
            { nombre: "Soda Frutos Silvestres del Huila", cantidad: 2, precio: 16000 },
            { nombre: "Porción Pan de Ajo Horneado", cantidad: 1, precio: 4000 },
        ],
    },
    {
        id: "105",
        cliente: "Mateo Silva",
        etiqueta: "Orden #105 • Entrega Inmediata",
        items: [
            { nombre: "Pizza Campesina Laboyana Mediana", cantidad: 1, precio: 34000 },
            { nombre: "Cerveza Artesanal Huilense 330ml", cantidad: 1, precio: 8500 },
        ],
    },
    {
        id: "107",
        cliente: "Andrea Restrepo",
        etiqueta: "Orden #107 • Mesa Familiar",
        items: [
            { nombre: "Pizza Especial Artesanos Familiar", cantidad: 1, precio: 62000 },
            { nombre: "Gaseosa 1.5L Manzana Postobón", cantidad: 1, precio: 8000 },
            { nombre: "Torta Rústica de Chocolate & Café", cantidad: 2, precio: 16000 },
        ],
    },
];

export const VENTAS_INICIALES = [
    { numero: 34, cliente: "Valentina Rojas", orden: "104", hora: "20:12", total: 74000, metodo: "efectivo", estado: "cobrada" },
    { numero: 33, cliente: "Andrés Molina", orden: "102", hora: "19:48", total: 52000, metodo: "transferencia", estado: "cobrada" },
    { numero: 32, cliente: "Lucía Cárdenas", orden: "101", hora: "19:25", total: 115000, metodo: "tarjeta", estado: "cobrada" },
    { numero: 31, cliente: "Fabián Torres", orden: "099", hora: "19:02", total: 35000, metodo: "efectivo", estado: "cobrada" },
];

// Ventas del turno que no se listan en la tabla (14 ventas por $964.000).
// Con las 4 de arriba el turno suma 18 ventas y $1.240.000.
export const BASE_TURNO = { total: 964000, cantidad: 14 };
