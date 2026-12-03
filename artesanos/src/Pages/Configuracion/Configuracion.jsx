import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import mascota from "../../assets/mascota.png";
import { obtenerUsuario } from "../../utils/session";
import { ETIQUETA_ROL, RUTA_INICIO } from "../../config/menu";
import { PERFILES_PRUEBA } from "../../data/perfilesPrueba (1)";
import { formatearCedula, formatearTelefonoInput } from "../../utils/formato";
import "./Configuracion.css";

// Mínimo 8 caracteres y al menos un número o un símbolo
const claveValida = (c) => c.length >= 8 && (/\d/.test(c) || /[^A-Za-z0-9]/.test(c));

/* ---------- Piezas reutilizables ---------- */

const Tarjeta = ({ icono, tono, titulo, descripcion, accion, compacta, children }) => (
    <section className={`cfg-card ${compacta ? "cfg-card--compacta" : ""}`}>
        <header className="cfg-card__head">
            <div className="cfg-card__title">
                <div className={`cfg-card__icon cfg-card__icon--${tono}`}>
                    <span className="material-symbols-outlined">{icono}</span>
                </div>
                <div>
                    <h2>{titulo}</h2>
                    <p>{descripcion}</p>
                </div>
            </div>
            {accion}
        </header>
        {children}
    </section>
);

const ClaveInput = ({ id, valor, onCambio, placeholder, autoComplete }) => {
    const [ver, setVer] = useState(false);
    return (
        <div className="cfg-input-wrap">
            <input
                id={id}
                type={ver ? "text" : "password"}
                className="cfg-input cfg-input--sm cfg-input--right"
                placeholder={placeholder}
                autoComplete={autoComplete}
                value={valor}
                onChange={(e) => onCambio(e.target.value)}
            />
            <button
                type="button"
                className="cfg-eye"
                aria-label="Ver u ocultar contraseña"
                onClick={() => setVer((v) => !v)}
            >
                <span className="material-symbols-outlined">{ver ? "visibility_off" : "visibility"}</span>
            </button>
        </div>
    );
};

/* ---------- Página ---------- */

const Configuracion = () => {
    const usuario = obtenerUsuario();
    const perfil = PERFILES_PRUEBA[usuario?.id];

    // Datos personales y de contacto
    const [datos, setDatos] = useState({
        nombres: perfil?.nombres ?? usuario?.nombre ?? "",
        apellidos: perfil?.apellidos ?? "",
        correo: perfil?.correo ?? "",
        usuario: (usuario?.usuario ?? "").split("@")[0],
    });

    // Teléfonos: el primero es el ACTIVO y los demás son el historial (inactivos)
    const idRef = useRef(100);
    const [telefonos, setTelefonos] = useState(() => {
        const lista = [perfil?.telefono, ...(perfil?.telefonosAnteriores ?? [])]
            .filter(Boolean)
            .map((n, i) => ({ id: i + 1, numero: formatearTelefonoInput(n) }));
        return lista.length ? lista : [{ id: 1, numero: "" }];
    });
    const [nuevoId, setNuevoId] = useState(null);

    // Cambio de contraseña
    const [claveActual, setClaveActual] = useState("");
    const [claveNueva, setClaveNueva] = useState("");
    const [avisoClave, setAvisoClave] = useState(null); // { tipo: "ok" | "error", texto }

    const [guardado, setGuardado] = useState(false);

    if (!usuario) return null;

    const rol = ETIQUETA_ROL[usuario.rol] ?? usuario.rol;

    const handleDato = (e) => {
        const { name, value } = e.target;
        setDatos((prev) => ({ ...prev, [name]: value }));
    };

    /* --- Teléfonos --- */
    const handleTelefono = (id, valor) => {
        setTelefonos((prev) =>
            prev.map((t) => (t.id === id ? { ...t, numero: formatearTelefonoInput(valor) } : t))
        );
    };

    // El número nuevo pasa a ser el activo; el activo anterior baja al historial
    const agregarTelefono = () => {
        const id = ++idRef.current;
        setTelefonos((prev) => [{ id, numero: "" }, ...prev]);
        setNuevoId(id);
    };

    // Si se elimina el activo, el siguiente de la lista pasa a ser el activo
    const eliminarTelefono = (id) => {
        setTelefonos((prev) => (prev.length > 1 ? prev.filter((t) => t.id !== id) : prev));
    };

    /* --- Contraseña --- */
    const cambiarClave = () => {
        if (!claveActual) {
            setAvisoClave({ tipo: "error", texto: "Escribe tu contraseña actual para autorizar el cambio." });
            return;
        }
        if (!claveValida(claveNueva)) {
            setAvisoClave({
                tipo: "error",
                texto: "La nueva contraseña debe tener mínimo 8 caracteres y al menos un número o símbolo.",
            });
            return;
        }
        if (claveNueva === claveActual) {
            setAvisoClave({ tipo: "error", texto: "La nueva contraseña debe ser distinta a la actual." });
            return;
        }

        // TODO: PUT /api/auth/cambiar-clave  { claveActual, claveNueva }
        // El backend verifica la clave actual contra el hash (bcrypt) y guarda el hash de la nueva.
        setClaveActual("");
        setClaveNueva("");
        setAvisoClave({ tipo: "ok", texto: "Contraseña actualizada correctamente." });
    };

    /* --- Guardar --- */
    const handleSubmit = (e) => {
        e.preventDefault();

        // TODO: PUT /api/colaboradores/me
        console.log("Configuración:", {
            ...datos,
            telefonoActivo: telefonos[0]?.numero.replace(/\s/g, ""),
            telefonosAnteriores: telefonos.slice(1).map((t) => t.numero.replace(/\s/g, "")),
        });

        setGuardado(true);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    return (
        <div className="cfg">
            {/* Ruta y encabezado */}
            <div className="cfg-top">
                <div className="cfg-top__text">
                    <nav className="cfg-crumbs" aria-label="Ruta de navegación">
                        <Link to={RUTA_INICIO[usuario.rol]}>Sistema interno</Link>
                        <span aria-hidden="true">/</span>
                        <Link to="/perfil">Perfil</Link>
                        <span aria-hidden="true">/</span>
                        <span className="cfg-crumbs__actual" aria-current="page">
                            Configuración
                        </span>
                    </nav>

                    <h1>
                        Configuración de cuenta
                        <span className="cfg-pill">Modo edición</span>
                    </h1>
                    <p>
                        Modifica tus datos personales, actualiza tu correo, gestiona tus líneas telefónicas
                        de contacto y actualiza tu credencial de acceso al sistema de{" "}
                        <strong>Artesanos Pizza Laboyana</strong>.
                    </p>
                </div>

                <Link to={RUTA_INICIO[usuario.rol]} className="cfg-back">
                    <span className="material-symbols-outlined">arrow_back</span>
                    <span>Volver al panel</span>
                </Link>
            </div>

            {/* Aviso de guardado */}
            {guardado && (
                <div className="cfg-alert" role="status">
                    <span className="material-symbols-outlined cfg-alert__icon">check_circle</span>
                    <div className="cfg-alert__body">
                        <h3>¡Información actualizada con éxito!</h3>
                        <p>
                            Tus datos personales, teléfonos y credenciales han sido registrados y
                            sincronizados con el servidor de la sede Florencia.
                        </p>
                    </div>
                    <button type="button" aria-label="Cerrar aviso" onClick={() => setGuardado(false)}>
                        <span className="material-symbols-outlined">close</span>
                    </button>
                </div>
            )}

            <form className="cfg-grid" onSubmit={handleSubmit}>
                {/* ===== Columna izquierda ===== */}
                <div className="cfg-col">
                    {/* Datos personales */}
                    <Tarjeta
                        icono="person"
                        tono="orange"
                        titulo="Datos de identificación personal"
                        descripcion="Información base del trabajador en el sistema de Artesanos"
                        accion={<span className="cfg-note-pill">Campos editables</span>}
                    >
                        <div className="cfg-fields">
                            <div className="cfg-field">
                                <label htmlFor="cedula">
                                    <span>Documento de identidad</span>
                                    <em>Identificador único</em>
                                </label>
                                <div className="cfg-input-wrap">
                                    <span className="material-symbols-outlined cfg-icon-left">badge</span>
                                    <input
                                        id="cedula"
                                        type="text"
                                        className="cfg-input cfg-input--left cfg-input--readonly"
                                        value={formatearCedula(perfil?.cedula)}
                                        readOnly
                                    />
                                </div>
                                <p className="cfg-help">El documento no se puede modificar</p>
                            </div>

                            <div className="cfg-field">
                                <label htmlFor="cargo">
                                    <span>Cargo</span>
                                </label>
                                <div className="cfg-input-wrap">
                                    <span className="material-symbols-outlined cfg-icon-left cfg-icon-left--brand">
                                        work
                                    </span>
                                    <input
                                        id="cargo"
                                        type="text"
                                        className="cfg-input cfg-input--left cfg-input--cargo"
                                        value={rol}
                                        disabled
                                    />
                                </div>
                                <p className="cfg-help">Para cambio de rol contactar a Administración</p>
                            </div>

                            <div className="cfg-field">
                                <label htmlFor="nombres">
                                    <span>
                                        Nombres completos <b>*</b>
                                    </span>
                                </label>
                                <input
                                    id="nombres"
                                    name="nombres"
                                    type="text"
                                    className="cfg-input"
                                    placeholder="Primer y segundo nombre"
                                    value={datos.nombres}
                                    onChange={handleDato}
                                    required
                                />
                                <p className="cfg-help">Primer y segundo nombre</p>
                            </div>

                            <div className="cfg-field">
                                <label htmlFor="apellidos">
                                    <span>
                                        Apellidos <b>*</b>
                                    </span>
                                </label>
                                <input
                                    id="apellidos"
                                    name="apellidos"
                                    type="text"
                                    className="cfg-input"
                                    placeholder="Primer y segundo apellido"
                                    value={datos.apellidos}
                                    onChange={handleDato}
                                    required
                                />
                                <p className="cfg-help">Primer y segundo apellido</p>
                            </div>
                        </div>
                    </Tarjeta>

                    {/* Teléfonos */}
                    <Tarjeta
                        icono="call"
                        tono="green"
                        titulo="Teléfonos de contacto operativo"
                        descripcion="Al registrar un nuevo número celular, este se establece automáticamente como activo y el celular anterior pasa al historial como inactivo."
                        accion={
                            <button type="button" className="cfg-add" onClick={agregarTelefono}>
                                <span className="material-symbols-outlined">add</span>
                                Añadir celular
                            </button>
                        }
                    >
                        <div className="cfg-phones">
                            {telefonos.map((t, i) => {
                                const activo = i === 0;
                                return (
                                    <div key={t.id} className={`cfg-phone ${activo ? "is-active" : "is-prev"}`}>
                                        <div className="cfg-phone__main">
                                            <div className="cfg-phone__top">
                                                <label htmlFor={`tel-${t.id}`}>
                                                    {activo ? "Celular actual (principal)" : "Celular anterior"}
                                                </label>
                                                <span className={`cfg-badge ${activo ? "cfg-badge--on" : "cfg-badge--off"}`}>
                                                    {activo && <span className="cfg-pulse" />}
                                                    {activo ? "Activo" : "Inactivo (histórico)"}
                                                </span>
                                            </div>

                                            <div className="cfg-input-wrap">
                                                <span className="cfg-prefix">+57</span>
                                                <input
                                                    id={`tel-${t.id}`}
                                                    type="tel"
                                                    inputMode="tel"
                                                    className="cfg-input cfg-input--sm cfg-input--prefix"
                                                    placeholder="300 000 0000"
                                                    minLength={12}
                                                    maxLength={12}
                                                    title="Ingresa un número de 10 dígitos"
                                                    value={t.numero}
                                                    onChange={(e) => handleTelefono(t.id, e.target.value)}
                                                    required={activo}
                                                    autoFocus={t.id === nuevoId}
                                                />
                                            </div>

                                            <p className={activo ? "cfg-help cfg-help--ok" : "cfg-help"}>
                                                {activo
                                                    ? "Línea principal vigente para avisos de turno y emergencias"
                                                    : "Reemplazado automáticamente al registrar la línea activa"}
                                            </p>
                                        </div>

                                        <button
                                            type="button"
                                            className="cfg-trash"
                                            title={
                                                telefonos.length === 1
                                                    ? "Debes conservar al menos un número"
                                                    : "Eliminar número"
                                            }
                                            aria-label="Eliminar número"
                                            disabled={telefonos.length === 1}
                                            onClick={() => eliminarTelefono(t.id)}
                                        >
                                            <span className="material-symbols-outlined">delete</span>
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    </Tarjeta>

                    {/* Correo */}
                    <Tarjeta
                        icono="mail"
                        tono="amber"
                        titulo="Correo electrónico de notificaciones"
                        descripcion="Correo personal donde recibirás comprobantes de nómina, códigos de recuperación y avisos"
                    >
                        <div className="cfg-field">
                            <label htmlFor="correo">
                                <span>
                                    Correo personal <b>*</b>
                                </span>
                                <em className="cfg-verified">
                                    <span className="material-symbols-outlined">check</span>
                                    Verificado para recuperación
                                </em>
                            </label>
                            <div className="cfg-input-wrap">
                                <span className="material-symbols-outlined cfg-icon-left">alternate_email</span>
                                <input
                                    id="correo"
                                    name="correo"
                                    type="email"
                                    className="cfg-input cfg-input--left"
                                    placeholder="nombre@ejemplo.com"
                                    autoComplete="email"
                                    value={datos.correo}
                                    onChange={handleDato}
                                    required
                                />
                            </div>
                            <p className="cfg-help">
                                No se requiere correo corporativo; puedes registrar cualquier correo de uso
                                personal frecuente.
                            </p>
                        </div>
                    </Tarjeta>
                </div>

                {/* ===== Columna derecha ===== */}
                <div className="cfg-col">
                    {/* Credenciales */}
                    <Tarjeta
                        compacta
                        icono="lock"
                        tono="red"
                        titulo="Credenciales de acceso"
                        descripcion="Autenticación en terminal"
                    >
                        <div className="cfg-stack">
                            <div className="cfg-field">
                                <label htmlFor="usuario">
                                    <span>Usuario de sistema</span>
                                </label>
                                <div className="cfg-input-wrap">
                                    <span className="cfg-at">@</span>
                                    <input
                                        id="usuario"
                                        name="usuario"
                                        type="text"
                                        className="cfg-input cfg-input--sm cfg-input--at"
                                        placeholder="tu_usuario"
                                        autoComplete="username"
                                        value={datos.usuario}
                                        onChange={handleDato}
                                    />
                                </div>
                                <p className="cfg-help">Usado para iniciar sesión en cualquier terminal de Florencia</p>
                            </div>

                            <div className="cfg-field cfg-field--sep">
                                <label htmlFor="claveActual">
                                    <span>Contraseña actual</span>
                                </label>
                                <ClaveInput
                                    id="claveActual"
                                    valor={claveActual}
                                    onCambio={setClaveActual}
                                    placeholder="Tu contraseña actual"
                                    autoComplete="current-password"
                                />
                            </div>

                            <div className="cfg-field">
                                <label htmlFor="claveNueva">
                                    <span>Nueva contraseña</span>
                                </label>
                                <ClaveInput
                                    id="claveNueva"
                                    valor={claveNueva}
                                    onCambio={setClaveNueva}
                                    placeholder="Mínimo 8 caracteres"
                                    autoComplete="new-password"
                                />
                                <p className="cfg-help">Mínimo 8 caracteres, al menos un número o símbolo.</p>
                            </div>

                            {avisoClave && (
                                <p
                                    className={`cfg-aviso cfg-aviso--${avisoClave.tipo}`}
                                    role={avisoClave.tipo === "error" ? "alert" : "status"}
                                >
                                    <span className="material-symbols-outlined">
                                        {avisoClave.tipo === "ok" ? "check_circle" : "error"}
                                    </span>
                                    {avisoClave.texto}
                                </p>
                            )}

                            <button type="button" className="cfg-btn-soft" onClick={cambiarClave}>
                                <span className="material-symbols-outlined">key</span>
                                Cambiar contraseña
                            </button>
                        </div>
                    </Tarjeta>

                    {/* Consejo */}
                    <aside className="cfg-tip">
                        <img src={mascota} alt="Mascota Artesanos Pizza" />
                        <div>
                            <span className="cfg-tip__tag">Consejo del chef</span>
                            <h3>Mantén actualizados tus datos</h3>
                            <p>
                                Recuerda registrar al menos un número telefónico activo para que el jefe de
                                turno pueda comunicarte cambios de horario o cierres especiales de cocina.
                            </p>
                        </div>
                    </aside>

                    {/* Guardar */}
                    <div className="cfg-save">
                        <button type="submit" className="cfg-btn">
                            <span className="material-symbols-outlined">save</span>
                            Guardar y actualizar datos
                        </button>
                        <Link to="/inicio" className="cfg-cancel">
                            Cancelar cambios y regresar
                        </Link>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default Configuracion;
