import { useEffect, useState } from "react";
import "material-symbols/outlined.css";
import "./Menu.css";

// Plantilla visual: datos de ejemplo, sin lógica de negocio ni backend.

const CATEGORIAS = [
    { valor: "Pizza", icono: "local_pizza", color: "primario" },
    { valor: "Calzones", icono: "lunch_dining", color: "terciario" },
    { valor: "Limonadas", icono: "local_bar", color: "secundario" },
    { valor: "Sodas", icono: "water_full", color: "secundario" },
    { valor: "Bebidas", icono: "sports_bar", color: "secundario" },
];

// tipo: etiqueta que se muestra en la tabla | ordenes: pedidos históricos del plato
const PLATOS = [
    { id: "PL-01", nombre: "Pizza Margarita Artesanal", categoria: "Pizza", tipo: "Pizza Tradicional", precio: 32000, disponible: true, ordenes: 24 },
    { id: "PL-02", nombre: "Pizza Pepperoni Rústico", categoria: "Pizza", tipo: "Pizza Tradicional", precio: 36000, disponible: true, ordenes: 18 },
    { id: "PL-03", nombre: "Pizza Cuatro Quesos de la Finca", categoria: "Pizza", tipo: "Pizza Tradicional", precio: 38000, disponible: true, ordenes: 12 },
    { id: "PL-04", nombre: "Pizza Napolitana Clásica", categoria: "Pizza", tipo: "Pizza Tradicional", precio: 34000, disponible: true, ordenes: 15 },
    { id: "PL-05", nombre: "Pizza Huilense Especial", categoria: "Pizza", tipo: "Pizza Especial", precio: 44000, disponible: true, ordenes: 9 },
    { id: "PL-06", nombre: "Pizza Serrana con Jamón & Rúcula", categoria: "Pizza", tipo: "Pizza Especial", precio: 46000, disponible: true, ordenes: 6 },
    { id: "PL-07", nombre: "Pizza Campiña & Champiñones", categoria: "Pizza", tipo: "Pizza Especial", precio: 42000, disponible: false, ordenes: 4 },
    { id: "PL-08", nombre: "Pizza Amazónica Florencia", categoria: "Pizza", tipo: "Pizza Especial", precio: 45000, disponible: true, ordenes: 0 },
    { id: "PL-09", nombre: "Calzone Rústico de Carnes", categoria: "Calzones", tipo: "Calzones", precio: 35000, disponible: true, ordenes: 3 },
    { id: "PL-10", nombre: "Calzone Vegetariano del Valle", categoria: "Calzones", tipo: "Calzones", precio: 33000, disponible: true, ordenes: 0 },
    { id: "PL-11", nombre: "Limonada Natural de Panela & Jengibre", categoria: "Limonadas", tipo: "Bebidas", precio: 11000, disponible: true, ordenes: 31 },
    { id: "PL-12", nombre: "Cerveza Artesanal Huila Pale Ale", categoria: "Bebidas", tipo: "Bebidas", precio: 14000, disponible: true, ordenes: 22 },
];

const SINCRONIZACION = [
    { icono: "room_service", titulo: "Meseros (salón)", detalle: "Comandas listas", color: "secundario" },
    { icono: "outdoor_grill", titulo: "Cocina (KDS)", detalle: "Recetas y horno leña", color: "primario" },
    { icono: "point_of_sale", titulo: "Caja (POS)", detalle: "Tarifas exactas COP", color: "terciario" },
];

const cop = (n) => "$ " + Number(n).toLocaleString("es-CO");
const infoCategoria = (valor) => CATEGORIAS.find((c) => c.valor === valor) || CATEGORIAS[0];

const claseTipo = (tipo) => {
    if (tipo === "Pizza Especial") return "especial";
    if (tipo === "Calzones") return "calzones";
    if (tipo === "Bebidas") return "bebidas";
    return "tradicional";
};

const Icono = ({ nombre, className = "" }) => (
    <span className={`material-symbols-outlined ${className}`} aria-hidden="true">
        {nombre}
    </span>
);

/* ---------- Modal base ---------- */
const Modal = ({ onCerrar, children }) => {
    useEffect(() => {
        const alTeclear = (e) => e.key === "Escape" && onCerrar();
        window.addEventListener("keydown", alTeclear);
        return () => window.removeEventListener("keydown", alTeclear);
    }, [onCerrar]);

    return (
        <div className="men-overlay" onMouseDown={(e) => e.target === e.currentTarget && onCerrar()}>
            <div className="men-modal" role="dialog" aria-modal="true">
                {children}
            </div>
        </div>
    );
};

/* ---------- Modal: registrar / modificar plato ---------- */
const ModalPlato = ({ plato, onCerrar }) => {
    const editando = Boolean(plato);
    const [disponible, setDisponible] = useState(plato ? plato.disponible : true);

    // Plantilla: el envío solo cierra el modal.
    const enviar = (e) => {
        e.preventDefault();
        onCerrar();
    };

    return (
        <Modal onCerrar={onCerrar}>
            <div className="men-modal__cabecera">
                <div className="men-fila men-fila--gap">
                    <div className={`men-icono-caja ${editando ? "men-icono-caja--secundario" : ""}`}>
                        <Icono nombre={editando ? "edit_note" : "restaurant_menu"} />
                    </div>
                    <div>
                        <h2>{editando ? "Modificar plato" : "Registrar plato"}</h2>
                        <p>{editando ? "Actualizar precio o detalles de preparación" : "Alta directa al catálogo oficial del menú"}</p>
                    </div>
                </div>
                <button type="button" className="men-btn-icono" onClick={onCerrar} aria-label="Cerrar">
                    <Icono nombre="close" />
                </button>
            </div>

            <form className="men-form" onSubmit={enviar}>
                <label className="men-campo">
                    <span className="men-campo__rotulo">
                        Nombre del plato {!editando && <small>* Requerido</small>}
                    </span>
                    <input type="text" defaultValue={plato?.nombre} placeholder="Ej. Pizza Laboyana con Queso de Capa" required autoFocus />
                </label>

                <div className={editando ? "men-form__dos" : ""}>
                    <label className="men-campo">
                        <span className="men-campo__rotulo">
                            Tipo / categoría {!editando && <small>* Requerido</small>}
                        </span>
                        <select defaultValue={plato?.categoria ?? ""} required>
                            {!editando && (
                                <option value="" disabled>
                                    Seleccione la categoría...
                                </option>
                            )}
                            {CATEGORIAS.map((c) => (
                                <option key={c.valor} value={c.valor}>{c.valor}</option>
                            ))}
                        </select>
                    </label>

                    <label className="men-campo">
                        <span className="men-campo__rotulo">
                            {editando ? "Precio COP" : "Precio unitario (COP)"} {!editando && <small>* Requerido</small>}
                        </span>
                        <span className="men-campo__precio">
                            <b>$</b>
                            <input type="number" min="1000" step="500" defaultValue={plato?.precio} placeholder="38000" required />
                        </span>
                        {!editando && <em>Valor exacto a liquidar en POS y facturación al cliente.</em>}
                    </label>
                </div>

                {editando ? (
                    <div className="men-campo">
                        <span className="men-campo__rotulo">
                            Fotografía del plato <small className="men-texto-secundario">Actual o cambiar foto</small>
                        </span>
                        <div className="men-foto-actual">
                            <div className="men-foto-actual__imagen">
                                <Icono nombre="image" />
                            </div>
                            <div className="men-foto-actual__texto">
                                <strong>Foto actual del catálogo</strong>
                                <span>Reemplazar por nueva imagen (JPG, PNG, WEBP)</span>
                                <label className="men-btn-archivo">
                                    <Icono nombre="upload" />
                                    Cambiar imagen
                                    <input type="file" accept="image/*" hidden />
                                </label>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="men-campo">
                        <span className="men-campo__rotulo">
                            Fotografía / imagen del plato <small>* Requerido</small>
                        </span>
                        <label className="men-subida">
                            <div className="men-subida__icono">
                                <Icono nombre="add_photo_alternate" />
                            </div>
                            <strong>Haz clic o arrastra la foto del plato aquí</strong>
                            <span>Formatos permitidos: JPG, PNG o WEBP (máx. 5 MB)</span>
                            <span className="men-subida__boton">Cargar imagen</span>
                            <input type="file" accept="image/*" hidden />
                        </label>
                    </div>
                )}

                {editando && (
                    <div className="men-interruptor-fila">
                        <div>
                            <strong>Estado en carta</strong>
                            <span>Si se desactiva, Mesero y POS no podrán seleccionarlo</span>
                        </div>
                        <label className="men-interruptor">
                            <input type="checkbox" checked={disponible} onChange={(e) => setDisponible(e.target.checked)} />
                            <span className="men-interruptor__pista" />
                        </label>
                    </div>
                )}

                <div className="men-modal__acciones">
                    <button type="button" className="men-btn men-btn--texto" onClick={onCerrar}>Cancelar</button>
                    <button type="submit" className={`men-btn ${editando ? "men-btn--secundario" : "men-btn--primario"} men-btn--grande`}>
                        {editando ? "Actualizar plato" : "Guardar plato"}
                    </button>
                </div>
            </form>
        </Modal>
    );
};

/* ---------- Modal: eliminar plato (según historial de órdenes) ---------- */
const ModalEliminar = ({ plato, onCerrar }) => {
    const restringido = plato.ordenes > 0;

    if (restringido) {
        return (
            <Modal onCerrar={onCerrar}>
                <div className="men-modal__cabecera">
                    <div className="men-fila men-fila--gap">
                        <div className="men-icono-caja men-icono-caja--terciario">
                            <Icono nombre="block" />
                        </div>
                        <div>
                            <h2>No se puede eliminar</h2>
                            <p>Plato con historial de órdenes activas</p>
                        </div>
                    </div>
                    <button type="button" className="men-btn-icono" onClick={onCerrar} aria-label="Cerrar">
                        <Icono nombre="close" />
                    </button>
                </div>

                <div className="men-form">
                    <div className="men-resumen">
                        <strong>{plato.nombre}</strong>
                        <span className="men-texto-terciario">Cuenta con {plato.ordenes} órdenes procesadas en el sistema</span>
                    </div>
                    <p className="men-parrafo">
                        El plato ya cuenta con historial de órdenes y pedidos registrados en el sistema. Para garantizar la
                        integridad contable y de cocina (KDS / POS), no se puede borrar.
                    </p>
                    <div className="men-nota men-nota--consejo">
                        <Icono nombre="tips_and_updates" />
                        <p>
                            <strong>Recomendación:</strong> para retirarlo de la venta activa sin afectar el historial, puedes
                            desactivar su disponibilidad en <em>“Editar &gt; Estado en carta”</em>.
                        </p>
                    </div>
                    <div className="men-modal__acciones">
                        <button type="button" className="men-btn men-btn--primario men-btn--grande" onClick={onCerrar}>Entendido</button>
                    </div>
                </div>
            </Modal>
        );
    }

    return (
        <Modal onCerrar={onCerrar}>
            <div className="men-modal__cabecera men-modal__cabecera--error">
                <div className="men-fila men-fila--gap">
                    <div className="men-icono-caja men-icono-caja--error">
                        <Icono nombre="delete_forever" />
                    </div>
                    <div>
                        <h2>¿Eliminar plato del menú?</h2>
                        <p>Acción permitida: sin órdenes registradas</p>
                    </div>
                </div>
                <button type="button" className="men-btn-icono" onClick={onCerrar} aria-label="Cerrar">
                    <Icono nombre="close" />
                </button>
            </div>

            <div className="men-form">
                <div>
                    <p className="men-parrafo">Estás a punto de borrar del menú:</p>
                    <div className="men-resumen">
                        <strong className="men-texto-primario">{plato.nombre}</strong>
                        <span>0 pedidos en comandas y caja</span>
                    </div>
                </div>
                <div className="men-nota men-nota--error">
                    <Icono nombre="warning" />
                    <p>
                        Esta acción es únicamente para platos creados por error que no tienen historial de pedidos en el
                        sistema. Una vez borrado, no podrá recuperarse.
                    </p>
                </div>
                <div className="men-modal__acciones">
                    <button type="button" className="men-btn men-btn--texto" onClick={onCerrar}>Cancelar</button>
                    <button type="button" className="men-btn men-btn--error men-btn--grande" onClick={onCerrar}>
                        <Icono nombre="delete" />
                        Sí, eliminar plato
                    </button>
                </div>
            </div>
        </Modal>
    );
};

/* ---------- Página ---------- */
const Menu = () => {
    const [busqueda, setBusqueda] = useState("");
    const [categoria, setCategoria] = useState("ALL");
    const [registrando, setRegistrando] = useState(false);
    const [editando, setEditando] = useState(null);
    const [eliminando, setEliminando] = useState(null);

    const q = busqueda.trim().toLowerCase();
    const visibles = PLATOS.filter(
        (p) => (categoria === "ALL" || p.categoria === categoria) && p.nombre.toLowerCase().includes(q)
    );

    const conteo = (valor) => PLATOS.filter((p) => p.categoria === valor).length;
    const pestanas = CATEGORIAS.filter((c) => conteo(c.valor) > 0);

    const restablecer = () => {
        setBusqueda("");
        setCategoria("ALL");
    };

    return (
        <section className="men-pagina">
            {/* Banner de sincronización */}
            <div className="men-banner">
                <div className="men-banner__principal">
                    <div className="men-banner__icono">
                        <Icono nombre="sync_saved_locally" />
                    </div>
                    <div>
                        <h2>Catálogo sincronizado en tiempo real</h2>
                        <p>Cualquier registro o variación de precio impacta al instante los terminales de Florencia y Pitalito.</p>
                    </div>
                </div>
            </div>

            {/* Encabezado */}
            <div className="men-encabezado">
                <div>
                    <div className="men-encabezado__migas">
                        <span className="men-texto-terciario">Administración de carta</span>
                        <span className="men-sep">•</span>
                        <strong className="men-texto-secundario">Masa madre &amp; horno huilense</strong>
                    </div>
                    <h1>Catálogo y menú vigente</h1>
                    <p>Configura precios, imágenes y disponibilidad de cada plato en el menú activo.</p>
                </div>
                <button type="button" className="men-btn men-btn--primario men-btn--registrar" onClick={() => setRegistrando(true)}>
                    <Icono nombre="add_circle" />
                    Registrar plato
                </button>
            </div>

            {/* Filtros */}
            <div className="men-filtros">
                <div className="men-buscador">
                    <Icono nombre="search" />
                    <input
                        type="text"
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                        placeholder="Buscar por nombre (ej. Margarita, Huilense, Pomodoro)..."
                        aria-label="Buscar platos"
                    />
                </div>
                <div className="men-categorias" role="tablist" aria-label="Filtrar por categoría">
                    <button
                        type="button"
                        role="tab"
                        aria-selected={categoria === "ALL"}
                        className={`men-pastilla ${categoria === "ALL" ? "men-pastilla--activa" : ""}`}
                        onClick={() => setCategoria("ALL")}
                    >
                        Todos ({PLATOS.length})
                    </button>
                    {pestanas.map((c) => (
                        <button
                            key={c.valor}
                            type="button"
                            role="tab"
                            aria-selected={categoria === c.valor}
                            className={`men-pastilla ${categoria === c.valor ? "men-pastilla--activa" : ""}`}
                            onClick={() => setCategoria(c.valor)}
                        >
                            {c.valor} ({conteo(c.valor)})
                        </button>
                    ))}
                </div>
            </div>

            {/* Tabla */}
            <div className="men-listado">
                <div className="men-listado__cabecera">
                    <span className="men-fila">
                        <Icono nombre="verified" className="men-texto-secundario" />
                        <strong>Listado general de menú activo</strong>
                    </span>
                    <span className="men-listado__conteo">
                        Mostrando {visibles.length} de {PLATOS.length} platos registrados
                    </span>
                </div>

                {visibles.length === 0 ? (
                    <div className="men-vacio">
                        <div className="men-vacio__icono">
                            <Icono nombre="menu_book" />
                        </div>
                        <h3>No se encontraron platos</h3>
                        <p>Intenta con otro término de búsqueda o limpia los filtros de categoría.</p>
                        <button type="button" className="men-btn men-btn--suave" onClick={restablecer}>
                            Restablecer filtros
                        </button>
                    </div>
                ) : (
                    <div className="men-tabla-envoltura">
                        <table className="men-tabla">
                            <thead>
                                <tr>
                                    <th>Plato</th>
                                    <th>Tipo / categoría</th>
                                    <th>Precio unitario</th>
                                    <th>Disponibilidad / estado</th>
                                    <th className="men-derecha">Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {visibles.map((p) => {
                                    const cat = infoCategoria(p.categoria);
                                    return (
                                        <tr key={p.id}>
                                            <td>
                                                <div className="men-plato">
                                                    <div className={`men-plato__imagen men-texto-${cat.color}`}>
                                                        <Icono nombre={cat.icono} />
                                                    </div>
                                                    <strong>{p.nombre}</strong>
                                                </div>
                                            </td>
                                            <td>
                                                <span className={`men-tipo men-tipo--${claseTipo(p.tipo)}`}>{p.tipo}</span>
                                            </td>
                                            <td>
                                                <span className="men-precio">{cop(p.precio)}</span>
                                                <span className="men-precio__moneda">COP</span>
                                            </td>
                                            <td>
                                                <span className={`men-estado ${p.disponible ? "men-estado--ok" : "men-estado--no"}`}>
                                                    <span className="men-estado__punto" />
                                                    {p.disponible ? "En menú vigente" : "No disponible"}
                                                </span>
                                                <span className="men-estado__nota">Salón &amp; comandas</span>
                                            </td>
                                            <td className="men-derecha">
                                                <div className="men-acciones">
                                                    <button type="button" className="men-btn-accion men-btn-accion--editar" onClick={() => setEditando(p)}>
                                                        <Icono nombre="edit" />
                                                        Editar
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="men-btn-accion men-btn-accion--borrar"
                                                        onClick={() => setEliminando(p)}
                                                        title="Eliminar si se creó por error"
                                                    >
                                                        <Icono nombre="delete" />
                                                        <span className="men-solo-escritorio">Borrar</span>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {registrando && <ModalPlato onCerrar={() => setRegistrando(false)} />}
            {editando && <ModalPlato key={editando.id} plato={editando} onCerrar={() => setEditando(null)} />}
            {eliminando && <ModalEliminar plato={eliminando} onCerrar={() => setEliminando(null)} />}
        </section>
    );
};

export default Menu;
