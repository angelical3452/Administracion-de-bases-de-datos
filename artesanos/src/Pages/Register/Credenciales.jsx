import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import "./Credenciales.css";
import logo from "../../assets/logo.png";
import mascota from "../../assets/mascota.png";

const CARGOS = {
    cajero: "Cajero",
    mesero: "Mesero",
    cocinero: "Cocinero",
};

const Credenciales = () => {
    const navigate = useNavigate();
    const location = useLocation();

    // Datos del paso 1 (llegan por navigate(..., { state }))
    const datos = location.state?.datos;

    const [usuario, setUsuario] = useState("");
    const [clave, setClave] = useState("");
    const [confirmar, setConfirmar] = useState("");
    const [verClave, setVerClave] = useState(false);
    const [verConfirmar, setVerConfirmar] = useState(false);
    const [acepto, setAcepto] = useState(false);

    // Si entran directo a esta URL sin pasar por el paso 1, los devolvemos
    if (!datos) {
        return <Navigate to="/registro" replace />;
    }

    const reglas = [
        { id: "length", texto: "Mínimo 8 caracteres", ok: clave.length >= 8 },
        { id: "number", texto: "Al menos un número (0-9)", ok: /\d/.test(clave) },
        { id: "special", texto: "Al menos un símbolo (@, #, $, etc.)", ok: /[^A-Za-z0-9]/.test(clave) },
        { id: "match", texto: "Contraseñas coinciden", ok: clave.length > 0 && clave === confirmar },
    ];

    const formValido = usuario.trim() !== "" && reglas.every((r) => r.ok) && acepto;

    const nombreCompleto = `${datos.primerNombre} ${datos.primerApellido}`;
    const cargo = CARGOS[datos.cargo] || datos.cargo;

    const volverAlPaso1 = (e) => {
        e.preventDefault();
        navigate("/registro", { state: { datos } });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formValido) return;

        // TODO: reemplazar por la llamada a la API (src/api/colaboradores.api.js)
        // Nunca registres la contraseña en consola ni la guardes en el navegador.
        console.log("Registro completo:", { ...datos, usuario: usuario.trim() });

        navigate("/login");
    };

    return (
        <main className="cred-page">
            <div className="cred-card">
                {/* Columna izquierda: identidad (solo escritorio ve mascota) */}
                <aside className="cred-brand">
                    <div className="cred-brand__blob cred-brand__blob--green" />
                    <div className="cred-brand__blob cred-brand__blob--orange" />

                    <div className="cred-brand__head">
                        <div className="cred-brand__logo">
                            <img src={logo} alt="Logo Artesanos Pizza Laboyana" />
                        </div>
                        <div className="cred-brand__titles">
                            <span className="cred-chip">
                                <span className="material-symbols-outlined">local_pizza</span>
                                Portal del Colaborador
                            </span>
                            <h2>Artesanos Pizza</h2>
                        </div>
                    </div>

                    <div className="cred-brand__mascot">
                        <div className="cred-bubble">
                            <div className="cred-bubble__title">
                                <span className="material-symbols-outlined">verified_user</span>
                                <span>¡Casi listo!</span>
                            </div>
                            <p>
                                "¡Último paso! Define tu usuario y contraseña segura para ingresar a
                                tu terminal de comandas o caja."
                            </p>
                            <span className="cred-bubble__notch" />
                        </div>

                        <div className="cred-mascot">
                            <span className="cred-mascot__shadow" />
                            <img src={mascota} alt="Mascota Chef Artesanos" />
                        </div>
                    </div>

                    <div className="cred-brand__footer">
                        <span className="cred-badge">
                            <span className="material-symbols-outlined">badge</span>
                            Registro de Personal Interno • Paso 2 de 2
                        </span>
                    </div>
                </aside>

                {/* Columna derecha: formulario */}
                <section className="cred-form-side">
                    <div>
                        {/* Indicador de pasos */}
                        <div className="cred-steps">
                            <div className="cred-steps__grid">
                                <div className="cred-step cred-step--done">
                                    <span className="cred-step__num">
                                        <span className="material-symbols-outlined">check</span>
                                    </span>
                                    <div className="cred-step__text">
                                        <span className="cred-step__label">Paso 1</span>
                                        <span className="cred-step__title">Datos personales</span>
                                    </div>
                                </div>
                                <div className="cred-step cred-step--active">
                                    <span className="cred-step__num">2</span>
                                    <div className="cred-step__text">
                                        <span className="cred-step__label">Paso 2</span>
                                        <span className="cred-step__title">Credenciales</span>
                                    </div>
                                </div>
                            </div>
                            <div className="cred-progress">
                                <div className="cred-progress__bar" />
                            </div>
                        </div>

                        <header className="cred-header">
                            <h1>Crea tus credenciales de acceso</h1>
                            <p>
                                Define el identificador y clave con los que ingresarás al sistema
                                operativo del restaurante.
                            </p>
                        </header>

                        {/* Resumen del paso 1 */}
                        <div className="cred-summary">
                            <div className="cred-summary__who">
                                <span className="cred-summary__avatar">
                                    <span className="material-symbols-outlined">account_circle</span>
                                </span>
                                <div className="cred-summary__text">
                                    <span className="cred-summary__label">Asignado a:</span>
                                    <span className="cred-summary__name">
                                        {nombreCompleto} <em>• {cargo}</em>
                                    </span>
                                </div>
                            </div>
                            <span className="cred-verified">
                                <span className="material-symbols-outlined">lock_open</span>
                                Verificado
                            </span>
                        </div>

                        <form className="cred-form" onSubmit={handleSubmit}>
                            {/* Usuario */}
                            <div className="cred-field">
                                <label htmlFor="usuario">
                                    Nombre de usuario <span className="cred-req">*</span>
                                </label>
                                <div className="cred-input-wrap">
                                    <span className="cred-at">@</span>
                                    <input
                                        id="usuario"
                                        type="text"
                                        className="cred-input cred-input--at"
                                        placeholder="ej. cgomez.artesano"
                                        autoComplete="username"
                                        value={usuario}
                                        onChange={(e) => setUsuario(e.target.value)}
                                        required
                                    />
                                </div>
                                <p className="cred-hint">
                                    <span className="material-symbols-outlined">info</span>
                                    Identificador para acceder a terminales táctiles, comandas y turnos.
                                </p>
                            </div>

                            {/* Contraseñas */}
                            <div className="cred-grid">
                                <div className="cred-field">
                                    <label htmlFor="clave">
                                        Contraseña <span className="cred-req">*</span>
                                    </label>
                                    <div className="cred-input-wrap">
                                        <span className="material-symbols-outlined cred-icon-left">key</span>
                                        <input
                                            id="clave"
                                            type={verClave ? "text" : "password"}
                                            className="cred-input cred-input--left cred-input--right"
                                            placeholder="••••••••"
                                            autoComplete="new-password"
                                            value={clave}
                                            onChange={(e) => setClave(e.target.value)}
                                            required
                                        />
                                        <button
                                            type="button"
                                            className="cred-eye"
                                            aria-label="Ver u ocultar contraseña"
                                            onClick={() => setVerClave((v) => !v)}
                                        >
                                            <span className="material-symbols-outlined">
                                                {verClave ? "visibility_off" : "visibility"}
                                            </span>
                                        </button>
                                    </div>
                                </div>

                                <div className="cred-field">
                                    <label htmlFor="confirmar">
                                        Confirmar contraseña <span className="cred-req">*</span>
                                    </label>
                                    <div className="cred-input-wrap">
                                        <span className="material-symbols-outlined cred-icon-left">lock_clock</span>
                                        <input
                                            id="confirmar"
                                            type={verConfirmar ? "text" : "password"}
                                            className="cred-input cred-input--left cred-input--right"
                                            placeholder="••••••••"
                                            autoComplete="new-password"
                                            value={confirmar}
                                            onChange={(e) => setConfirmar(e.target.value)}
                                            required
                                        />
                                        <button
                                            type="button"
                                            className="cred-eye"
                                            aria-label="Ver u ocultar confirmación de contraseña"
                                            onClick={() => setVerConfirmar((v) => !v)}
                                        >
                                            <span className="material-symbols-outlined">
                                                {verConfirmar ? "visibility_off" : "visibility"}
                                            </span>
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Requisitos */}
                            <div className="cred-rules">
                                <span className="cred-rules__title">Requisitos de seguridad:</span>
                                <ul>
                                    {reglas.map((r) => (
                                        <li key={r.id} className={r.ok ? "is-ok" : ""}>
                                            <span className="material-symbols-outlined">
                                                {r.ok ? "check_circle" : "radio_button_unchecked"}
                                            </span>
                                            <span>{r.texto}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* Términos */}
                            <label className="cred-terms">
                                <input
                                    type="checkbox"
                                    checked={acepto}
                                    onChange={(e) => setAcepto(e.target.checked)}
                                />
                                <span>
                                    Acepto las políticas internas de uso de sistemas, confidencialidad
                                    de recetas y responsabilidad de terminales de{" "}
                                    <strong>Artesanos Pizza Laboyana</strong>.
                                </span>
                            </label>

                            <button type="submit" className="cred-btn" disabled={!formValido}>
                                <span>Finalizar registro y crear cuenta</span>
                                <span className="material-symbols-outlined">arrow_forward</span>
                            </button>
                        </form>
                    </div>

                    {/* Navegación inferior */}
                    <div className="cred-nav">
                        <a href="/registro" className="cred-back" onClick={volverAlPaso1}>
                            <span className="material-symbols-outlined">arrow_back</span>
                            <span>Volver al paso 1 (datos personales)</span>
                        </a>
                        <p>
                            ¿Ya tienes cuenta? <Link to="/login">Iniciar sesión</Link>
                        </p>
                    </div>
                </section>
            </div>
        </main>
    );
};

export default Credenciales;