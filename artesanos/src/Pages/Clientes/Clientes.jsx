import { useEffect, useState } from "react";
import "material-symbols/outlined.css";
import "./Clientes.css";

// Plantilla visual: datos de ejemplo, sin lógica de negocio ni backend.

const CLIENTES = [
    { id: 1, nombres: "Carlos", apellidos: "Méndez Triana", telefono: "312 456 7890" },
    { id: 2, nombres: "Laura", apellidos: "Gómez Pérez", telefono: "315 789 1234" },
    { id: 3, nombres: "Andrés Felipe", apellidos: "Vargas Arango", telefono: "314 209 1184" },
    { id: 4, nombres: "Sofía", apellidos: "Morales Castro", telefono: "311 784 6210" },
    { id: 5, nombres: "Mariana", apellidos: "Dussán Rivera", telefono: "318 632 7701" },
    { id: 6, nombres: "Diego Alejandro", apellidos: "Ospina Fierro", telefono: "313 554 9081" },
    { id: 7, nombres: "Paula Marcela", apellidos: "Torres Quintero", telefono: "316 718 9032" },
    { id: 8, nombres: "Javier Hernando", apellidos: "Rincón Rojas", telefono: "310 993 1827" },
];

const soloDigitos = (t) => t.replace(/\s+/g, "");
const iniciales = (n, a) => ((n[0] || "") + (a[0] || "")).toUpperCase();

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
        <div className="cli-overlay" onMouseDown={(e) => e.target === e.currentTarget && onCerrar()}>
            <div className={`cli-modal cli-modal--${ancho}`} role="dialog" aria-modal="true">
                {children}
            </div>
        </div>
    );
};

/* ---------- Modal crear / modificar ---------- */
const ModalCliente = ({ cliente, onCerrar }) => {
    const editando = Boolean(cliente);

    // Plantilla: el envío solo cierra el modal.
    const enviar = (e) => {
        e.preventDefault();
        onCerrar();
    };

    return (
        <Modal onCerrar={onCerrar}>
            <div className="cli-modal__cabecera">
                <div className="cli-modal__titulo">
                    <div className={`cli-icono-caja ${editando ? "cli-icono-caja--suave" : ""}`}>
                        <Icono nombre={editando ? "edit_square" : "person_add"} />
                    </div>
                    <div>
                        <h3>{editando ? "Modificar cliente" : "Nuevo cliente"}</h3>
                        <p>{editando ? "Actualiza los datos del comensal" : "Registro de información de contacto"}</p>
                    </div>
                </div>
                <button type="button" className="cli-btn-icono" onClick={onCerrar} aria-label="Cerrar">
                    <Icono nombre="close" />
                </button>
            </div>

            <form className="cli-form" onSubmit={enviar}>
                <label className="cli-campo">
                    <span className="cli-campo__etiqueta">Nombres <b>*</b></span>
                    <span className="cli-campo__entrada">
                        <Icono nombre="badge" />
                        <input name="nombres" type="text" defaultValue={cliente?.nombres} placeholder="Ej. Carlos" required autoFocus />
                    </span>
                </label>

                <label className="cli-campo">
                    <span className="cli-campo__etiqueta">Apellidos <b>*</b></span>
                    <span className="cli-campo__entrada">
                        <Icono nombre="person" />
                        <input name="apellidos" type="text" defaultValue={cliente?.apellidos} placeholder="Ej. Méndez" required />
                    </span>
                </label>

                <label className="cli-campo">
                    <span className="cli-campo__etiqueta">Teléfono celular <b>*</b></span>
                    <span className="cli-campo__entrada">
                        <Icono nombre="phone_iphone" />
                        <input name="telefono" type="tel" defaultValue={cliente?.telefono} placeholder="Ej. 312 456 7890" required />
                    </span>
                    {!editando && (
                        <small className="cli-campo__ayuda">Línea móvil para envío de facturación digital y reservas.</small>
                    )}
                </label>

                <div className="cli-modal__acciones">
                    <button type="button" className="cli-btn cli-btn--texto" onClick={onCerrar}>Cancelar</button>
                    <button type="submit" className="cli-btn cli-btn--primario">
                        {editando ? "Guardar cambios" : "Guardar cliente"}
                    </button>
                </div>
            </form>
        </Modal>
    );
};

/* ---------- Modal eliminar ---------- */
const ModalEliminar = ({ cliente, onCerrar }) => (
    <Modal onCerrar={onCerrar} ancho="md">
        <div className="cli-modal__cabecera">
            <div className="cli-modal__titulo">
                <div className="cli-icono-caja cli-icono-caja--error">
                    <Icono nombre="delete" />
                </div>
                <div>
                    <h3>¿Eliminar cliente creado por error?</h3>
                    <p className="cli-texto-error">Acción de borrado seguro</p>
                </div>
            </div>
            <button type="button" className="cli-btn-icono" onClick={onCerrar} aria-label="Cerrar">
                <Icono nombre="close" />
            </button>
        </div>

        <div className="cli-vista-previa">
            <p className="cli-vista-previa__rotulo">Cliente a remover</p>
            <p className="cli-vista-previa__nombre">{cliente.nombres} {cliente.apellidos}</p>
            <p className="cli-vista-previa__tel">
                <Icono nombre="phone_iphone" />
                {cliente.telefono}
            </p>
        </div>

        <p className="cli-aviso">
            Esta acción solo debe realizarse si el registro fue creado por error o duplicado. Se removerán los
            datos de contacto del comensal.
        </p>

        <div className="cli-modal__acciones">
            <button type="button" className="cli-btn cli-btn--texto" onClick={onCerrar}>Cancelar</button>
            <button type="button" className="cli-btn cli-btn--peligro" onClick={onCerrar}>
                <Icono nombre="delete" />
                Sí, eliminar registro
            </button>
        </div>
    </Modal>
);

/* ---------- Fragmentos repetidos ---------- */
const Telefono = ({ telefono }) => (
    <div className="cli-telefono">
        <Icono nombre="phone_in_talk" className="cli-texto-secundario" />
        <a href={`tel:${soloDigitos(telefono)}`}>{telefono}</a>
        <a href={`https://wa.me/57${soloDigitos(telefono)}`} target="_blank" rel="noreferrer" title="Enviar WhatsApp" className="cli-telefono__wa">
            <Icono nombre="chat" />
        </a>
    </div>
);

const Acciones = ({ cliente, onEditar, onEliminar }) => (
    <div className="cli-acciones">
        <button type="button" className="cli-btn-accion cli-btn-accion--editar" onClick={() => onEditar(cliente)}>
            <Icono nombre="edit" />
            Modificar
        </button>
        <button type="button" className="cli-btn-accion cli-btn-accion--eliminar" onClick={() => onEliminar(cliente)}>
            <Icono nombre="delete" />
            Eliminar
        </button>
    </div>
);

/* ---------- Página ---------- */
const Clientes = () => {
    const [busqueda, setBusqueda] = useState("");
    const [modalCrear, setModalCrear] = useState(false);
    const [editando, setEditando] = useState(null);
    const [eliminando, setEliminando] = useState(null);

    const termino = busqueda.trim().toLowerCase();
    const filtrados = CLIENTES.filter(
        (c) =>
            `${c.nombres} ${c.apellidos}`.toLowerCase().includes(termino) ||
            soloDigitos(c.telefono).includes(soloDigitos(termino))
    );

    return (
        <section className="cli-pagina">
            <div className="cli-encabezado">
                <div className="cli-encabezado__texto">
                    <div className="cli-encabezado__titulo">
                        <h1>Directorio y registro de clientes</h1>
                    </div>
                    <p>Registra nuevos clientes y consulta o actualiza sus datos de contacto (nombres, apellidos y teléfono).</p>
                </div>

                <button type="button" className="cli-btn cli-btn--primario cli-btn--grande" onClick={() => setModalCrear(true)}>
                    <Icono nombre="person_add" />
                    Registrar cliente
                </button>
            </div>

            <div className="cli-busqueda">
                <div className="cli-busqueda__caja">
                    <Icono nombre="search" className="cli-busqueda__lupa" />
                    <input
                        type="text"
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                        placeholder="Buscar por nombre, apellido o teléfono..."
                        aria-label="Buscar clientes"
                    />
                    {busqueda && (
                        <button type="button" className="cli-busqueda__limpiar" onClick={() => setBusqueda("")} aria-label="Limpiar búsqueda">
                            <Icono nombre="cancel" />
                        </button>
                    )}
                </div>
                <div className="cli-sync">
                    <Icono nombre="wifi_tethering" />
                    Sincronizado con Comanda Central
                </div>
            </div>

            <p className="cli-contador">
                Mostrando <strong>{filtrados.length}</strong> {filtrados.length === 1 ? "comensal" : "comensales"} en el sistema
            </p>

            <div className="cli-listado">
                {filtrados.length === 0 ? (
                    <div className="cli-vacio">
                        <div className="cli-vacio__icono">
                            <Icono nombre="person_search" />
                        </div>
                        <h3>No se encontraron clientes</h3>
                        <p>No hay resultados que coincidan con la búsqueda. Puedes registrar un nuevo cliente rápidamente.</p>
                        <button type="button" className="cli-btn cli-btn--primario" onClick={() => setModalCrear(true)}>
                            <Icono nombre="person_add" />
                            Registrar nuevo cliente
                        </button>
                    </div>
                ) : (
                    <>
                        <div className="cli-tabla-envoltura">
                            <table className="cli-tabla">
                                <thead>
                                    <tr>
                                        <th>Comensal / cliente (nombres y apellidos)</th>
                                        <th>Teléfono celular</th>
                                        <th className="cli-tabla__derecha">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filtrados.map((c) => (
                                        <tr key={c.id}>
                                            <td>
                                                <div className="cli-persona">
                                                    <div className="cli-avatar">{iniciales(c.nombres, c.apellidos)}</div>
                                                    <span className="cli-persona__nombre">{c.nombres} {c.apellidos}</span>
                                                </div>
                                            </td>
                                            <td><Telefono telefono={c.telefono} /></td>
                                            <td className="cli-tabla__derecha">
                                                <Acciones cliente={c} onEditar={setEditando} onEliminar={setEliminando} />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="cli-tarjetas">
                            {filtrados.map((c) => (
                                <article key={c.id} className="cli-tarjeta">
                                    <div className="cli-persona">
                                        <div className="cli-avatar">{iniciales(c.nombres, c.apellidos)}</div>
                                        <h4 className="cli-persona__nombre">{c.nombres} {c.apellidos}</h4>
                                    </div>
                                    <Telefono telefono={c.telefono} />
                                    <Acciones cliente={c} onEditar={setEditando} onEliminar={setEliminando} />
                                </article>
                            ))}
                        </div>
                    </>
                )}
            </div>

            {modalCrear && <ModalCliente onCerrar={() => setModalCrear(false)} />}
            {editando && <ModalCliente key={editando.id} cliente={editando} onCerrar={() => setEditando(null)} />}
            {eliminando && <ModalEliminar cliente={eliminando} onCerrar={() => setEliminando(null)} />}
        </section>
    );
};

export default Clientes;