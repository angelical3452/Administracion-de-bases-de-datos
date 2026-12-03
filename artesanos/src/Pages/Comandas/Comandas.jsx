import { useEffect, useState } from "react";
import "material-symbols/outlined.css";
import "./Comandas.css";
import mascota from "../../assets/mascota.png"



const FILTROS = [
    { id: "all", etiqueta: "Todas" },
    { id: "pending", etiqueta: "Pendientes" },
    { id: "in-progress", etiqueta: "En horno" },
    { id: "completed", etiqueta: "Listas" },
];

// estado del plato: pending | in-progress | ready | cancelled
// estacion: "horno" o "barra" (cambia el texto del botón intermedio)
const ORDENES = [
    {
        id: 104,
        estado: "in-progress",
        llegada: "19:42 (Hace 16 min)",
        mesero: "Valentina Rojas",
        platos: [
            { id: "104-1", cantidad: 1, nombre: "Pizza Especial Huilense", detalle: "Masa madre crujiente, queso asado de Florencia, trocitos de plátano maduro al horno.", estado: "ready", estacion: "horno" },
            { id: "104-2", cantidad: 1, nombre: "Pizza Cuatro Quesos de Masa Madre", detalle: "Borde tostado con sésamo, orégano fresco recién cosechado.", estado: "in-progress", estacion: "horno" },
            { id: "104-3", cantidad: 2, nombre: "Limonada de Coco Artesanal", detalle: "Con poco hielo, decorar con hojita de menta piperita.", estado: "ready", estacion: "barra" },
        ],
    },
    {
        id: 105,
        estado: "in-progress",
        llegada: "19:48 (Hace 10 min)",
        mesero: "Mateo Silva",
        platos: [
            { id: "105-1", cantidad: 1, nombre: "Pizza Rústica Laboyana", detalle: "Chorizo santandereano artesanal, albahaca y reducción de panela.", estado: "in-progress", estacion: "horno" },
            { id: "105-2", cantidad: 1, nombre: "Pan de Ajo con Queso Campesino", detalle: "Aceite de oliva infusionado, mantequilla dorada.", estado: "pending", estacion: "horno" },
        ],
    },
    {
        id: 106,
        estado: "completed",
        llegada: "19:55 (Hace 3 min)",
        mesero: "Carolina Gómez",
        platos: [
            { id: "106-1", cantidad: 2, nombre: "Pizza Margarita Clásica Napolitana", detalle: "Búfala fresca de Caquetá, hojas enteras de albahaca fresca al salir del horno.", estado: "ready", estacion: "horno" },
            { id: "106-2", cantidad: 1, nombre: "Soda Frutos Silvestres del Bosque", detalle: "Con hielo artesanal, almíbar de moras de montaña.", estado: "cancelled", estacion: "barra" },
        ],
    },
    {
        id: 107,
        estado: "pending",
        llegada: "20:04 (Hace 1 min)",
        mesero: "Valentina Rojas",
        platos: [
            { id: "107-1", cantidad: 1, nombre: "Pizza Pepperoni & Miel Picante", detalle: "Toque de miel infusionada en ají habanero artesanal.", estado: "pending", estacion: "horno" },
        ],
    },
];

const BADGE_ORDEN = {
    pending: { clase: "pendiente", texto: "Pendiente", punto: true },
    "in-progress": { clase: "proceso", texto: "En preparación", ping: true },
    completed: { clase: "lista", texto: "✓ ¡Orden lista para servir!" },
    cancelled: { clase: "cancelada", texto: "✕ Orden cancelada" },
};

const BADGE_PLATO = {
    pending: { clase: "pendiente", texto: "⏳ Pendiente" },
    "in-progress": { clase: "proceso", texto: "🔥 En proceso" },
    ready: { clase: "lista", texto: "✓ Preparado" },
    cancelled: { clase: "cancelada", texto: "✕ Cancelado" },
};

const Icono = ({ nombre, className = "" }) => (
    <span className={`material-symbols-outlined ${className}`} aria-hidden="true">
        {nombre}
    </span>
);

/* ---------- Modal cancelar plato ---------- */
const ModalCancelar = ({ plato, onCerrar }) => {
    useEffect(() => {
        const alTeclear = (e) => e.key === "Escape" && onCerrar();
        window.addEventListener("keydown", alTeclear);
        return () => window.removeEventListener("keydown", alTeclear);
    }, [onCerrar]);

    return (
        <div className="com-overlay" onMouseDown={(e) => e.target === e.currentTarget && onCerrar()}>
            <div className="com-modal" role="dialog" aria-modal="true">
                <div className="com-modal__cabecera">
                    <div className="com-modal__icono">
                        <Icono nombre="warning" />
                    </div>
                    <div>
                        <h3>Cancelar plato</h3>
                        <p>Notificará automáticamente al mesero</p>
                    </div>
                </div>

                <p className="com-modal__texto">
                    ¿Estás seguro de cancelar <strong>“{plato.nombre}”</strong> de la orden?
                </p>

                <div className="com-modal__acciones">
                    <button type="button" className="com-btn com-btn--texto" onClick={onCerrar}>
                        Mantener plato
                    </button>
                    <button type="button" className="com-btn com-btn--peligro" onClick={onCerrar}>
                        Confirmar cancelación
                    </button>
                </div>
            </div>
        </div>
    );
};

/* ---------- Plato ---------- */
const Plato = ({ plato, onCancelar }) => {
    const badge = BADGE_PLATO[plato.estado];
    const etiquetaProceso = plato.estacion === "barra" ? "En barra" : "En horno";

    return (
        <div className={`com-plato ${plato.estado === "cancelled" ? "com-plato--cancelado" : ""}`}>
            <div className="com-plato__fila">
                <div className="com-plato__info">
                    <span className="com-plato__cantidad">{plato.cantidad}x</span>
                    <div className="com-plato__texto">
                        <strong>{plato.nombre}</strong>
                        <span>{plato.detalle}</span>
                    </div>
                </div>
                <span className={`com-badge com-badge--${badge.clase}`}>{badge.texto}</span>
            </div>

            <div className="com-plato__acciones">
                <button
                    type="button"
                    className={`com-accion ${plato.estado === "pending" ? "com-accion--pendiente-activa" : "com-accion--pendiente"}`}
                >
                    Pendiente
                </button>
                <button
                    type="button"
                    className={`com-accion ${plato.estado === "in-progress" ? "com-accion--proceso-activa" : "com-accion--proceso"}`}
                >
                    {etiquetaProceso}
                </button>
                <button
                    type="button"
                    className={`com-accion ${plato.estado === "ready" ? "com-accion--lista-activa" : "com-accion--lista"}`}
                >
                    Listo
                </button>
                <button type="button" className="com-accion com-accion--cerrar" onClick={() => onCancelar(plato)} aria-label={`Cancelar ${plato.nombre}`}>
                    <Icono nombre="close" />
                </button>
            </div>
        </div>
    );
};

/* ---------- Tarjeta de orden ---------- */
const TarjetaOrden = ({ orden, onCancelar }) => {
    const badge = BADGE_ORDEN[orden.estado];

    return (
        <article className="com-orden">
            <header className="com-orden__cabecera">
                <div>
                    <h3>Orden #{orden.id}</h3>
                    <span className="com-orden__llegada">
                        <Icono nombre="schedule" />
                        Llegada: {orden.llegada}
                    </span>
                </div>
                <span className={`com-badge com-badge--${badge.clase} com-badge--grande ${orden.estado === "completed" ? "com-badge--sombra" : ""}`}>
                    {badge.ping && <span className="com-ping" />}
                    {badge.punto && <span className="com-punto" />}
                    {badge.texto}
                </span>
            </header>

            <div className="com-orden__mesero">
                <span>
                    <Icono nombre="person" />
                    Mesero: <strong>{orden.mesero}</strong>
                </span>
                <span className="com-sync">
                    <span className="com-sync__punto" />
                    Sincronizado
                </span>
            </div>

            <div className="com-platos">
                {orden.platos.map((p) => (
                    <Plato key={p.id} plato={p} onCancelar={onCancelar} />
                ))}
            </div>

            <button type="button" className="com-completar">
                <Icono nombre="done_all" />
                Completar orden completa
            </button>
        </article>
    );
};

/* ---------- Página ---------- */
const Comandas = () => {
    const [filtro, setFiltro] = useState("all");
    const [silencio, setSilencio] = useState(false);
    const [cancelando, setCancelando] = useState(null);

    const visibles = ORDENES.filter((o) => filtro === "all" || o.estado === filtro);

    return (
        <section className="com-pagina">
            {/* Encabezado */}
            <div className="com-banner">
                <div className="com-banner__brillo com-banner__brillo--a" aria-hidden="true" />
                <div className="com-banner__brillo com-banner__brillo--b" aria-hidden="true" />

                <div className="com-banner__texto">
                    <h1>Comandas de cocina &amp; KDS</h1>
                    <p>
                        Control de flujo artesanal a la leña. Marca los platos en preparación o terminados para alertar de
                        inmediato al equipo de sala.
                    </p>
                </div>

                <div className="com-chef">
                    <div className="com-chef__imagen">
                        <img src={mascota} alt="Mascota chef laboyano" />
                    </div>
                    <div className="com-chef__texto">
                        <span>Chef Laboyano</span>
                        <em>«¡Cuidando cada segundo en el horno!»</em>
                    </div>
                </div>
            </div>

            {/* Barra de filtros */}
            <div className="com-barra">
                <div className="com-filtros" role="tablist" aria-label="Filtrar órdenes">
                    {FILTROS.map((f) => (
                        <button
                            key={f.id}
                            type="button"
                            role="tab"
                            aria-selected={filtro === f.id}
                            className={`com-filtro ${filtro === f.id ? "com-filtro--activo" : ""}`}
                            onClick={() => setFiltro(f.id)}
                        >
                            {f.etiqueta}
                            {f.id === "all" && ` (${ORDENES.length})`}
                        </button>
                    ))}
                </div>

                <div className="com-barra__derecha">
                    <div className="com-orden-por">
                        <Icono nombre="sort" className="com-texto-primario" />
                        <strong>Orden:</strong>
                        <span>Más antiguas primero (hora de llegada)</span>
                    </div>
                    <button
                        type="button"
                        className={`com-sonido ${silencio ? "com-sonido--silencio" : ""}`}
                        onClick={() => setSilencio((s) => !s)}
                        title="Alerta sonora de cocina"
                        aria-pressed={silencio}
                        aria-label="Alerta sonora de cocina"
                    >
                        <Icono nombre={silencio ? "volume_off" : "volume_up"} />
                    </button>
                </div>
            </div>

            {/* Órdenes */}
            {visibles.length === 0 ? (
                <div className="com-vacio">
                    <Icono nombre="receipt_long" />
                    <h4>No hay órdenes en este estado</h4>
                    <p>Cuando lleguen nuevas comandas aparecerán aquí.</p>
                </div>
            ) : (
                <div className="com-rejilla">
                    {visibles.map((o) => (
                        <TarjetaOrden key={o.id} orden={o} onCancelar={setCancelando} />
                    ))}
                </div>
            )}

            {cancelando && <ModalCancelar plato={cancelando} onCerrar={() => setCancelando(null)} />}
        </section>
    );
};

export default Comandas;
