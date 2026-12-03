import { useEffect, useState } from "react";
import "material-symbols/outlined.css";
import "./Productos.css";

// Plantilla visual: datos de ejemplo, sin lógica de negocio ni backend.

const TIPOS = [
    { valor: "Materia Prima / Ingredientes", corto: "Materia Prima", icono: "eco", clase: "materia" },
    { valor: "Lácteos & Quesos", corto: "Lácteos & Quesos", icono: "bakery_dining", clase: "lacteos" },
    { valor: "Harinas & Masas", corto: "Harinas & Masas", icono: "grain", clase: "harinas" },
    { valor: "Empaques & Desechables", corto: "Empaques & Desechables", icono: "package_2", clase: "empaques" },
    { valor: "Condimentos & Salsas", corto: "Condimentos & Salsas", icono: "soup_kitchen", clase: "condimentos" },
];

// usado: tiene movimientos de stock / recetas (si es false se puede borrar)
const PRODUCTOS = [
    { id: "PROD-001", sku: "PROD-LAB-01", nombre: "Queso Mozzarella Campesino Laboyano", descripcion: "Queso fresco de hilado artesanal de hatos locales de Florencia, punto óptimo de fundido en horno de leña.", tipo: "Lácteos & Quesos", unidad: "Kilogramos (kg)", corta: "kg", iconoUnidad: "scale", precio: 26500, estado: "Activo", usado: true },
    { id: "PROD-002", sku: "PROD-LAB-02", nombre: "Harina de Trigo Especial Fuerza W300", descripcion: "Harina de molienda fina para fermentación lenta de 48 horas en masa madre laboyana.", tipo: "Harinas & Masas", unidad: "Bulto (50 kg)", corta: "bulto", iconoUnidad: "inventory", precio: 185000, estado: "Activo", usado: true },
    { id: "PROD-003", sku: "PROD-LAB-03", nombre: "Salsa de Tomate San Marzano Artesanal", descripcion: "Reducción de tomate chonto y San Marzano con albahaca morada y aceite de oliva virgen.", tipo: "Condimentos & Salsas", unidad: "Litros (L)", corta: "L", iconoUnidad: "water_drop", precio: 14200, estado: "Activo", usado: true },
    { id: "PROD-004", sku: "PROD-LAB-04", nombre: "Cajas Kraft Biodegradables Pizza Grande 35cm", descripcion: "Cartón corrugado kraft microflauta resistente al calor y grasa con sello de tinta vegetal.", tipo: "Empaques & Desechables", unidad: "Centena (100 und)", corta: "paq", iconoUnidad: "deployed_code", precio: 62000, estado: "Activo", usado: true },
    { id: "PROD-005", sku: "PROD-LAB-05", nombre: "Aceite de Oliva Extra Virgen con Romero Silvestre", descripcion: "Aceite infusionado artesanalmente para acabado crujiente de bordes.", tipo: "Materia Prima / Ingredientes", unidad: "Galón (3.785 L)", corta: "galón", iconoUnidad: "water_drop", precio: 115000, estado: "Inactivo", usado: true },
    { id: "PROD-006", sku: "PROD-TEST-99", nombre: "Orégano Seco del Macizo", descripcion: "Hierba seca molida ingresada por duplicación de prueba.", tipo: "Condimentos & Salsas", unidad: "Kilogramos (kg)", corta: "kg", iconoUnidad: "scale", precio: 9500, estado: "Inactivo", usado: false },
];

const cop = (n) => "$ " + Number(n).toLocaleString("es-CO");
const infoTipo = (valor) => TIPOS.find((t) => t.valor === valor) || TIPOS[0];

const Icono = ({ nombre, className = "" }) => (
    <span className={`material-symbols-outlined ${className}`} aria-hidden="true">
        {nombre}
    </span>
);

/* ---------- Modal base ---------- */
const Modal = ({ onCerrar, ancho = "lg", children }) => {
    useEffect(() => {
        const alTeclear = (e) => e.key === "Escape" && onCerrar();
        window.addEventListener("keydown", alTeclear);
        return () => window.removeEventListener("keydown", alTeclear);
    }, [onCerrar]);

    return (
        <div className="pro-overlay" onMouseDown={(e) => e.target === e.currentTarget && onCerrar()}>
            <div className={`pro-modal pro-modal--${ancho}`} role="dialog" aria-modal="true">
                {children}
            </div>
        </div>
    );
};

/* ---------- Modal: nuevo / modificar producto ---------- */
const ModalProducto = ({ producto, onCerrar }) => {
    const editando = Boolean(producto);
    const [estado, setEstado] = useState(producto?.estado ?? "Activo");

    // Plantilla: el envío solo cierra el modal.
    const enviar = (e) => {
        e.preventDefault();
        onCerrar();
    };

    return (
        <Modal onCerrar={onCerrar}>
            <div className="pro-modal__cabecera">
                <div className="pro-fila pro-fila--gap">
                    <div className={`pro-icono-caja ${editando ? "pro-icono-caja--secundario" : ""}`}>
                        <Icono nombre={editando ? "edit_note" : "add_shopping_cart"} />
                    </div>
                    <div>
                        <h3>{editando ? "Modificar insumo" : "Nuevo insumo o producto"}</h3>
                        <p>{editando ? "Editando parámetros y costos del catálogo" : "Catálogo maestro de insumos y empaques"}</p>
                    </div>
                </div>
                <button type="button" className="pro-btn-icono" onClick={onCerrar} aria-label="Cerrar">
                    <Icono nombre="close" />
                </button>
            </div>

            <form className="pro-form" onSubmit={enviar}>
                <label className="pro-campo">
                    <span className="pro-campo__rotulo">
                        Nombre del insumo / producto * {!editando && <small>Obligatorio</small>}
                    </span>
                    <input type="text" defaultValue={producto?.nombre} placeholder="Ej: Queso Mozzarella de Búfala Florencia" required autoFocus />
                </label>

                <label className="pro-campo">
                    <span className="pro-campo__rotulo">
                        Descripción culinaria &amp; origen * {!editando && <small>Máx. 250 caracteres</small>}
                    </span>
                    <textarea
                        rows={3}
                        maxLength={250}
                        defaultValue={producto?.descripcion}
                        placeholder="Ej: Queso hilado semigraso artesanal de productores locales del Caquetá para gratinado de pizzas al leño..."
                        required
                    />
                </label>

                <div className="pro-grid2">
                    <label className="pro-campo">
                        <span className="pro-campo__rotulo">Tipo de producto *</span>
                        <input
                            type="text"
                            list="pro-tipos"
                            defaultValue={producto?.tipo}
                            placeholder="Ej. Lácteos & Quesos, Harinas, Condimentos..."
                            required
                        />
                        <datalist id="pro-tipos">
                            {TIPOS.map((t) => (
                                <option key={t.valor} value={t.valor} />
                            ))}
                        </datalist>
                    </label>
                    <label className="pro-campo">
                        <span className="pro-campo__rotulo">Unidad de medida *</span>
                        <input type="text" defaultValue={producto?.unidad} placeholder="Ej. Kilogramos (kg), Litros (L), Bulto..." required />
                    </label>
                </div>

                <div className="pro-grid2">
                    <label className="pro-campo">
                        <span className="pro-campo__rotulo">Precio de compra (COP) *</span>
                        <span className="pro-campo__precio">
                            <b>$</b>
                            <input type="number" min="100" step="50" defaultValue={producto?.precio} placeholder="28500" required />
                        </span>
                    </label>

                    <div className="pro-campo">
                        <span className="pro-campo__rotulo">{editando ? "Estado de disponibilidad *" : "Estado inicial *"}</span>
                        <div className="pro-radios">
                            {["Activo", "Inactivo"].map((valor) => (
                                <label key={valor} className={`pro-radio pro-radio--${valor.toLowerCase()} ${estado === valor ? "pro-radio--marcado" : ""}`}>
                                    <input type="radio" name="estado" value={valor} checked={estado === valor} onChange={() => setEstado(valor)} />
                                    <strong>{valor}</strong>
                                </label>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="pro-modal__acciones">
                    <button type="button" className="pro-btn pro-btn--texto" onClick={onCerrar}>Cancelar</button>
                    <button type="submit" className={`pro-btn ${editando ? "pro-btn--secundario" : "pro-btn--primario"} pro-btn--grande`}>
                        <Icono nombre={editando ? "check" : "save"} />
                        {editando ? "Guardar cambios" : "Guardar producto"}
                    </button>
                </div>
            </form>
        </Modal>
    );
};

/* ---------- Modal: eliminar (permitido o restringido) ---------- */
const ModalEliminar = ({ producto, onCerrar }) => {
    if (producto.usado) {
        return (
            <Modal onCerrar={onCerrar}>
                <div className="pro-aviso">
                    <div className="pro-aviso__icono pro-aviso__icono--terciario">
                        <Icono nombre="shield_lock" />
                    </div>
                    <div>
                        <span className="pro-aviso__etiqueta pro-texto-terciario">Regla de negocio: insumo en uso</span>
                        <h3>Acción restringida</h3>
                    </div>
                    <div className="pro-aviso__caja">
                        <p>
                            El insumo <b>“{producto.nombre}”</b> <b className="pro-texto-error">ya se encuentra involucrado en movimientos de stock</b>.
                        </p>
                        <p className="pro-texto-suave">
                            No puede ser eliminado para mantener la trazabilidad fiscal y los escandallos históricos de la pizzería.
                        </p>
                    </div>
                    <div className="pro-nota">
                        <Icono nombre="tips_and_updates" />
                        <span>Sugerencia: puedes cambiar su estado a <strong>Inactivo</strong> mediante el botón Modificar.</span>
                    </div>
                    <div className="pro-modal__acciones">
                        <button type="button" className="pro-btn pro-btn--primario pro-btn--grande" onClick={onCerrar}>Entendido</button>
                    </div>
                </div>
            </Modal>
        );
    }

    return (
        <Modal onCerrar={onCerrar}>
            <div className="pro-aviso">
                <div className="pro-aviso__icono pro-aviso__icono--error">
                    <Icono nombre="delete_forever" />
                </div>
                <div>
                    <span className="pro-aviso__etiqueta pro-texto-error">Eliminación por error de registro</span>
                    <h3>¿Eliminar “{producto.nombre}”?</h3>
                </div>
                <p className="pro-parrafo">
                    Este producto fue registrado de prueba y <b>no registra movimientos de inventario, recetas ni órdenes de cocina vinculadas</b>.
                    Se eliminará definitivamente de la base de datos de Florencia.
                </p>
                <div className="pro-modal__acciones">
                    <button type="button" className="pro-btn pro-btn--texto" onClick={onCerrar}>Cancelar</button>
                    <button type="button" className="pro-btn pro-btn--error pro-btn--grande" onClick={onCerrar}>
                        <Icono nombre="delete" />
                        Eliminar insumo definitivamente
                    </button>
                </div>
            </div>
        </Modal>
    );
};

/* ---------- Página ---------- */
const Productos = () => {
    const [busqueda, setBusqueda] = useState("");
    const [tipo, setTipo] = useState("all");
    const [estado, setEstado] = useState("all");
    const [nuevo, setNuevo] = useState(false);
    const [editando, setEditando] = useState(null);
    const [eliminando, setEliminando] = useState(null);

    const q = busqueda.trim().toLowerCase();
    const visibles = PRODUCTOS.filter(
        (p) =>
            (!q || p.nombre.toLowerCase().includes(q) || p.descripcion.toLowerCase().includes(q) || p.tipo.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)) &&
            (tipo === "all" || p.tipo === tipo) &&
            (estado === "all" || p.estado === estado)
    );

    const activos = PRODUCTOS.filter((p) => p.estado === "Activo").length;
    const inactivos = PRODUCTOS.length - activos;
    const hayFiltros = q || tipo !== "all" || estado !== "all";

    const restablecer = () => {
        setBusqueda("");
        setTipo("all");
        setEstado("all");
    };

    return (
        <section className="pro-pagina">
            {/* Encabezado */}
            <div className="pro-encabezado">
                <div className="pro-encabezado__texto">
                    <h1>Gestión de productos e insumos</h1>
                    <p>
                        Control y registro de materias primas, insumos culinarios, empaques y suministros para la elaboración de
                        pizzas artesanales en horno de leña.
                    </p>
                </div>
                <button type="button" className="pro-btn pro-btn--primario pro-btn--nuevo" onClick={() => setNuevo(true)}>
                    <Icono nombre="add_circle" />
                    Nuevo producto
                </button>
            </div>

            {/* Métricas */}
            <div className="pro-metricas">
                <div className="pro-metrica">
                    <div className="pro-metrica__icono"><Icono nombre="inventory_2" /></div>
                    <div>
                        <strong>{PRODUCTOS.length}</strong>
                        <span>Insumos registrados</span>
                    </div>
                </div>
                <div className="pro-metrica">
                    <div className="pro-metrica__icono pro-metrica__icono--neutro"><Icono nombre="pause_circle" /></div>
                    <div>
                        <strong>{inactivos}</strong>
                        <span>Inactivos / pausa</span>
                    </div>
                </div>
            </div>

            {/* Búsqueda y filtros */}
            <div className="pro-panel">
                <div className="pro-panel__fila">
                    <div className="pro-buscador">
                        <Icono nombre="search" />
                        <input
                            type="text"
                            value={busqueda}
                            onChange={(e) => setBusqueda(e.target.value)}
                            placeholder="Buscar por nombre, tipo o referencia..."
                            aria-label="Buscar productos"
                        />
                        {busqueda && (
                            <button type="button" className="pro-buscador__limpiar" onClick={() => setBusqueda("")} aria-label="Limpiar búsqueda">
                                <Icono nombre="close" />
                            </button>
                        )}
                    </div>
                    <div className="pro-fila pro-fila--gap">
                        <span className="pro-contador">
                            <Icono nombre="filter_list" />
                            Mostrando {visibles.length} de {PRODUCTOS.length} productos
                        </span>
                        <button type="button" className="pro-enlace" onClick={restablecer}>Limpiar filtros</button>
                    </div>
                </div>

                <div className="pro-grupo">
                    <span className="pro-grupo__rotulo">Tipo:</span>
                    <button type="button" className={`pro-chip ${tipo === "all" ? "pro-chip--tipo" : ""}`} onClick={() => setTipo("all")}>Todos</button>
                    {TIPOS.map((t) => (
                        <button key={t.valor} type="button" className={`pro-chip ${tipo === t.valor ? "pro-chip--tipo" : ""}`} onClick={() => setTipo(t.valor)}>
                            {t.valor}
                        </button>
                    ))}
                </div>

                <div className="pro-grupo">
                    <span className="pro-grupo__rotulo">Estado:</span>
                    {[
                        { valor: "all", etiqueta: "Todos" },
                        { valor: "Activo", etiqueta: `Activos (${activos})` },
                        { valor: "Inactivo", etiqueta: `Inactivos (${inactivos})` },
                    ].map((e) => (
                        <button key={e.valor} type="button" className={`pro-chip pro-chip--chico ${estado === e.valor ? "pro-chip--estado" : ""}`} onClick={() => setEstado(e.valor)}>
                            {e.etiqueta}
                        </button>
                    ))}
                </div>
            </div>

            {/* Tarjetas */}
            {visibles.length === 0 ? (
                <div className="pro-vacio">
                    <div className="pro-vacio__icono"><Icono nombre="search_off" /></div>
                    <h3>No se encontraron insumos</h3>
                    <p>No hay productos que coincidan con los filtros o el texto ingresado. Revisa la ortografía o limpia los parámetros de búsqueda.</p>
                    {hayFiltros && (
                        <button type="button" className="pro-btn pro-btn--primario" onClick={restablecer}>Restablecer filtros</button>
                    )}
                </div>
            ) : (
                <div className="pro-rejilla">
                    {visibles.map((p) => {
                        const t = infoTipo(p.tipo);
                        const sinVincular = !p.usado;
                        const activo = p.estado === "Activo";
                        return (
                            <article key={p.id} className={`pro-card ${activo ? "" : "pro-card--inactivo"}`}>
                                {sinVincular && <div className="pro-card__cinta">Prueba</div>}

                                <div className="pro-card__cuerpo">
                                    <div className="pro-card__badges">
                                        <span className={`pro-tag pro-tag--${t.clase}`}>
                                            <Icono nombre={t.icono} />
                                            {t.corto}
                                        </span>
                                        {sinVincular ? (
                                            <span className="pro-estado pro-estado--error"><span />Sin vincular</span>
                                        ) : (
                                            <span className={`pro-estado ${activo ? "pro-estado--ok" : "pro-estado--no"}`}>
                                                <span />
                                                {p.estado}
                                            </span>
                                        )}
                                    </div>

                                    <div>
                                        <span className="pro-sku">SKU: {p.sku}</span>
                                        <h2>{p.nombre}</h2>
                                    </div>

                                    <p className={`pro-card__desc ${sinVincular ? "pro-card__desc--error" : ""}`}>{p.descripcion}</p>

                                    <div className="pro-specs">
                                        <div>
                                            <span>Unidad de medida</span>
                                            <strong>
                                                <Icono nombre={p.iconoUnidad} />
                                                {p.unidad}
                                            </strong>
                                        </div>
                                        <div>
                                            <span>Costo unitario</span>
                                            <strong className="pro-texto-primario">
                                                {cop(p.precio)} <small>COP/{p.corta}</small>
                                            </strong>
                                        </div>
                                    </div>
                                </div>

                                <div className="pro-card__pie">
                                    <button type="button" className="pro-btn-mod" onClick={() => setEditando(p)}>
                                        <Icono nombre="edit" />
                                        Modificar
                                    </button>
                                    <button
                                        type="button"
                                        className={`pro-btn-del ${sinVincular ? "pro-btn-del--peligro" : ""}`}
                                        onClick={() => setEliminando(p)}
                                        title={sinVincular ? "Eliminar definitivamente este registro por error" : "Eliminar insumo"}
                                        aria-label={`Eliminar ${p.nombre}`}
                                    >
                                        <Icono nombre={sinVincular ? "delete_forever" : "delete"} />
                                    </button>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}

            {nuevo && <ModalProducto onCerrar={() => setNuevo(false)} />}
            {editando && <ModalProducto key={editando.id} producto={editando} onCerrar={() => setEditando(null)} />}
            {eliminando && <ModalEliminar producto={eliminando} onCerrar={() => setEliminando(null)} />}
        </section>
    );
};

export default Productos;
