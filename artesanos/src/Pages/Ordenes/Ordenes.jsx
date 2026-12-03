import { useEffect, useState } from "react";
import "material-symbols/outlined.css";
import "./Ordenes.css";

// Plantilla visual: datos de ejemplo, sin lógica de negocio ni backend.
const MESERO = "Valentina Rojas";

const CATEGORIAS = [
    { id: "all", etiqueta: "Todos" },
    { id: "pizza", etiqueta: "🍕 Pizzas artesanales" },
    { id: "limonadas", etiqueta: "🍋 Limonadas" },
    { id: "sodas", etiqueta: "🫐 Sodas" },
    { id: "bebidas", etiqueta: "🍻 Bebidas y cervezas" },
];

const PLATOS = [
    { id: 1, nombre: "Pizza Margarita Artesanal", precio: 34000, categoria: "pizza", icono: "local_pizza" },
    { id: 2, nombre: "Pizza Huilense Especial", precio: 42000, categoria: "pizza", icono: "local_pizza" },
    { id: 3, nombre: "Pizza Cuatro Quesos", precio: 38000, categoria: "pizza", icono: "local_pizza" },
    { id: 4, nombre: "Limonada de Panela", precio: 12000, categoria: "limonadas", icono: "local_bar" },
    { id: 5, nombre: "Soda Frutos Rojos", precio: 14500, categoria: "sodas", icono: "water_full" },
    { id: 6, nombre: "Cerveza Huila Pale Ale", precio: 16000, categoria: "bebidas", icono: "sports_bar" },
];

const CLIENTES = [
    "Carlos Méndez Triana (314 892 4110)",
    "Laura Gómez Peña (311 405 8892)",
    "Mateo Silva Rojas (320 671 2290)",
    "Sofía Perdomo Andrade (318 554 1902)",
    "Julián Cuéllar Buendía (310 993 7412)",
    "Cliente ocasional / sin registro",
];

const BORRADOR = [
    { nombre: "Pizza Margarita Artesanal", precio: 34000, cantidad: 1, nota: "Masa bien dorada y crocante" },
    { nombre: "Limonada de Panela", precio: 12000, cantidad: 2, nota: "Hielo al vaso aparte" },
];

const ORDENES = [
    {
        id: "ORD-1082",
        estado: "horno",
        fecha: "29 de nov de 2026 • 06:40 p. m.",
        cliente: "Mateo Silva Rojas",
        telefono: "320 671 2290",
        mesero: "Valentina Rojas",
        items: [
            { nombre: "Pizza Huilense Especial", precio: 42000, cantidad: 1, nota: "Poco plátano, más queso" },
            { nombre: "Cerveza Huila Pale Ale", precio: 16000, cantidad: 2, nota: "Vasos bien fríos" },
        ],
    },
    {
        id: "ORD-1083",
        estado: "pendiente",
        fecha: "29 de nov de 2026 • 07:10 p. m.",
        cliente: "Laura Gómez Peña",
        telefono: "311 405 8892",
        mesero: "Valentina Rojas",
        items: [
            { nombre: "Pizza Cuatro Quesos", precio: 38000, cantidad: 1, nota: "Sin orégano espolvoreado" },
            { nombre: "Soda Frutos Rojos", precio: 14500, cantidad: 1, nota: "Con doble hielo" },
        ],
    },
    {
        id: "ORD-1081",
        estado: "facturada",
        fecha: "29 de nov de 2026 • 06:15 p. m.",
        cliente: "Julián Cuéllar Buendía",
        telefono: "310 993 7412",
        mesero: "Andrés Morales",
        items: [{ nombre: "Pizza Margarita Artesanal", precio: 34000, cantidad: 2, nota: "Albahaca fresca entera" }],
    },
    {
        id: "ORD-1084",
        estado: "lista",
        fecha: "29 de nov de 2026 • 07:22 p. m.",
        cliente: "Sofía Perdomo Andrade",
        telefono: "318 554 1902",
        mesero: "Andrés Morales",
        items: [
            { nombre: "Pizza Margarita Artesanal", precio: 34000, cantidad: 1, nota: "Para llevar el excedente" },
            { nombre: "Limonada de Panela", precio: 12000, cantidad: 1, nota: "Poco dulce" },
        ],
    },
];

const ESTADOS = {
    pendiente: { etiqueta: "Pendiente", clase: "pendiente", icono: "schedule" },
    horno: { etiqueta: "En horno", clase: "horno", icono: "local_fire_department" },
    lista: { etiqueta: "Lista", clase: "lista", icono: "check" },
    facturada: { etiqueta: "Facturada", clase: "facturada", icono: "receipt" },
    cancelada: { etiqueta: "Cancelada", clase: "cancelada", icono: "block" },
};


const cop = (n) => "$" + Math.round(n).toLocaleString("es-CO") + " COP";

const Icono = ({ nombre, className = "" }) => (
    <span className={`material-symbols-outlined ${className}`} aria-hidden="true">
        {nombre}
    </span>
);

/* ---------- Modal base ---------- */
const Modal = ({ onCerrar, ancho = "md", children }) => {
    useEffect(() => {
        const alTeclear = (e) => e.key === "Escape" && onCerrar();
        window.addEventListener("keydown", alTeclear);
        return () => window.removeEventListener("keydown", alTeclear);
    }, [onCerrar]);

    return (
        <div className="ord-overlay" onMouseDown={(e) => e.target === e.currentTarget && onCerrar()}>
            <div className={`ord-modal ord-modal--${ancho}`} role="dialog" aria-modal="true">
                {children}
            </div>
        </div>
    );
};

/* ---------- Modal: modificar orden ---------- */
const ModalEditar = ({ orden, onCerrar }) => (
    <Modal onCerrar={onCerrar} ancho="lg">
        <div className="ord-modal__cabecera ord-modal__cabecera--fija">
            <div>
                <div className="ord-fila">
                    <span className="ord-modal__codigo">{orden.id}</span>
                    <span className="ord-chip ord-chip--secundario">Modo edición</span>
                </div>
                <span className="ord-texto-suave">{orden.cliente}</span>
            </div>
            <button type="button" className="ord-btn-icono" onClick={onCerrar} aria-label="Cerrar">
                <Icono nombre="close" />
            </button>
        </div>

        <div className="ord-modal__cuerpo ord-modal__cuerpo--scroll">
            <div className="ord-caja">
                <label className="ord-caja__titulo" htmlFor="ord-agregar-plato">Agregar otro plato a esta comanda:</label>
                <div className="ord-fila ord-fila--gap">
                    <select id="ord-agregar-plato" className="ord-select">
                        {PLATOS.map((p) => (
                            <option key={p.id}>{p.nombre} - {cop(p.precio)}</option>
                        ))}
                    </select>
                    <button type="button" className="ord-btn ord-btn--secundario">
                        <Icono nombre="add" />
                        Agregar
                    </button>
                </div>
            </div>

            <div className="ord-pila">
                <span className="ord-rotulo">Platos en la comanda</span>
                {orden.items.map((item) => (
                    <div key={item.nombre} className="ord-linea">
                        <div className="ord-linea__arriba">
                            <strong>{item.nombre}</strong>
                            <button type="button" className="ord-btn-icono ord-btn-icono--peligro" aria-label="Quitar plato">
                                <Icono nombre="delete" />
                            </button>
                        </div>
                        <div className="ord-linea__arriba">
                            <div className="ord-stepper">
                                <button type="button" aria-label="Quitar uno">-</button>
                                <span>{item.cantidad}</span>
                                <button type="button" aria-label="Agregar uno">+</button>
                            </div>
                            <strong>{cop(item.precio * item.cantidad)}</strong>
                        </div>
                        <input type="text" className="ord-nota" defaultValue={item.nota} placeholder="Nota de preparación..." />
                    </div>
                ))}
            </div>
        </div>

        <div className="ord-modal__pie">
            <button type="button" className="ord-btn ord-btn--texto" onClick={onCerrar}>Descartar cambios</button>
            <button type="button" className="ord-btn ord-btn--primario ord-btn--grande" onClick={onCerrar}>
                <Icono nombre="check_circle" />
                Guardar cambios
            </button>
        </div>
    </Modal>
);

/* ---------- Modal: cancelar orden ---------- */
const ModalCancelar = ({ orden, onCerrar }) => (
    <Modal onCerrar={onCerrar} ancho="lg">
        <div className="ord-alerta">
            <Icono nombre="warning" className="ord-alerta__icono" />
            <div>
                <h3>¿Cancelar orden #{orden.id}?</h3>
                <p>
                    La orden cambiará al estado <strong>Cancelada</strong> pero <strong>no será borrada del sistema</strong>,
                    para conservar la trazabilidad operativa y contable del restaurante.
                </p>
            </div>
        </div>
        <div className="ord-modal__cuerpo">
            <div className="ord-modal__acciones">
                <button type="button" className="ord-btn ord-btn--texto" onClick={onCerrar}>Regresar sin cancelar</button>
                <button type="button" className="ord-btn ord-btn--peligro" onClick={onCerrar}>
                    <Icono nombre="cancel" />
                    Confirmar cancelación
                </button>
            </div>
        </div>
    </Modal>
);

/* ---------- Tarjeta de orden ---------- */
const TarjetaOrden = ({ orden, onEditar, onCancelar }) => {
    const estado = ESTADOS[orden.estado];
    const esMia = orden.mesero === MESERO;
    const puedeEditar = esMia && orden.estado !== "facturada" && orden.estado !== "cancelada";

    return (
        <article className="ord-orden">
            <div className="ord-orden__principal">
                <header className="ord-orden__cabecera">
                    <div>
                        <span className="ord-orden__codigo">{orden.id}</span>
                        <span className="ord-orden__tipo">Comanda presencial</span>
                    </div>
                    <div className="ord-orden__estado">
                        <span className={`ord-estado ord-estado--${estado.clase}`}>
                            <Icono nombre={estado.icono} />
                            {estado.etiqueta}
                        </span>
                        <span className="ord-texto-suave">{orden.fecha}</span>
                    </div>
                </header>

                <dl className="ord-datos">
                    <div><dt>Comensal:</dt><dd>{orden.cliente}</dd></div>
                    <div><dt>Teléfono:</dt><dd>{orden.telefono}</dd></div>
                    <div className="ord-datos__mesero">
                        <dt>Mesero a cargo:</dt>
                        <dd className={esMia ? "ord-texto-secundario" : ""}>{orden.mesero}{esMia && " (Tú)"}</dd>
                    </div>
                </dl>

                <div className="ord-pila ord-pila--corta">
                    <span className="ord-rotulo">Detalle de platos</span>
                    <div className="ord-detalle">
                        {orden.items.map((item) => (
                            <div key={item.nombre} className="ord-detalle__fila">
                                <div>
                                    <strong>{item.cantidad}x {item.nombre}</strong>
                                    {item.nota && <em>Nota: “{item.nota}”</em>}
                                </div>
                                <span>{cop(item.precio * item.cantidad)}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <footer className="ord-orden__pie">
                {puedeEditar ? (
                    <div className="ord-orden__botones">
                        <button type="button" className="ord-btn-orden ord-btn-orden--editar" onClick={() => onEditar(orden)}>
                            <Icono nombre="edit" />
                            Modificar
                        </button>
                        <button type="button" className="ord-btn-orden ord-btn-orden--cancelar" onClick={() => onCancelar(orden)}>
                            <Icono nombre="cancel" />
                            Cancelar
                        </button>
                    </div>
                ) : (
                    <div className="ord-bloqueo">
                        <Icono nombre="lock" />
                        {orden.estado === "cancelada"
                            ? "Orden cancelada (conservada para trazabilidad)"
                            : orden.estado === "facturada"
                                ? "Solo lectura - ya facturada por caja"
                                : "Solo lectura - registrada por otro mesero"}
                    </div>
                )}
            </footer>
        </article>
    );
};

/* ---------- Vista: tomar y registrar orden ---------- */
const VistaCrear = ({ onNuevoCliente }) => {
    const [categoria, setCategoria] = useState("all");
    const platos = PLATOS.filter((p) => categoria === "all" || p.categoria === categoria);

    return (
        <div className="ord-crear">
            <div className="ord-crear__izquierda">
                <div className="ord-tarjeta">
                    <div className="ord-fila ord-fila--entre">
                        <div className="ord-fila ord-fila--gap">
                            <span className="ord-crear__codigo">#ORD-1085</span>
                            <span className="ord-estado ord-estado--pendiente">
                                <span className="ord-punto" />
                                Estado: Pendiente
                            </span>
                        </div>
                        <div className="ord-fecha">
                            <Icono nombre="event" className="ord-texto-secundario" />
                            <div>
                                <span className="ord-rotulo">Fecha y hora</span>
                                <strong>Hoy • 09:13 p. m.</strong>
                            </div>
                        </div>
                    </div>

                    <div className="ord-campo">
                        <div className="ord-fila ord-fila--entre">
                            <label htmlFor="ord-cliente" className="ord-etiqueta-icono">
                                <Icono nombre="person" />
                                Cliente *
                            </label>
                        </div>
                        <select id="ord-cliente" className="ord-select">
                            {CLIENTES.map((c) => (
                                <option key={c}>{c}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="ord-categorias" role="tablist" aria-label="Categorías del menú">
                    {CATEGORIAS.map((c) => (
                        <button
                            key={c.id}
                            type="button"
                            role="tab"
                            aria-selected={categoria === c.id}
                            className={`ord-pastilla ${categoria === c.id ? "ord-pastilla--activa" : ""}`}
                            onClick={() => setCategoria(c.id)}
                        >
                            {c.etiqueta}
                        </button>
                    ))}
                </div>

                <div className="ord-platos">
                    {platos.map((p) => (
                        <div key={p.id} className="ord-plato">
                            <div className="ord-plato__cuerpo">
                                <div className="ord-plato__imagen">
                                    <Icono nombre={p.icono} />
                                </div>
                                <h4>{p.nombre}</h4>
                            </div>
                            <div className="ord-plato__pie">
                                <span className="ord-plato__precio">{cop(p.precio)}</span>
                                <button type="button" className="ord-btn ord-btn--primario ord-btn--chico">
                                    <Icono nombre="add" />
                                    Agregar
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <aside className="ord-comanda">
                <div className="ord-comanda__cabecera">
                    <Icono nombre="receipt_long" className="ord-texto-primario" />
                    <h3>Comanda actual</h3>
                </div>

                <div className="ord-pila">
                    {BORRADOR.map((item) => (
                        <div key={item.nombre} className="ord-linea">
                            <div className="ord-linea__arriba">
                                <div className="ord-linea__nombre">
                                    <strong>{item.nombre}</strong>
                                    <span className="ord-texto-primario">{cop(item.precio)} c/u</span>
                                </div>
                                <button type="button" className="ord-btn-icono ord-btn-icono--peligro" aria-label="Quitar plato">
                                    <Icono nombre="close" />
                                </button>
                            </div>
                            <div className="ord-linea__arriba">
                                <div className="ord-stepper">
                                    <button type="button" aria-label="Quitar uno">-</button>
                                    <span>{item.cantidad}</span>
                                    <button type="button" aria-label="Agregar uno">+</button>
                                </div>
                                <strong>{cop(item.precio * item.cantidad)}</strong>
                            </div>
                            <input type="text" className="ord-nota" defaultValue={item.nota} placeholder="Nota de preparación (ej: sin cebolla)..." />
                        </div>
                    ))}
                </div>

                <button type="button" className="ord-btn ord-btn--primario ord-btn--bloque">
                    <Icono nombre="send" />
                    Confirmar y registrar comanda (enviar a cocina)
                </button>
            </aside>
        </div>
    );
};

/* ---------- Vista: listado de órdenes ---------- */
const VistaLista = ({ onEditar, onCancelar }) => {
    const [filtro, setFiltro] = useState("mine");
    const [busqueda, setBusqueda] = useState("");

    const mias = ORDENES.filter((o) => o.mesero === MESERO);
    const base = filtro === "mine" ? mias : ORDENES;
    const q = busqueda.trim().toLowerCase();
    const visibles = base.filter(
        (o) => o.id.toLowerCase().includes(q) || o.cliente.toLowerCase().includes(q) || o.mesero.toLowerCase().includes(q)
    );

    return (
        <>
            <div className="ord-barra">
                <div className="ord-fila ord-fila--gap ord-fila--envolver">
                    <button
                        type="button"
                        className={`ord-filtro ${filtro === "mine" ? "ord-filtro--activo" : ""}`}
                        onClick={() => setFiltro("mine")}
                    >
                        <Icono nombre="badge" />
                        Mis órdenes registradas ({MESERO.split(" ")[0]})
                        <span className="ord-filtro__contador">{mias.length}</span>
                    </button>
                    <button
                        type="button"
                        className={`ord-filtro ${filtro === "all" ? "ord-filtro--activo" : ""}`}
                        onClick={() => setFiltro("all")}
                    >
                        <Icono nombre="domain" />
                        Todas las órdenes de la sede
                        <span className="ord-filtro__contador">{ORDENES.length}</span>
                    </button>
                </div>

                <div className="ord-buscador">
                    <Icono nombre="search" />
                    <input
                        type="text"
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                        placeholder="Buscar cliente o #ORD..."
                        aria-label="Buscar órdenes"
                    />
                </div>
            </div>

            {visibles.length === 0 ? (
                <div className="ord-vacio">
                    <Icono nombre="receipt_long" />
                    <h4>No se encontraron órdenes</h4>
                    <p>Prueba cambiando los filtros o toma una nueva orden.</p>
                </div>
            ) : (
                <div className="ord-rejilla">
                    {visibles.map((o) => (
                        <TarjetaOrden key={o.id} orden={o} onEditar={onEditar} onCancelar={onCancelar} />
                    ))}
                </div>
            )}
        </>
    );
};

/* ---------- Página ---------- */
const Ordenes = () => {
    const [vista, setVista] = useState("list");
    const [modalCliente, setModalCliente] = useState(false);
    const [editando, setEditando] = useState(null);
    const [cancelando, setCancelando] = useState(null);

    const activas = ORDENES.filter((o) => o.estado !== "facturada" && o.estado !== "cancelada").length;

    return (
        <section className="ord-pagina">
            <div className="ord-cabecera">
                <div className="ord-cabecera__interior">
                    <div className="ord-fila ord-fila--gap">
                        <div className="ord-cabecera__icono">
                            <Icono nombre="restaurant" />
                        </div>
                        <h1>Terminal Mesero</h1>
                    </div>

                    <div className="ord-tabs" role="tablist">
                        <button
                            type="button"
                            role="tab"
                            aria-selected={vista === "create"}
                            className={`ord-tab ${vista === "create" ? "ord-tab--activa" : ""}`}
                            onClick={() => setVista("create")}
                        >
                            <Icono nombre="add_circle" />
                            Tomar y registrar orden
                        </button>
                        <button
                            type="button"
                            role="tab"
                            aria-selected={vista === "list"}
                            className={`ord-tab ${vista === "list" ? "ord-tab--activa" : ""}`}
                            onClick={() => setVista("list")}
                        >
                            <Icono nombre="receipt_long" />
                            Órdenes de la sede
                            <span className="ord-tab__contador">{activas}</span>
                        </button>
                    </div>
                </div>
            </div>

            <div className="ord-contenido">
                {vista === "create" ? (
                    <VistaCrear onNuevoCliente={() => setModalCliente(true)} />
                ) : (
                    <VistaLista onEditar={setEditando} onCancelar={setCancelando} />
                )}
            </div>

            {modalCliente && <ModalNuevoCliente onCerrar={() => setModalCliente(false)} />}
            {editando && <ModalEditar key={editando.id} orden={editando} onCerrar={() => setEditando(null)} />}
            {cancelando && <ModalCancelar orden={cancelando} onCerrar={() => setCancelando(null)} />}
        </section>
    );
};

export default Ordenes;
