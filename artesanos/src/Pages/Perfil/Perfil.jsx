import { Link } from "react-router-dom";
import { obtenerUsuario, iniciales } from "../../utils/session";
import { ETIQUETA_ROL, RUTA_INICIO } from "../../config/menu";
import "./Perfil.css";

// Datos de prueba, por id de usuario.  //borrar
// TODO: reemplazar por GET /api/colaboradores/me (el backend identifica al usuario por su token)
const PERFILES_PRUEBA = {
    1: { cedula: "1083928123", nombres: "Carlos Alberto", apellidos: "Gómez Muñoz", telefono: "3104567890", correo: "carlos.gomez@gmail.com", sede: "Sede Florencia" },
    2: { cedula: "1075284912", nombres: "Laura Camila", apellidos: "Ramírez Pérez", telefono: "3119876543", correo: "laura.ramirez@gmail.com", sede: "Sede Florencia" },
    3: { cedula: "1117502345", nombres: "Andrés Felipe", apellidos: "Rojas Cuéllar", telefono: "3122345678", correo: "andres.rojas@gmail.com", sede: "Sede Florencia" },
    4: { cedula: "1117498760", nombres: "María Fernanda", apellidos: "Rojas Silva", telefono: "3135551234", correo: "maria.rojas@gmail.com", sede: "Sede Florencia" },
};

const formatearCedula = (c) => (c ? `C.C. ${Number(c).toLocaleString("es-CO")}` : "—");

// "3124589210" -> "+57 312 458 9210"
const formatearTelefono = (t) =>
    t && t.length === 10 ? `+57 ${t.slice(0, 3)} ${t.slice(3, 6)} ${t.slice(6)}` : t || "—";

/* ---------- Piezas reutilizables ---------- */

const Seccion = ({ icono, titulo, descripcion, children }) => (
    <section className="prf-card">
        <header className="prf-card__head">
            <div className="prf-card__icon">
                <span className="material-symbols-outlined">{icono}</span>
            </div>
            <div>
                <h3>{titulo}</h3>
                <p>{descripcion}</p>
            </div>
        </header>
        {children}
    </section>
);

const Dato = ({ label, valor, nota, icono, mono, ancho }) => (
    <div className={`prf-dato ${ancho ? "prf-dato--ancho" : ""}`}>
        <span className="prf-dato__label">{label}</span>
        <span className={`prf-dato__valor ${mono ? "is-mono" : ""}`}>
            {icono && <span className="material-symbols-outlined">{icono}</span>}
            <span>{valor}</span>
        </span>
        {nota && <span className="prf-dato__nota">{nota}</span>}
    </div>
);

const Credencial = ({ icono, label, valor, mono, clave }) => (
    <div className="prf-cred">
        <div className="prf-cred__icon">
            <span className="material-symbols-outlined">{icono}</span>
        </div>
        <div className="prf-cred__text">
            <span className="prf-dato__label">{label}</span>
            <p className={`${mono ? "is-mono" : ""} ${clave ? "is-clave" : ""}`}>{valor}</p>
        </div>
    </div>
);

/* ---------- Página ---------- */

const Perfil = () => {
    const usuario = obtenerUsuario();
    if (!usuario) return null;

    const perfil = PERFILES_PRUEBA[usuario.id];
    const rol = ETIQUETA_ROL[usuario.rol] ?? usuario.rol;
    const nombreCompleto = perfil ? `${perfil.nombres} ${perfil.apellidos}` : usuario.nombre;
    const usuarioRed = `@${(usuario.usuario ?? "").split("@")[0]}`;

    return (
        <div className="prf">
            {/* Ruta y encabezado */}
            <div className="prf-top">
                <div className="prf-top__text">
                    <nav className="prf-crumbs" aria-label="Ruta de navegación">
                        <Link to={RUTA_INICIO[usuario.rol]}>
                            <span className="material-symbols-outlined">home</span>
                            <span>Inicio</span>
                        </Link>
                        <span aria-hidden="true">/</span>
                        <span className="prf-crumbs__actual" aria-current="page">
                            Perfil de colaborador
                        </span>
                    </nav>
                    <h1>Mi perfil de colaborador</h1>
                    <p>Consulta y verifica tu información de perfil.</p>
                </div>

                <Link to={RUTA_INICIO[usuario.rol]} className="prf-back">
                    <span className="material-symbols-outlined">arrow_back</span>
                    <span>Volver al panel</span>
                </Link>
            </div>

            {/* Tarjeta de identidad */}
            <section className="prf-hero">
                <div className="prf-hero__glow prf-hero__glow--orange" />
                <div className="prf-hero__glow prf-hero__glow--green" />

                <div className="prf-hero__content">
                    <div className="prf-hero__avatar-wrap">
                        <div className="prf-hero__avatar" aria-hidden="true">
                            {iniciales(nombreCompleto)}
                        </div>
                        <span className="prf-hero__verified" title="Colaborador activo">
                            <span className="material-symbols-outlined">verified</span>
                        </span>
                    </div>

                    <div className="prf-hero__info">
                        <span className="prf-chip">{rol}</span>
                        <h2>{nombreCompleto}</h2>
                        <p>
                            <span className="material-symbols-outlined">store</span>
                            {perfil?.sede ?? "Sede Florencia"} &amp; Masa Madre
                        </p>
                    </div>
                </div>
            </section>

            {/* Datos personales */}
            <Seccion
                icono="person"
                titulo="Datos de identificación y contacto"
                descripcion="Información personal validada ante Recursos Humanos"
            >
                <div className="prf-grid">
                    <Dato label="Documento de identidad" valor={formatearCedula(perfil?.cedula)} mono />
                    <Dato
                        label="Nombres"
                        valor={perfil?.nombres ?? usuario.nombre}
                        nota="Primer y segundo nombre"
                    />
                    <Dato
                        label="Apellidos"
                        valor={perfil?.apellidos ?? "—"}
                        nota="Primer y segundo apellido"
                    />
                    <Dato
                        label="Teléfono celular principal"
                        valor={formatearTelefono(perfil?.telefono)}
                        icono="phone"
                        mono
                        nota="Habilitado para alertas operativas"
                    />
                    <Dato
                        label="Correo electrónico personal"
                        valor={perfil?.correo ?? "—"}
                        icono="mail"
                        ancho
                    />
                </div>
            </Seccion>

            {/* Credenciales (solo consulta) */}
            <Seccion
                icono="security"
                titulo="Credenciales"
                descripcion="Solo consulta de credenciales de acceso y autenticación en la plataforma"
            >
                <div className="prf-grid prf-grid--tres">
                    <Credencial icono="badge" label="Rol asignado" valor={rol} />
                    <Credencial icono="alternate_email" label="Usuario de red" valor={usuarioRed} mono />
                    <Credencial icono="password" label="Clave de acceso" valor="••••••••••••••••" clave />
                </div>
            </Seccion>
        </div>
    );
};

export default Perfil;