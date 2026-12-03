// Datos de prueba de la pantalla de Órdenes.  //borrar
// TODO: reemplazar por la API:
//   GET /api/ordenes?sede=&estado=&mesero=&desde=&hasta=&q=   -> lista filtrada en el servidor
//   GET /api/ordenes/resumen?sede=&fecha=                      -> KPIs del día
//   GET /api/ordenes/:id                                       -> detalle de una orden
//   GET /api/sedes                                             -> opciones del filtro de sede

// "clave" es el valor que se compara en los filtros; "nombre" es lo que ve el usuario
export const SEDES_FILTRO = [
    { clave: "Florencia", nombre: "Sede Florencia (Principal)" },
    { clave: "Pitalito", nombre: "Sede Pitalito (Centro Laboyano)" },
];

// Estados posibles: PENDIENTE, HORNO, LISTA, CANCELADA
// "diasAtras" evita fechas fijas: 0 = hoy, 1 = ayer...
// "precio" es el valor de la línea (la cantidad ya está incluida).
export const ORDENES = [
    {
        id: 106,
        cliente: "Andrés Felipe Morales",
        mesero: "Valentina Rojas",
        sede: "Florencia",
        estado: "HORNO",
        hora: "19:42",
        diasAtras: 0,
        items: [
            { cantidad: 2, nombre: "Pizza Artesanal Cuatro Quesos Laboyanos", detalle: "Masa madre leudada 48 hrs • Masa delgada", precio: 56000 },
            { cantidad: 1, nombre: "Pan de Ajo Campesino con Finas Hierbas", detalle: "Mantequilla del Huila", precio: 12500 },
            { cantidad: 1, nombre: "Limonada de Panela & Albahaca (Jarra)", detalle: "Bebida fría artesanal", precio: 14000 },
        ],
        notas: "El cliente solicita corte en 8 porciones y adición extra de albahaca fresca al salir del fogón.",
    },
    {
        id: 105,
        cliente: "Camila Rivera Ortiz",
        mesero: "Mateo Silva",
        sede: "Florencia",
        estado: "LISTA",
        hora: "19:35",
        diasAtras: 0,
        paraLlevar: true,
        items: [
            { cantidad: 1, nombre: "Pizza Campesina Laboyana (Grande)", detalle: "Maíz tierno, tocineta y salsa de la casa", precio: 38000 },
            { cantidad: 1, nombre: "Calzone Rústico de Champiñones y Albahaca", detalle: "Relleno abundante de queso campesino", precio: 22000 },
        ],
        notas: "Empacar para llevar con salsa tártara artesanal adicional.",
    },
    {
        id: 104,
        cliente: "Héctor Fabio Guzmán",
        mesero: "Carlos Gómez",
        sede: "Pitalito",
        estado: "PENDIENTE",
        hora: "19:28",
        diasAtras: 0,
        items: [
            { cantidad: 1, nombre: "Pizza Tradicional Hawaiana en Masa Madre", detalle: "Piña caramelizada con panela y jamón artesano", precio: 32000 },
        ],
        notas: "Masa bien tostada en piso de piedra volcánica.",
    },
    {
        id: 103,
        cliente: "Mariana Restrepo",
        mesero: "Valentina Rojas",
        sede: "Florencia",
        estado: "HORNO",
        hora: "19:15",
        diasAtras: 0,
        items: [
            { cantidad: 1, nombre: "Pizza Margherita Clásica Bufalina", detalle: "Mozzarella de búfala y hojas de albahaca viva", precio: 34000 },
            { cantidad: 2, nombre: "Cerveza Artesanal Huila Golden Ale", detalle: "330ml - Helada", precio: 18000 },
        ],
        notas: "Bebidas servidas de inmediato en copa con hielo.",
    },
    {
        id: 102,
        cliente: "Julián Vargas",
        mesero: "Mateo Silva",
        sede: "Florencia",
        estado: "CANCELADA",
        hora: "18:50",
        diasAtras: 0,
        items: [
            { cantidad: 1, nombre: "Pizza Serrana con Jamón Curado", detalle: "Cancelación autorizada por administración", precio: 39000 },
        ],
        notas: "El cliente solicitó traslado a Sede Pitalito por cambio de itinerario familiar.",
    },
    {
        id: 101,
        cliente: "Sofía Beltrán",
        mesero: "Lucía Paredes",
        sede: "Pitalito",
        estado: "LISTA",
        hora: "20:10",
        diasAtras: 1,
        items: [
            { cantidad: 1, nombre: "Pizza Especial Artesanos Familiar", detalle: "Jamón serrano, champiñones y queso campesino", precio: 62000 },
            { cantidad: 2, nombre: "Gaseosa 1.5L Manzana Postobón", detalle: "Helada", precio: 16000 },
        ],
        notas: "",
    },
    {
        id: 100,
        cliente: "Diego Pérez",
        mesero: "Carlos Gómez",
        sede: "Florencia",
        estado: "LISTA",
        hora: "13:05",
        diasAtras: 3,
        items: [
            { cantidad: 1, nombre: "Pizza Campesina Laboyana Mediana", detalle: "Maíz tierno, tocineta y salsa de la casa", precio: 34000 },
        ],
        notas: "",
    },
];
