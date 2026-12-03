import { useEffect, useState } from "react";
import mascota from "../../assets/mascota.png";
import { obtenerUsuario, iniciales } from "../../utils/session";
import { formatearPesos } from "../../utils/formato";
import { ORDENES, SEDES_FILTRO } from "../../data/ordenesPrueba";
import "./OrdenesAdmin.css";

const MESES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

// Estados de una orden: texto, ícono y si el ícono gira (en el horno)
const ESTADOS = {
    PENDIENTE: { etiqueta: "Pendiente por Horno", filtro: "Pendientes", icono: "hourglass_top" },
    HORNO: { etiqueta: "En Horno de Leña", filtro: "En Horno", icono: "cyclone", gira: true },
    LISTA: { etiqueta: "Lista para Servir", filtro: "Listas", icono: "check_circle" },
    CANCELADA: { etiqueta: "Orden Cancelada", filtro: "Canceladas", icono: "cancel" },
};

const RANGOS = [
    { clave: "hoy", etiqueta: "Hoy" },
    { clave: "ayer", etiqueta: "Ayer" },
    { clave: "semana", etiqueta: "Últimos 7 días" },
];

/* ---------- Utilidades ---------- */

const pad = (n) => String(n).padStart(2, "0");
const fechaDe = (diasAtras) => {
    const d = new Date();
    d.setDate(d.getDate() - diasAtras);
    return d;
};
const aISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const etiquetaFecha = (diasAtras) => {
    if (diasAtras === 0) return "Hoy";
    if (diasAtras === 1) return "Ayer";
    const d = fechaDe(diasAtras);
    return `${d.getDate()} ${MESES[d.getMonth()]}`;
};

// Para buscar sin importar tildes ni mayúsculas
const normalizar = (texto) =>
    texto
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();

const nombreSede = (clave) => SEDES_FILTRO.find((s) => s.clave === clave)?.nombre ?? clave;

// Una orden cancelada no suma al total
const totalDe = (orden) =>
    orden.estado === "CANCELADA" ? 0 : orden.items.reduce((suma, i) => suma + i.precio, 0);

const MESEROS = [...new Set(ORDENES.map((o) => o.mesero))].sort();

/* ---------- Piezas reutilizables ---------- */

const TarjetaOrden = ({ orden, onInspeccionar }) => {
    const estado = ESTADOS[orden.estado];
    const cancelada = orden.estado === "CANCELADA";

    return (
        <article className="ord-card" data-estado={orden.estado.toLowerCase()}>
            <div>
                <div className="ord-card__top">
                    <div className="ord-card__id">
                        <div className="ord-card__num">
                            <strong>#{orden.id}</strong>
                            <span className="ord-chip">
                                <span className={`material-symbols-outlined ${estado.gira ? "is-spin" : ""}`}>
                                    {estado.icono}
                                </span>
                                {estado.etiqueta}
                            </span>
                        </div>
                        <p className="ord-card__sede">
                            <span className="material-symbols-outlined">store</span>
                            {nombreSede(orden.sede)}
                        </p>
                    </div>
                    <span className="ord-hora">
                        <span className="material-symbols-outlined">schedule</span>
                        {orden.hora}
                    </span>
                </div>

                <div className="ord-cliente">
                    <div className="ord-cliente__who">
                        <span className="ord-avatar">{iniciales(orden.cliente)}</span>
                        <strong>{orden.cliente}</strong>
                    </div>
                    <span className="material-symbols-outlined ord-cliente__icon">
                        {cancelada ? "person_off" : orden.paraLlevar ? "takeout_dining" : "person_outline"}
                    </span>
                </div>

                <div className="ord-mesero">
                    <div className="ord-mesero__who">
                        <span className="ord-avatar ord-avatar--green">{iniciales(orden.mesero)}</span>
                        <div>
                            <span>Mesero a cargo</span>
                            <strong>{orden.mesero}</strong>
                        </div>
                    </div>
                    <span className="material-symbols-outlined">concierge</span>
                </div>

                <div className="ord-items">
                    {cancelada && <span className="ord-items__titulo">Detalle anulado</span>}
                    <ul className={cancelada ? "is-anulado" : ""}>
                        {orden.items.map((item) => (
                            <li key={item.nombre}>
                                <span>
                                    {item.cantidad}x {item.nombre}
                                </span>
                                <b>{formatearPesos(item.precio)} COP</b>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            <div className="ord-card__pie">
                <button type="button" className="ord-inspeccionar" onClick={() => onInspeccionar(orden)}>
                    <span>Inspeccionar</span>
                    <span className="material-symbols-outlined">arrow_forward</span>
                </button>
            </div>
        </article>
    );
};

const ModalOrden = ({ orden, onCerrar }) => {
    const estado = ESTADOS[orden.estado];

    // Cierra con Escape y bloquea el scroll de la página
    useEffect(() => {
        const esc = (e) => e.key === "Escape" && onCerrar();
        document.addEventListener("keydown", esc);
        document.body.style.overflow = "hidden";
        return () => {
            document.removeEventListener("keydown", esc);
            document.body.style.overflow = "";
        };
    }, [onCerrar]);

    return (
        <div
            className="ord-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ord-modal-titulo"
            onMouseDown={(e) => e.target === e.currentTarget && onCerrar()}
        >
            <div className="ord-modal__box" data-estado={orden.estado.toLowerCase()}>
                <header className="ord-modal__head">
                    <div className="ord-modal__title">
                        <div className="ord-modal__badge">#{orden.id}</div>
                        <div>
                            <div className="ord-modal__linea">
                                <h3 id="ord-modal-titulo">Orden #{orden.id}</h3>
                                <span className="ord-chip">{estado.etiqueta}</span>
                            </div>
                            <p>
                                Registrado a las {orden.hora} • {etiquetaFecha(orden.diasAtras)}
                            </p>
                        </div>
                    </div>
                    <button type="button" className="ord-icon-btn" aria-label="Cerrar" onClick={onCerrar}>
                        <span className="material-symbols-outlined">close</span>
                    </button>
                </header>

                <div className="ord-modal__body">
                    <div className="ord-modal__datos">
                        <div className="ord-dato">
                            <span className="material-symbols-outlined">storefront</span>
                            <div>
                                <span>Sede responsable</span>
                                <strong>{nombreSede(orden.sede)}</strong>
                            </div>
                        </div>
                        <div className="ord-dato ord-dato--green">
                            <span className="material-symbols-outlined">badge</span>
                            <div>
                                <span>Mesero que tomó la orden</span>
                                <strong>{orden.mesero}</strong>
                            </div>
                        </div>
                    </div>

                    <div className="ord-modal__cliente">
                        <div>
                            <span>Cliente asignado</span>
                            <strong>{orden.cliente}</strong>
                        </div>
                        <span className="material-symbols-outlined">account_circle</span>
                    </div>

                    <div>
                        <h4 className="ord-modal__sub">Composición del pedido</h4>
                        <ul className="ord-modal__items">
                            {orden.items.map((item) => (
                                <li key={item.nombre}>
                                    <div>
                                        <strong>
                                            {item.cantidad}x {item.nombre}
                                        </strong>
                                        <span>{item.detalle}</span>
                                    </div>
                                    <b>{formatearPesos(item.precio)}</b>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {orden.notas && (
                        <div className="ord-notas">
                            <span className="material-symbols-outlined">sticky_note_2</span>
                            <div>
                                <h4>Observaciones</h4>
                                <p>{orden.notas}</p>
                            </div>
                        </div>
                    )}
                </div>

                <footer className="ord-modal__pie">
                    <div className="ord-modal__total">
                        <span>Total de la orden</span>
                        <strong>{formatearPesos(totalDe(orden))} COP</strong>
                    </div>
                    <button type="button" className="ord-btn" onClick={onCerrar}>
                        Cerrar
                    </button>
                </footer>
            </div>
        </div>
    );
};

/* ---------- Página ---------- */

const OrdenesAdmin = () => {
    const usuario = obtenerUsuario();

    const [sede, setSede] = useState("Florencia");
    const [rango, setRango] = useState("hoy"); // hoy | ayer | semana | fecha
    const [fecha, setFecha] = useState(""); // fecha específica (AAAA-MM-DD)
    const [mesero, setMesero] = useState("ALL");
    const [estado, setEstado] = useState("ALL");
    const [busqueda, setBusqueda] = useState("");
    const [detalle, setDetalle] = useState(null);

    // TODO: en lugar de filtrar aquí, enviar estos filtros a GET /api/ordenes y mostrar lo que responda.
    const coincide = (o, { conEstado }) => {
        if (sede !== "ALL" && o.sede !== sede) return false;
        if (mesero !== "ALL" && o.mesero !== mesero) return false;
        if (conEstado && estado !== "ALL" && o.estado !== estado) return false;

        if (rango === "hoy" && o.diasAtras !== 0) return false;
        if (rango === "ayer" && o.diasAtras !== 1) return false;
        if (rango === "semana" && o.diasAtras > 6) return false;
        if (rango === "fecha" && aISO(fechaDe(o.diasAtras)) !== fecha) return false;

        const q = normalizar(busqueda.trim().replace(/^#/, ""));
        if (q && !String(o.id).includes(q) && !normalizar(o.cliente).includes(q)) return false;

        return true;
    };

    const sinEstado = ORDENES.filter((o) => coincide(o, { conEstado: false }));
    const visibles = sinEstado.filter((o) => estado === "ALL" || o.estado === estado);

    // KPIs: las órdenes de hoy en la sede elegida
    const deHoy = ORDENES.filter((o) => o.diasAtras === 0 && (sede === "ALL" || o.sede === sede));
    const canceladas = deHoy.filter((o) => o.estado === "CANCELADA").length;
    const listas = deHoy.filter((o) => o.estado === "LISTA").length;
    const pct = (n) => (deHoy.length ? Math.round((n / deHoy.length) * 100) : 0);

    const elegirRango = (clave) => {
        setRango(clave);
        setFecha("");
    };

    const elegirFecha = (valor) => {
        setFecha(valor);
        setRango(valor ? "fecha" : "hoy");
    };

    const restablecer = () => {
        setSede("ALL");
        setMesero("ALL");
        setEstado("ALL");
        setBusqueda("");
        elegirRango("hoy");
    };

    const cerrarDetalle = () => setDetalle(null);

    return (
        <div className="ord">
            {/* Banner */}
            <section className="ord-banner">
                <div className="ord-banner__content">
                    <div className="ord-banner__img">
                        <img src={mascota} alt="Mascota Chef Laboyano" />
                        <span className="ord-ping">
                            <i />
                            <b />
                        </span>
                    </div>
                    <div>
                        <h2>Control de Órdenes &amp; Despacho en Fogón</h2>
                        <p>
                            Supervisión operativa de salones para{" "}
                            <strong>{usuario?.nombre ?? "tu equipo"}</strong>. Registro y trazabilidad por
                            mesero en tiempo real.
                        </p>
                    </div>
                </div>
                <div className="ord-banner__glow" />
            </section>

            {/* KPIs */}
            <section className="ord-kpis">
                <div className="ord-kpi">
                    <div className="ord-kpi__top">
                        <span>Total órdenes hoy</span>
                        <div className="ord-kpi__icon">
                            <span className="material-symbols-outlined">receipt_long</span>
                        </div>
                    </div>
                    <strong>{deHoy.length}</strong>
                    <div
                        className="ord-bar"
                        role="progressbar"
                        aria-label="Órdenes listas"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={pct(listas)}
                        title={`${pct(listas)}% listas`}
                    >
                        <i style={{ width: `${pct(listas)}%` }} />
                    </div>
                </div>

                <div className="ord-kpi ord-kpi--error">
                    <div className="ord-kpi__top">
                        <span>Canceladas / Bajas</span>
                        <div className="ord-kpi__icon">
                            <span className="material-symbols-outlined">cancel</span>
                        </div>
                    </div>
                    <strong>{canceladas}</strong>
                    <div
                        className="ord-bar"
                        role="progressbar"
                        aria-label="Órdenes canceladas"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={pct(canceladas)}
                        title={`${pct(canceladas)}% canceladas`}
                    >
                        <i style={{ width: `${pct(canceladas)}%` }} />
                    </div>
                </div>
            </section>

            {/* Filtros */}
            <section className="ord-filtros">
                <div className="ord-filtros__fila">
                    <div className="ord-sede">
                        <label htmlFor="ord-sede">
                            <span className="material-symbols-outlined">storefront</span>
                            Sede operativa:
                        </label>
                        <div className="ord-select">
                            <select id="ord-sede" value={sede} onChange={(e) => setSede(e.target.value)}>
                                <option value="ALL">Todas las Sedes (Pitalito &amp; Florencia)</option>
                                {SEDES_FILTRO.map((s) => (
                                    <option key={s.clave} value={s.clave}>
                                        {s.nombre}
                                    </option>
                                ))}
                            </select>
                            <span className="material-symbols-outlined">expand_more</span>
                        </div>
                    </div>

                    <div className="ord-buscar">
                        <span className="material-symbols-outlined ord-buscar__lupa">search</span>
                        <input
                            type="search"
                            placeholder="Buscar por # de orden (ej. 106) o nombre de cliente..."
                            aria-label="Buscar orden"
                            value={busqueda}
                            onChange={(e) => setBusqueda(e.target.value)}
                        />
                        {busqueda && (
                            <button type="button" aria-label="Limpiar búsqueda" onClick={() => setBusqueda("")}>
                                <span className="material-symbols-outlined">close</span>
                            </button>
                        )}
                    </div>
                </div>

                <div className="ord-filtros__fila ord-filtros__fila--sec">
                    <div className="ord-filtros__grupo">
                        <div className="ord-rangos" role="group" aria-label="Rango de fechas">
                            {RANGOS.map((r) => (
                                <button
                                    key={r.clave}
                                    type="button"
                                    className={rango === r.clave ? "is-active" : ""}
                                    aria-pressed={rango === r.clave}
                                    onClick={() => elegirRango(r.clave)}
                                >
                                    {r.etiqueta}
                                </button>
                            ))}
                            <input
                                type="date"
                                className={rango === "fecha" ? "is-active" : ""}
                                aria-label="Seleccionar fecha específica"
                                title="Seleccionar fecha específica"
                                max={aISO(new Date())}
                                value={fecha}
                                onChange={(e) => elegirFecha(e.target.value)}
                            />
                        </div>

                        <div className="ord-select ord-select--mesero">
                            <select
                                aria-label="Filtrar por mesero"
                                value={mesero}
                                onChange={(e) => setMesero(e.target.value)}
                            >
                                <option value="ALL">Todos los Meseros</option>
                                {MESEROS.map((m) => (
                                    <option key={m} value={m}>
                                        Mesero: {m}
                                    </option>
                                ))}
                            </select>
                            <span className="material-symbols-outlined">badge</span>
                        </div>
                    </div>

                    <div className="ord-estados" role="group" aria-label="Estado de la orden">
                        <span className="ord-estados__label">Estado:</span>
                        <button
                            type="button"
                            className={`ord-pill ${estado === "ALL" ? "is-active" : ""}`}
                            aria-pressed={estado === "ALL"}
                            onClick={() => setEstado("ALL")}
                        >
                            Todos ({sinEstado.length})
                        </button>
                        {Object.entries(ESTADOS).map(([clave, e]) => (
                            <button
                                key={clave}
                                type="button"
                                data-estado={clave.toLowerCase()}
                                className={`ord-pill ${estado === clave ? "is-active" : ""}`}
                                aria-pressed={estado === clave}
                                onClick={() => setEstado(clave)}
                            >
                                <i />
                                {e.filtro}
                            </button>
                        ))}
                    </div>
                </div>
            </section>

            {/* Listado */}
            <section className="ord-lista">
                <div className="ord-lista__head">
                    <h3>Listado de Órdenes</h3>
                    <span className="ord-count" role="status">
                        {visibles.length} orden{visibles.length === 1 ? "" : "es"} encontrada
                        {visibles.length === 1 ? "" : "s"}
                    </span>
                </div>

                {visibles.length > 0 ? (
                    <div className="ord-grid">
                        {visibles.map((o) => (
                            <TarjetaOrden key={o.id} orden={o} onInspeccionar={setDetalle} />
                        ))}
                    </div>
                ) : (
                    <div className="ord-vacio">
                        <div className="ord-vacio__icon">
                            <span className="material-symbols-outlined">filter_alt_off</span>
                        </div>
                        <h4>No se encontraron órdenes</h4>
                        <p>
                            No hay coincidencias con los filtros de sede, fecha o mesero seleccionados. Intenta
                            restablecer los parámetros.
                        </p>
                        <button type="button" className="ord-btn ord-btn--main" onClick={restablecer}>
                            Restablecer todos los filtros
                        </button>
                    </div>
                )}
            </section>

            {detalle && <ModalOrden orden={detalle} onCerrar={cerrarDetalle} />}
        </div>
    );
};

export default OrdenesAdmin;
