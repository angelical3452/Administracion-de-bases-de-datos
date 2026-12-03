import { useCallback, useEffect, useRef, useState } from "react";
import Modal from "../../components/Modal/Modal";
import { PROVEEDORES, TIPOS } from "../../data/proveedoresPrueba";
import { formatearTelefonoInput } from "../../utils/formato";
import "./Proveedores.css";

const NIT_VALIDO = /^\d{3}\.\d{3}\.\d{3}-\d$/; // 901.554.231-8
const DIAS_INACTIVIDAD = 90;

const ESTADOS = [
    { clave: "all", etiqueta: "Todos" },
    { clave: "Activo", etiqueta: "Activos" },
    { clave: "Inactivo", etiqueta: "Inactivos" },
];

// Para buscar sin importar tildes ni mayúsculas
const normalizar = (texto) =>
    texto
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();

/* ---------- Formulario (crear y modificar) ---------- */

const FormProveedor = ({ proveedor, existentes, onGuardar, onCerrar }) => {
    const editando = !!proveedor;
    const idRef = useRef(100);

    const [datos, setDatos] = useState({
        nit: proveedor?.nit ?? "",
        nombre: proveedor?.nombre ?? "",
        tipo: proveedor?.tipo ?? "Insumos",
        estado: proveedor?.estado ?? "Activo",
        correo: proveedor?.correo ?? "",
        direccion: proveedor?.direccion ?? "",
    });

    // Teléfonos: el primero es el ACTIVO y los demás son el historial (inactivos)
    const [telefonos, setTelefonos] = useState(() =>
        (proveedor?.telefonos ?? [""]).map((n, i) => ({ id: i + 1, numero: formatearTelefonoInput(n) }))
    );
    const [nuevoId, setNuevoId] = useState(null);
    const [error, setError] = useState("");

    const cambiar = (e) => {
        setDatos((prev) => ({ ...prev, [e.target.name]: e.target.value }));
        setError("");
    };

    const cambiarTelefono = (id, valor) =>
        setTelefonos((prev) => prev.map((t) => (t.id === id ? { ...t, numero: formatearTelefonoInput(valor) } : t)));

    // El número nuevo pasa a ser el activo; el activo anterior baja al historial
    const agregarTelefono = () => {
        const id = ++idRef.current;
        setTelefonos((prev) => [{ id, numero: "" }, ...prev]);
        setNuevoId(id);
    };

    // Si se elimina el activo, el siguiente de la lista pasa a ser el activo
    const quitarTelefono = (id) => setTelefonos((prev) => (prev.length > 1 ? prev.filter((t) => t.id !== id) : prev));

    const enviar = (e) => {
        e.preventDefault();
        const nit = datos.nit.trim();

        if (!NIT_VALIDO.test(nit)) {
            setError("El NIT debe tener el formato 901.554.231-8 (con puntos y dígito de verificación).");
            return;
        }
        if (existentes.includes(nit)) {
            setError("Ya existe un proveedor con ese NIT.");
            return;
        }

        onGuardar({
            ...datos,
            nit,
            nombre: datos.nombre.trim(),
            correo: datos.correo.trim(),
            direccion: datos.direccion.trim(),
            telefonos: telefonos.map((t) => t.numero.replace(/\s/g, "")),
        });
    };

    return (
        <>
            <header className="prv-modal__head">
                <div className="prv-modal__title">
                    <div className={`prv-modal__icon ${editando ? "prv-modal__icon--verde" : ""}`}>
                        <span className="material-symbols-outlined">{editando ? "edit_note" : "domain_add"}</span>
                    </div>
                    <div>
                        <h2 id="prv-modal-titulo">{editando ? "Modificar proveedor" : "Registrar nuevo proveedor"}</h2>
                        <p>
                            {editando
                                ? "Actualiza información comercial, contactos y estado operativo"
                                : "Ingresa los datos comerciales y de contacto oficial"}
                        </p>
                    </div>
                </div>
                <button type="button" className="prv-icon-btn" aria-label="Cerrar" onClick={onCerrar}>
                    <span className="material-symbols-outlined">close</span>
                </button>
            </header>

            <form className="prv-form" onSubmit={enviar}>
                <div className="prv-grid2">
                    <div className="prv-field">
                        <label htmlFor="prv-nit">NIT / Identificación tributaria *</label>
                        <input
                            id="prv-nit"
                            name="nit"
                            className="prv-input"
                            placeholder="Ej. 901.554.231-8"
                            inputMode="numeric"
                            value={datos.nit}
                            onChange={cambiar}
                            required
                            autoFocus={!editando}
                        />
                        <span className="prv-help">Incluye dígito de verificación con guion</span>
                    </div>

                    <div className="prv-field">
                        <label htmlFor="prv-nombre">Razón social / Nombre comercial *</label>
                        <input
                            id="prv-nombre"
                            name="nombre"
                            className="prv-input"
                            placeholder="Ej. Molinos San Jorge Florencia"
                            value={datos.nombre}
                            onChange={cambiar}
                            required
                        />
                    </div>
                </div>

                <div className="prv-grid2">
                    <div className="prv-field">
                        <label htmlFor="prv-tipo">Tipo de proveedor *</label>
                        <select id="prv-tipo" name="tipo" className="prv-input" value={datos.tipo} onChange={cambiar}>
                            {Object.entries(TIPOS).map(([clave, t]) => (
                                <option key={clave} value={clave}>
                                    {t.etiqueta}
                                </option>
                            ))}
                        </select>
                    </div>

                    {editando ? (
                        <div className="prv-field">
                            <label htmlFor="prv-estado">Estado operativo</label>
                            <select
                                id="prv-estado"
                                name="estado"
                                className="prv-input"
                                value={datos.estado}
                                onChange={cambiar}
                            >
                                <option value="Activo">Activo (disponible para órdenes)</option>
                                <option value="Inactivo">Inactivo (suspendido)</option>
                            </select>
                            <span className="prv-help">
                                Los proveedores sin órdenes por más de {DIAS_INACTIVIDAD} días pasan a Inactivo
                                automáticamente.
                            </span>
                        </div>
                    ) : (
                        <div className="prv-field">
                            <label htmlFor="prv-correo">Correo electrónico operativo *</label>
                            <input
                                id="prv-correo"
                                name="correo"
                                type="email"
                                className="prv-input"
                                placeholder="contacto@proveedor.com"
                                value={datos.correo}
                                onChange={cambiar}
                                required
                            />
                        </div>
                    )}
                </div>

                {/* Teléfonos */}
                <fieldset className="prv-tels">
                    <div className="prv-tels__head">
                        <div>
                            <legend>
                                <span className="material-symbols-outlined">call</span>
                                {editando ? "Teléfonos de contacto" : "Teléfono principal *"}
                            </legend>
                            {editando && (
                                <span className="prv-help">
                                    El teléfono más reciente se asigna como «Activo»; los anteriores quedan «Inactivos»
                                </span>
                            )}
                        </div>
                        {editando && (
                            <button type="button" className="prv-add" onClick={agregarTelefono}>
                                <span className="material-symbols-outlined">add</span>
                                Agregar teléfono
                            </button>
                        )}
                    </div>

                    <div className="prv-tels__lista">
                        {telefonos.map((t, i) => (
                            <div key={t.id} className="prv-tel-fila">
                                <div className="prv-input-wrap">
                                    <span>+57</span>
                                    <input
                                        type="tel"
                                        inputMode="tel"
                                        className={`prv-input prv-input--prefijo ${i > 0 ? "is-hist" : ""}`}
                                        placeholder="310 443 9098"
                                        aria-label={i === 0 ? "Teléfono activo" : "Teléfono anterior"}
                                        minLength={12}
                                        maxLength={12}
                                        title="Ingresa un número de 10 dígitos"
                                        value={t.numero}
                                        onChange={(e) => cambiarTelefono(t.id, e.target.value)}
                                        required
                                        autoFocus={t.id === nuevoId}
                                    />
                                </div>
                                {editando && (
                                    <span className={`prv-badge ${i === 0 ? "prv-badge--on" : "prv-badge--off"}`}>
                                        {i === 0 ? <i /> : null}
                                        {i === 0 ? "Activo" : "Inactivo"}
                                    </span>
                                )}
                                {editando && (
                                    <button
                                        type="button"
                                        className="prv-trash"
                                        aria-label="Eliminar teléfono"
                                        title={telefonos.length === 1 ? "Debes conservar al menos un teléfono" : "Eliminar teléfono"}
                                        disabled={telefonos.length === 1}
                                        onClick={() => quitarTelefono(t.id)}
                                    >
                                        <span className="material-symbols-outlined">delete</span>
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                </fieldset>

                <div className={editando ? "prv-grid2" : ""}>
                    {editando && (
                        <div className="prv-field">
                            <label htmlFor="prv-correo">Correo electrónico</label>
                            <input
                                id="prv-correo"
                                name="correo"
                                type="email"
                                className="prv-input"
                                value={datos.correo}
                                onChange={cambiar}
                                required
                            />
                        </div>
                    )}
                    <div className="prv-field">
                        <label htmlFor="prv-direccion">
                            {editando ? "Dirección de despacho" : "Dirección completa de despacho *"}
                        </label>
                        <input
                            id="prv-direccion"
                            name="direccion"
                            className="prv-input"
                            placeholder="Ej. Calle 5 # 10-45, Barrio San Antonio, Florencia, Caquetá"
                            value={datos.direccion}
                            onChange={cambiar}
                            required
                        />
                    </div>
                </div>

                {error && (
                    <p className="prv-error" role="alert">
                        {error}
                    </p>
                )}

                <div className="prv-modal__acciones">
                    <button type="button" className="prv-btn prv-btn--ghost" onClick={onCerrar}>
                        Cancelar
                    </button>
                    <button type="submit" className="prv-btn prv-btn--main">
                        {editando ? "Guardar cambios" : "Guardar proveedor"}
                    </button>
                </div>
            </form>
        </>
    );
};

/* ---------- Tarjeta de proveedor ---------- */

const TarjetaProveedor = ({ prov, onEditar, onEliminar }) => {
    const tipo = TIPOS[prov.tipo];
    const inactivo = prov.estado === "Inactivo";
    const porRegla = inactivo && prov.diasSinOrden > DIAS_INACTIVIDAD;
    const nuevo = prov.pedidos === 0;

    return (
        <article className={`prv-card ${nuevo ? "prv-card--nuevo" : ""} ${inactivo ? "is-inactivo" : ""}`}>
            <div className="prv-card__main">
                <div className="prv-card__top">
                    <span className={`prv-tipo ${inactivo ? "prv-tipo--gris" : ""}`}>
                        <span className="material-symbols-outlined">{tipo.icono}</span>
                        <span>
                            <small>Tipo de proveedor:</small> <b>{tipo.etiqueta}</b>
                        </span>
                    </span>

                    <div className="prv-card__estados">
                        {nuevo && <span className="prv-nuevo">Nuevo</span>}
                        {porRegla ? (
                            <span className="prv-estado prv-estado--auto" tabIndex={0} aria-describedby={`tip-${prov.id}`}>
                                <span className="material-symbols-outlined">timer_off</span>
                                Inactivo (+{DIAS_INACTIVIDAD} días)
                                <span id={`tip-${prov.id}`} role="tooltip" className="prv-tip">
                                    Inactivo automáticamente: sin órdenes registradas en los últimos {DIAS_INACTIVIDAD} días.
                                </span>
                            </span>
                        ) : (
                            <span className={`prv-estado ${inactivo ? "prv-estado--off" : "prv-estado--on"}`}>
                                {prov.estado}
                            </span>
                        )}
                    </div>
                </div>

                <div>
                    <h2>{prov.nombre}</h2>
                    <p className="prv-card__id">
                        <b className={inactivo ? "is-gris" : ""}>NIT: {prov.nit}</b>
                        {prov.nota && (
                            <>
                                <i>•</i>
                                <span>{prov.nota}</span>
                            </>
                        )}
                    </p>
                </div>

                <div className="prv-contacto">
                    <div className="prv-contacto__item prv-contacto__item--tels">
                        <span className="material-symbols-outlined prv-ic-tel">call</span>
                        <div>
                            <small>Teléfonos de contacto</small>
                            {prov.telefonos.map((t, i) => (
                                <div key={t} className="prv-contacto__tel">
                                    <span className={i === 0 ? "" : "is-hist"}>{formatearTelefonoInput(t)}</span>
                                    <span className={`prv-badge ${i === 0 ? "prv-badge--on" : "prv-badge--off"}`}>
                                        {i === 0 ? <i /> : null}
                                        {i === 0 ? "Activo" : "Inactivo"}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="prv-contacto__item">
                        <span className="material-symbols-outlined prv-ic-mail">mail</span>
                        <div>
                            <small>Correo electrónico</small>
                            <span className="prv-contacto__txt">{prov.correo}</span>
                        </div>
                    </div>

                    <div className="prv-contacto__item prv-contacto__item--ancho">
                        <span className="material-symbols-outlined prv-ic-loc">location_on</span>
                        <div>
                            <small>Sede &amp; origen</small>
                            <span className="prv-contacto__dir">{prov.direccion}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="prv-card__pie">
                <button type="button" className="prv-btn prv-btn--soft" onClick={() => onEditar(prov)}>
                    <span className="material-symbols-outlined">edit</span>
                    Modificar
                </button>
                <button
                    type="button"
                    className={`prv-btn prv-btn--eliminar ${nuevo ? "is-libre" : ""}`}
                    onClick={() => onEliminar(prov)}
                >
                    <span className="material-symbols-outlined">delete</span>
                    Eliminar
                </button>
            </div>
        </article>
    );
};

/* ---------- Página ---------- */

const Proveedores = () => {
    const [proveedores, setProveedores] = useState(PROVEEDORES);
    const [busqueda, setBusqueda] = useState("");
    const [tipo, setTipo] = useState("all");
    const [estado, setEstado] = useState("all");
    const [modal, setModal] = useState(null); // { tipo: "crear" | "editar" | "bloqueado" | "eliminar", prov }
    const [toast, setToast] = useState(null);

    const cerrarModal = useCallback(() => setModal(null), []);

    // El aviso desaparece solo
    useEffect(() => {
        if (!toast) return;
        const id = setTimeout(() => setToast(null), 3500);
        return () => clearTimeout(id);
    }, [toast]);

    // TODO: enviar estos filtros a GET /api/proveedores y mostrar lo que responda el servidor.
    const q = normalizar(busqueda.trim());
    const digitos = q.replace(/\D/g, "");
    const visibles = proveedores.filter((p) => {
        if (tipo !== "all" && p.tipo !== tipo) return false;
        if (estado !== "all" && p.estado !== estado) return false;
        if (!q) return true;

        const texto = normalizar(`${p.nombre} ${p.correo} ${p.nit} ${p.nota}`);
        const nitSinPuntos = p.nit.replace(/\D/g, "");
        return (
            texto.includes(q) ||
            (digitos && (nitSinPuntos.includes(digitos) || p.telefonos.some((t) => t.includes(digitos))))
        );
    });

    const restablecer = () => {
        setBusqueda("");
        setTipo("all");
        setEstado("all");
    };

    /* --- Acciones --- */
    const crear = (datos) => {
        // TODO: POST /api/proveedores
        const id = proveedores.reduce((m, p) => Math.max(m, p.id), 0) + 1;
        setProveedores((prev) => [...prev, { ...datos, id, nota: "", pedidos: 0, diasSinOrden: null, estado: "Activo" }]);
        cerrarModal();
        setToast("Nuevo proveedor registrado con éxito.");
    };

    const modificar = (datos) => {
        // TODO: PUT /api/proveedores/:id
        const { prov } = modal;
        setProveedores((prev) => prev.map((p) => (p.id === prov.id ? { ...p, ...datos } : p)));
        cerrarModal();
        setToast("Cambios del proveedor guardados correctamente.");
    };

    // Regla: con pedidos asociados solo se puede inactivar; sin pedidos se puede eliminar
    const pedirEliminar = (prov) => setModal({ tipo: prov.pedidos > 0 ? "bloqueado" : "eliminar", prov });

    const eliminar = () => {
        const { prov } = modal;
        if (prov.pedidos > 0) return;

        // TODO: DELETE /api/proveedores/:id  (el servidor vuelve a validar y responde 409 si tiene pedidos)
        setProveedores((prev) => prev.filter((p) => p.id !== prov.id));
        cerrarModal();
        setToast("Proveedor eliminado permanentemente del catálogo.");
    };

    const nombresDe = (excluirId) => proveedores.filter((p) => p.id !== excluirId).map((p) => p.nit);

    return (
        <div className="prv">
            {/* Encabezado */}
            <header className="prv-hero">
                <div>
                    <h1>Gestión de Proveedores</h1>
                    <p>
                        Administra el catálogo de proveedores de suministros, insumos agrícolas de Florencia y el
                        Caquetá, empaques ecológicos y mantenimiento de hornos de leña.
                    </p>
                </div>
                <button type="button" className="prv-nuevo-btn" onClick={() => setModal({ tipo: "crear" })}>
                    <span className="material-symbols-outlined">add_circle</span>
                    Nuevo proveedor
                </button>
            </header>

            {/* Regla de negocio */}
            <div className="prv-banner">
                <div className="prv-banner__icon">
                    <span className="material-symbols-outlined">schedule</span>
                </div>
                <div className="prv-banner__texto">
                    <strong>Regla de Inactividad Automática</strong>
                    <p>
                        Aquellos proveedores que no registren pedidos o recepciones de insumos durante más de{" "}
                        {DIAS_INACTIVIDAD} días pasarán automáticamente al estado <b>Inactivo</b> para preservar la
                        integridad histórica y prevenir compras obsoletas.
                    </p>
                </div>
                <span className="prv-banner__pill">{DIAS_INACTIVIDAD} días límite</span>
            </div>

            {/* Filtros */}
            <section className="prv-filtros">
                <div className="prv-filtros__fila">
                    <div className="prv-buscar">
                        <span className="material-symbols-outlined">search</span>
                        <input
                            type="search"
                            placeholder="Buscar por NIT, nombre comercial o contacto..."
                            aria-label="Buscar proveedor"
                            value={busqueda}
                            onChange={(e) => setBusqueda(e.target.value)}
                        />
                    </div>
                    <p className="prv-cuenta" role="status">
                        <span className="material-symbols-outlined">storefront</span>
                        {visibles.length} {visibles.length === 1 ? "Proveedor registrado" : "Proveedores registrados"}
                    </p>
                </div>

                <div className="prv-filtros__fila prv-filtros__fila--sec">
                    <div className="prv-chips" role="group" aria-label="Tipo de proveedor">
                        <span className="prv-chips__label">
                            <span className="material-symbols-outlined">category</span>
                            Tipo:
                        </span>
                        <button
                            type="button"
                            className={tipo === "all" ? "is-active" : ""}
                            aria-pressed={tipo === "all"}
                            onClick={() => setTipo("all")}
                        >
                            Todos
                        </button>
                        {Object.entries(TIPOS).map(([clave, t]) => (
                            <button
                                key={clave}
                                type="button"
                                className={tipo === clave ? "is-active" : ""}
                                aria-pressed={tipo === clave}
                                onClick={() => setTipo(clave)}
                            >
                                {t.etiqueta}
                            </button>
                        ))}
                    </div>

                    <div className="prv-seg" role="group" aria-label="Estado">
                        {ESTADOS.map((e) => (
                            <button
                                key={e.clave}
                                type="button"
                                className={estado === e.clave ? "is-active" : ""}
                                aria-pressed={estado === e.clave}
                                onClick={() => setEstado(e.clave)}
                            >
                                {e.etiqueta}
                            </button>
                        ))}
                    </div>
                </div>
            </section>

            {/* Listado */}
            {visibles.length > 0 ? (
                <div className="prv-grid">
                    {visibles.map((p) => (
                        <TarjetaProveedor
                            key={p.id}
                            prov={p}
                            onEditar={(prov) => setModal({ tipo: "editar", prov })}
                            onEliminar={pedirEliminar}
                        />
                    ))}
                </div>
            ) : (
                <div className="prv-vacio">
                    <div className="prv-vacio__icon">
                        <span className="material-symbols-outlined">manage_search</span>
                    </div>
                    <h3>No se encontraron proveedores</h3>
                    <p>Prueba ajustando el término de búsqueda o seleccionando otra categoría de insumos.</p>
                    <button type="button" className="prv-btn prv-btn--soft" onClick={restablecer}>
                        Restablecer filtros
                    </button>
                </div>
            )}

            {/* Modales */}
            {modal?.tipo === "crear" && (
                <Modal onCerrar={cerrarModal} ancho="lg" etiqueta="prv-modal-titulo">
                    <FormProveedor existentes={nombresDe()} onGuardar={crear} onCerrar={cerrarModal} />
                </Modal>
            )}

            {modal?.tipo === "editar" && (
                <Modal onCerrar={cerrarModal} ancho="lg" etiqueta="prv-modal-titulo">
                    <FormProveedor
                        proveedor={modal.prov}
                        existentes={nombresDe(modal.prov.id)}
                        onGuardar={modificar}
                        onCerrar={cerrarModal}
                    />
                </Modal>
            )}

            {modal?.tipo === "bloqueado" && (
                <Modal onCerrar={cerrarModal} ancho="sm" etiqueta="prv-bloq-titulo">
                    <div className="prv-aviso">
                        <div className="prv-aviso__icon prv-aviso__icon--error">
                            <span className="material-symbols-outlined">block</span>
                        </div>
                        <h3 id="prv-bloq-titulo">No se puede eliminar este proveedor</h3>
                        <p>
                            El proveedor <strong>{modal.prov.nombre}</strong> tiene registros históricos e
                            información operativa asociada en el sistema ({modal.prov.pedidos} pedidos).
                        </p>
                        <div className="prv-aviso__nota">
                            <span className="material-symbols-outlined">info</span>
                            <span>
                                Por normativas contables y trazabilidad de masa madre y materias primas, solo es
                                posible cambiar su estado a <strong>Inactivo</strong>.
                            </span>
                        </div>
                        <button type="button" className="prv-btn prv-btn--ghost prv-btn--full" onClick={cerrarModal}>
                            Entendido
                        </button>
                    </div>
                </Modal>
            )}

            {modal?.tipo === "eliminar" && (
                <Modal onCerrar={cerrarModal} ancho="sm" etiqueta="prv-elim-titulo">
                    <div className="prv-aviso">
                        <div className="prv-aviso__icon prv-aviso__icon--error">
                            <span className="material-symbols-outlined">warning</span>
                        </div>
                        <h3 id="prv-elim-titulo">¿Eliminar proveedor creado por error?</h3>
                        <p>
                            Se eliminará permanentemente a <strong>{modal.prov.nombre}</strong> del catálogo.
                        </p>
                        <div className="prv-aviso__nota prv-aviso__nota--ok">
                            <span className="material-symbols-outlined">check_circle</span>
                            <span>Verificado: este registro no cuenta con movimientos de insumos asociados.</span>
                        </div>
                        <div className="prv-aviso__botones">
                            <button type="button" className="prv-btn prv-btn--ghost" onClick={cerrarModal}>
                                Cancelar
                            </button>
                            <button type="button" className="prv-btn prv-btn--danger" onClick={eliminar}>
                                Sí, eliminar
                            </button>
                        </div>
                    </div>
                </Modal>
            )}

            {toast && (
                <div className="prv-toast" role="status">
                    <span className="material-symbols-outlined">check_circle</span>
                    {toast}
                </div>
            )}
        </div>
    );
};

export default Proveedores;
