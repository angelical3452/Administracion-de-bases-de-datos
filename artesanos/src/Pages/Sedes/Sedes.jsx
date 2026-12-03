import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { SEDES_INICIALES } from "../../data/sedesPrueba";
import "./Sedes.css";

const textoTrabajadores = (n) =>
    n === 0
        ? "0 colaboradores (sin personal asignado)"
        : `${n} colaborador${n === 1 ? "" : "es"} asignado${n === 1 ? "" : "s"}`;

/* ---------- Piezas reutilizables ---------- */

// Ventana modal: se cierra con Escape o al tocar el fondo, y bloquea el scroll de la página
const Modal = ({ onCerrar, ancho = "lg", etiqueta, children }) => {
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
            className="sed-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby={etiqueta}
            onMouseDown={(e) => e.target === e.currentTarget && onCerrar()}
        >
            <div className={`sed-modal__box sed-modal__box--${ancho}`}>{children}</div>
        </div>
    );
};

// Formulario para crear o modificar una sede
const FormSede = ({
    icono,
    titulo,
    subtitulo,
    sede,
    existentes,
    etiquetaInactivo,
    ayudaEstado,
    textoGuardar,
    onGuardar,
    onCerrar,
}) => {
    const [nombre, setNombre] = useState(sede?.nombre ?? "");
    const [estado, setEstado] = useState(sede?.estado ?? "Activo");
    const [error, setError] = useState("");

    const enviar = (e) => {
        e.preventDefault();
        const limpio = nombre.trim();
        if (!limpio) return;

        // Regla: el nombre de cada sede debe ser único
        if (existentes.includes(limpio.toLowerCase())) {
            setError("Ya existe una sede con ese nombre.");
            return;
        }
        onGuardar({ nombre: limpio, estado });
    };

    return (
        <>
            <header className="sed-modal__head">
                <div className="sed-modal__title">
                    <div className="sed-modal__icon">
                        <span className="material-symbols-outlined">{icono}</span>
                    </div>
                    <div>
                        <h3 id="sed-modal-titulo">{titulo}</h3>
                        <p>{subtitulo}</p>
                    </div>
                </div>
                <button type="button" className="sed-icon-btn" aria-label="Cerrar" onClick={onCerrar}>
                    <span className="material-symbols-outlined">close</span>
                </button>
            </header>

            <form className="sed-modal__form" onSubmit={enviar}>
                <div className="sed-field">
                    <label htmlFor="sede-nombre">Nombre de la sede</label>
                    <input
                        id="sede-nombre"
                        type="text"
                        className="sed-input"
                        placeholder="Ej. Sede Pitalito Centro"
                        value={nombre}
                        onChange={(e) => {
                            setNombre(e.target.value);
                            setError("");
                        }}
                        required
                        autoFocus
                    />
                    {error && (
                        <p className="sed-error" role="alert">
                            {error}
                        </p>
                    )}
                </div>

                <div className="sed-field">
                    <label htmlFor="sede-estado">{sede ? "Estado de la sede" : "Estado inicial"}</label>
                    <select
                        id="sede-estado"
                        className="sed-input"
                        value={estado}
                        onChange={(e) => setEstado(e.target.value)}
                    >
                        <option value="Activo">Activo — Operación habilitada</option>
                        <option value="Inactivo">{etiquetaInactivo}</option>
                    </select>
                    {ayudaEstado && <p className="sed-help">{ayudaEstado}</p>}
                </div>

                <div className="sed-modal__actions">
                    <button type="button" className="sed-btn sed-btn--ghost" onClick={onCerrar}>
                        Cancelar
                    </button>
                    <button type="submit" className="sed-btn sed-btn--main">
                        {textoGuardar}
                    </button>
                </div>
            </form>
        </>
    );
};

/* ---------- Página ---------- */

const Sedes = () => {
    const navigate = useNavigate();

    const [sedes, setSedes] = useState(SEDES_INICIALES);
    const [modal, setModal] = useState(null); // { tipo: "crear" | "editar" | "bloqueada" | "eliminar", sede }
    const [menuId, setMenuId] = useState(null); // sede con el menú de opciones abierto
    const [toast, setToast] = useState(null);

    const cerrarModal = useCallback(() => setModal(null), []);
    const avisar = (titulo, mensaje) => setToast({ titulo, mensaje });

    // Cierra el menú de opciones al tocar fuera o con Escape
    useEffect(() => {
        if (menuId === null) return;
        const fuera = (e) => !e.target.closest(".sed-menu") && setMenuId(null);
        const esc = (e) => e.key === "Escape" && setMenuId(null);
        document.addEventListener("mousedown", fuera);
        document.addEventListener("keydown", esc);
        return () => {
            document.removeEventListener("mousedown", fuera);
            document.removeEventListener("keydown", esc);
        };
    }, [menuId]);

    // El aviso desaparece solo
    useEffect(() => {
        if (!toast) return;
        const id = setTimeout(() => setToast(null), 3500);
        return () => clearTimeout(id);
    }, [toast]);

    // Nombres ya usados (en minúscula), sin contar la sede que se está editando
    const nombresUsados = (excluirId) =>
        sedes.filter((s) => s.id !== excluirId).map((s) => s.nombre.toLowerCase());

    /* --- Acciones --- */
    const crear = ({ nombre, estado }) => {
        // TODO: POST /api/sedes  { nombre, estado }
        const id = sedes.reduce((m, s) => Math.max(m, s.id), 0) + 1;
        setSedes((prev) => [...prev, { id, nombre, estado, trabajadores: 0 }]);
        cerrarModal();
        avisar("Sede registrada", `"${nombre}" agregada con éxito`);
    };

    const modificar = ({ nombre, estado }) => {
        // TODO: PUT /api/sedes/:id  { nombre, estado }
        const { sede } = modal;
        setSedes((prev) => prev.map((s) => (s.id === sede.id ? { ...s, nombre, estado } : s)));
        cerrarModal();
        avisar("Sede modificada", `Los datos de "${nombre}" se actualizaron correctamente`);
    };

    // Regla de borrado seguro: una sede con trabajadores no se puede eliminar
    const pedirEliminar = (sede) => {
        setMenuId(null);
        setModal({ tipo: sede.trabajadores > 0 ? "bloqueada" : "eliminar", sede });
    };

    const eliminar = () => {
        const { sede } = modal;
        if (sede.trabajadores > 0) return;

        // TODO: DELETE /api/sedes/:id  (el servidor vuelve a validar y responde 409 si tiene trabajadores)
        setSedes((prev) => prev.filter((s) => s.id !== sede.id));
        cerrarModal();
        avisar("Sede eliminada", `"${sede.nombre}" fue removida exitosamente`);
    };

    const verTrabajadores = () => {
        cerrarModal();
        navigate("/trabajadores");
    };

    return (
        <div className="sed">
            {/* Ruta y encabezado */}
            <header className="sed-top">
                <div className="sed-top__text">

                    <div className="sed-top__title">
                        <h1>Gestión de Sedes</h1>
                    </div>

                    <p>
                        Supervisa, configura y administra las sucursales, terminales activas, capacidad de
                        salón y personal asignado de <strong>Artesanos Pizza Laboyana</strong> en el
                        surcolombiano.
                    </p>
                </div>

                <button type="button" className="sed-nueva" onClick={() => setModal({ tipo: "crear" })}>
                    <span className="material-symbols-outlined">add_circle</span>
                    Nueva sede
                </button>
            </header>

            {/* Regla de negocio */}
            <div className="sed-banner">
                <div className="sed-banner__icon">
                    <span className="material-symbols-outlined">info</span>
                </div>
                <p>
                    <strong>Regla de borrado seguro:</strong> solo se permite eliminar sedes creadas por error
                    que no tengan trabajadores asignados. Las sedes con colaboradores vigentes deben ser
                    reasignadas previamente.
                </p>
            </div>

            {/* Listado */}
            <section className="sed-card">
                <header className="sed-card__head">
                    <div className="sed-card__title">
                        <div className="sed-card__icon">
                            <span className="material-symbols-outlined">storefront</span>
                        </div>
                        <div>
                            <h2>Listado de sedes</h2>
                            <p>Sedes registradas en el sistema de Artesanos Pizza Laboyana</p>
                        </div>
                    </div>
                    <span className="sed-count">
                        {sedes.length} Sede{sedes.length === 1 ? "" : "s"}
                    </span>
                </header>

                {sedes.length === 0 ? (
                    <p className="sed-vacio">No hay sedes registradas. Crea la primera con “Nueva sede”.</p>
                ) : (
                    <ul className="sed-lista">
                        {sedes.map((sede) => {
                            const activa = sede.estado === "Activo";
                            return (
                                <li key={sede.id} className="sed-item">
                                    <div className="sed-item__info">
                                        <div className="sed-item__icon">
                                            <span className="material-symbols-outlined">storefront</span>
                                        </div>
                                        <div>
                                            <h3>{sede.nombre}</h3>
                                            <p>
                                                <span className="material-symbols-outlined">
                                                    {sede.trabajadores > 0 ? "groups" : "person_off"}
                                                </span>
                                                {textoTrabajadores(sede.trabajadores)}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="sed-item__acciones">
                                        <span className={`sed-estado ${activa ? "is-on" : "is-off"}`}>
                                            <i />
                                            {sede.estado}
                                        </span>

                                        <div className="sed-menu">
                                            <button
                                                type="button"
                                                className="sed-icon-btn"
                                                title="Opciones de sede"
                                                aria-label={`Opciones de ${sede.nombre}`}
                                                aria-expanded={menuId === sede.id}
                                                aria-haspopup="true"
                                                onClick={() => setMenuId(menuId === sede.id ? null : sede.id)}
                                            >
                                                <span className="material-symbols-outlined">more_vert</span>
                                            </button>

                                            {menuId === sede.id && (
                                                <div className="sed-menu__lista">
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setMenuId(null);
                                                            setModal({ tipo: "editar", sede });
                                                        }}
                                                    >
                                                        <span className="material-symbols-outlined">edit</span>
                                                        Modificar sede
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="is-danger"
                                                        onClick={() => pedirEliminar(sede)}
                                                    >
                                                        <span className="material-symbols-outlined">delete</span>
                                                        Eliminar sede
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </section>

            {/* Modales */}
            {modal?.tipo === "crear" && (
                <Modal onCerrar={cerrarModal} etiqueta="sed-modal-titulo">
                    <FormSede
                        icono="storefront"
                        titulo="Registrar nueva sede"
                        subtitulo="Configura una nueva sucursal en el sistema"
                        existentes={nombresUsados()}
                        etiquetaInactivo="Inactivo — Sin operación"
                        textoGuardar="Guardar sede"
                        onGuardar={crear}
                        onCerrar={cerrarModal}
                    />
                </Modal>
            )}

            {modal?.tipo === "editar" && (
                <Modal onCerrar={cerrarModal} etiqueta="sed-modal-titulo">
                    <FormSede
                        icono="edit_note"
                        titulo="Modificar sede"
                        subtitulo="Actualiza la información y el estado operativo"
                        sede={modal.sede}
                        existentes={nombresUsados(modal.sede.id)}
                        etiquetaInactivo="Inactivo — Sede suspendida"
                        ayudaEstado="Al inactivar la sede, las operaciones no estarán disponibles pero se conservará la información."
                        textoGuardar="Guardar cambios"
                        onGuardar={modificar}
                        onCerrar={cerrarModal}
                    />
                </Modal>
            )}

            {modal?.tipo === "bloqueada" && (
                <Modal onCerrar={cerrarModal} ancho="md" etiqueta="sed-bloq-titulo">
                    <div className="sed-aviso">
                        <div className="sed-aviso__icon sed-aviso__icon--error">
                            <span className="material-symbols-outlined">shield_lock</span>
                        </div>
                        <h3 id="sed-bloq-titulo">No se puede eliminar la sede</h3>
                        <p>
                            La <strong>{modal.sede.nombre}</strong> cuenta con{" "}
                            <b className="is-error">
                                {modal.sede.trabajadores} colaborador{modal.sede.trabajadores === 1 ? "" : "es"}{" "}
                                activo{modal.sede.trabajadores === 1 ? "" : "s"} asignado
                                {modal.sede.trabajadores === 1 ? "" : "s"}
                            </b>
                            .
                        </p>
                        <div className="sed-aviso__nota">
                            <span className="material-symbols-outlined">policy</span>
                            <span>
                                El sistema no permite borrar sedes con historial o colaboradores vigentes. Para
                                eliminarla, reasigne primero a los trabajadores a otra sede.
                            </span>
                        </div>
                    </div>
                    <footer className="sed-aviso__pie">
                        <button type="button" className="sed-btn sed-btn--ghost" onClick={cerrarModal}>
                            Entendido / Cerrar
                        </button>
                        <button type="button" className="sed-btn sed-btn--soft" onClick={verTrabajadores}>
                            <span className="material-symbols-outlined">groups</span>
                            Ver trabajadores
                        </button>
                    </footer>
                </Modal>
            )}

            {modal?.tipo === "eliminar" && (
                <Modal onCerrar={cerrarModal} ancho="md" etiqueta="sed-elim-titulo">
                    <div className="sed-aviso">
                        <div className="sed-aviso__icon sed-aviso__icon--error">
                            <span className="material-symbols-outlined">delete_forever</span>
                        </div>
                        <h3 id="sed-elim-titulo">¿Eliminar sede creada por error?</h3>
                        <p>
                            Vas a remover <strong>{modal.sede.nombre}</strong>. Esta sede{" "}
                            <b className="is-ok">no cuenta con trabajadores asignados</b>.
                        </p>
                        <p className="sed-aviso__nota sed-aviso__nota--simple">
                            Al confirmarlo, la sede será removida definitivamente del sistema de Artesanos Pizza
                            Laboyana.
                        </p>
                    </div>
                    <footer className="sed-aviso__pie sed-aviso__pie--fila">
                        <button type="button" className="sed-btn sed-btn--ghost" onClick={cerrarModal}>
                            Cancelar
                        </button>
                        <button type="button" className="sed-btn sed-btn--danger" onClick={eliminar}>
                            <span className="material-symbols-outlined">delete</span>
                            Eliminar definitivamente
                        </button>
                    </footer>
                </Modal>
            )}

            {/* Aviso flotante */}
            {toast && (
                <div className="sed-toast" role="status">
                    <div className="sed-toast__icon">
                        <span className="material-symbols-outlined">check_circle</span>
                    </div>
                    <div>
                        <h4>{toast.titulo}</h4>
                        <p>{toast.mensaje}</p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Sedes;
