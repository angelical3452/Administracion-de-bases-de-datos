import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./RecuperarClave.css";
import logo from "../../assets/logo.png";
import mascota from "../../assets/mascota.png";

const LONGITUD_CODIGO = 6;
const SEGUNDOS_REENVIO = 45;

const formatoTiempo = (s) => {
    const mm = String(Math.floor(s / 60)).padStart(2, "0");
    const ss = String(s % 60).padStart(2, "0");
    return `${mm}:${ss}`;
};

const RecuperarClave = () => {
    const navigate = useNavigate();

    const [paso, setPaso] = useState(1);
    const [correo, setCorreo] = useState("");
    const [codigo, setCodigo] = useState(Array(LONGITUD_CODIGO).fill(""));
    const [clave, setClave] = useState("");
    const [confirmar, setConfirmar] = useState("");
    const [verClave, setVerClave] = useState(false);
    const [verConfirmar, setVerConfirmar] = useState(false);
    const [segundos, setSegundos] = useState(SEGUNDOS_REENVIO);
    const [exito, setExito] = useState(false);

    const otpRefs = useRef([]);

    // Cuenta regresiva para reenviar el código (solo en el paso 2)
    useEffect(() => {
        if (paso !== 2 || segundos <= 0) return;
        const id = setInterval(() => setSegundos((s) => s - 1), 1000);
        return () => clearInterval(id);
    }, [paso, segundos]);

    // Al entrar al paso 2, enfoca la primera casilla del código
    useEffect(() => {
        if (paso === 2) otpRefs.current[0]?.focus();
    }, [paso]);

    const codigoCompleto = codigo.every((d) => d !== "");
    const claveValida = clave.length >= 8;
    const coinciden = clave.length > 0 && clave === confirmar;
    const formPaso2Valido = codigoCompleto && claveValida && coinciden;

    /* ---------- Paso 1 ---------- */
    const enviarCodigo = (e) => {
        e.preventDefault();

        // TODO: POST /api/auth/solicitar-codigo  { correo }
        navigate("/recuperar/verificar", { state: { correo } });
    };

    const editarCorreo = () => {
        setPaso(1);
        setClave("");
        setConfirmar("");
    };

    /* ---------- Casillas del código ---------- */
    const handleCodigo = (i, valor) => {
        const digito = valor.replace(/\D/g, "").slice(-1);
        setCodigo((prev) => prev.map((d, idx) => (idx === i ? digito : d)));
        if (digito && i < LONGITUD_CODIGO - 1) otpRefs.current[i + 1]?.focus();
    };

    const handleTecla = (i, e) => {
        if (e.key === "Backspace" && !codigo[i] && i > 0) {
            otpRefs.current[i - 1]?.focus();
        }
    };

    const handlePegar = (e) => {
        const texto = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, LONGITUD_CODIGO);
        if (!texto) return;
        e.preventDefault();
        setCodigo(Array.from({ length: LONGITUD_CODIGO }, (_, i) => texto[i] ?? ""));
        otpRefs.current[Math.min(texto.length, LONGITUD_CODIGO - 1)]?.focus();
    };

    const reenviar = () => {
        if (segundos > 0) return;
        // TODO: POST /api/auth/solicitar-codigo  { correo }
        setSegundos(SEGUNDOS_REENVIO);
    };

    /* ---------- Paso 2 ---------- */
    const restablecer = (e) => {
        e.preventDefault();
        if (!formPaso2Valido) return;

        // TODO: POST /api/auth/restablecer  { correo, codigo: codigo.join(""), clave }
        // El backend valida el código y guarda la clave con hash (bcrypt).
        setExito(true);
    };

    const irAlLogin = () => navigate("/login");

    return (
        <main className="rec-page">
            <div className="rec-card">
                {/* Columna izquierda: identidad */}
                <aside className="rec-brand">
                    <div className="rec-brand__blob rec-brand__blob--green" />
                    <div className="rec-brand__blob rec-brand__blob--orange" />

                    <div className="rec-brand__top">
                        <div className="rec-brand__head">
                            <img className="rec-brand__logo" src={logo} alt="Logo Artesanos Pizza Laboyana" />
                            <div>
                                <span className="rec-chip">Portal del Colaborador</span>
                                <p className="rec-brand__sede">Sede Florencia • Caquetá</p>
                            </div>
                        </div>

                        <div className="rec-brand__intro">
                            <h2>¿Dificultades para ingresar?</h2>
                            <p>
                                El horno no se detiene. Estamos aquí para ayudarte a restablecer tus
                                credenciales de equipo de forma rápida y segura.
                            </p>
                        </div>
                    </div>

                    <div className="rec-brand__mascot">
                        <div className="rec-bubble">
                            <p>
                                «¡Tranquilo compañero! Ingresa tu correo electrónico y te enviamos tu
                                código al instante.»
                            </p>
                            <span className="rec-bubble__notch" />
                        </div>
                        <img className="rec-mascot" src={mascota} alt="Chef Artesano - Mascota oficial" />
                    </div>

                    <div className="rec-brand__footer">
                        <span>
                            <span className="material-symbols-outlined">verified_user</span>
                            Acceso seguro interno
                        </span>
                    </div>
                </aside>

                {/* Columna derecha: formulario por pasos */}
                <section className="rec-form-side">
                    <div>
                        {/* Progreso */}
                        <div className="rec-progress">
                            <div className="rec-progress__dots">
                                <span className={`rec-dot ${paso === 2 ? "rec-dot--done" : "rec-dot--active"}`}>
                                    {paso === 2 ? (
                                        <span className="material-symbols-outlined">check</span>
                                    ) : (
                                        "1"
                                    )}
                                </span>
                                <span className={`rec-line ${paso === 2 ? "rec-line--done" : ""}`} />
                                <span className={`rec-dot ${paso === 2 ? "rec-dot--active" : ""}`}>2</span>
                            </div>
                            <span className="rec-progress__text">Paso {paso} de 2</span>
                        </div>

                        {/* Banner de ayuda */}
                        <div className="rec-banner">
                            <span className="material-symbols-outlined">{paso === 1 ? "lock_reset" : "pin"}</span>
                            <div>
                                <h3>
                                    {paso === 1
                                        ? "Identifica tu cuenta de colaborador"
                                        : "Ingresa el código y tu nueva clave"}
                                </h3>
                                <p>
                                    {paso === 1
                                        ? "Ingresa el correo electrónico registrado con tu cuenta para verificar tu identidad en la plataforma."
                                        : "Hemos enviado un código seguro de 6 dígitos a tu buzón institucional."}
                                </p>
                            </div>
                        </div>

                        {/* PASO 1 */}
                        {paso === 1 && (
                            <form className="rec-form" onSubmit={enviarCodigo}>
                                <div className="rec-field">
                                    <label htmlFor="correo">Correo electrónico</label>
                                    <div className="rec-input-wrap">
                                        <span className="material-symbols-outlined rec-icon-left">mail</span>
                                        <input
                                            id="correo"
                                            type="email"
                                            className="rec-input rec-input--left"
                                            placeholder="tu.correo@ejemplo.com"
                                            autoComplete="email"
                                            value={correo}
                                            onChange={(e) => setCorreo(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <p className="rec-hint">
                                        <span className="material-symbols-outlined">info</span>
                                        Ingresa el correo asociado a tu cuenta para recibir tu código de recuperación.
                                    </p>
                                </div>

                                <button type="submit" className="rec-btn rec-btn--primary">
                                    <span>Enviar código de verificación</span>
                                    <span className="material-symbols-outlined">send</span>
                                </button>
                            </form>
                        )}

                        {/* PASO 2 */}
                        {paso === 2 && (
                            <form className="rec-form" onSubmit={restablecer}>
                                <div className="rec-sent">
                                    <div className="rec-sent__text">
                                        <span className="material-symbols-outlined">mark_email_read</span>
                                        <span>
                                            Código enviado a <strong>{correo}</strong>
                                        </span>
                                    </div>
                                    <button type="button" className="rec-sent__edit" onClick={editarCorreo}>
                                        Editar
                                    </button>
                                </div>

                                {/* Código OTP */}
                                <div className="rec-field">
                                    <label id="lbl-codigo">Código de verificación (6 dígitos)</label>
                                    <div className="rec-otp" role="group" aria-labelledby="lbl-codigo">
                                        {codigo.map((digito, i) => (
                                            <input
                                                key={i}
                                                ref={(el) => (otpRefs.current[i] = el)}
                                                type="text"
                                                inputMode="numeric"
                                                autoComplete={i === 0 ? "one-time-code" : "off"}
                                                maxLength={1}
                                                className="rec-otp__input"
                                                placeholder="•"
                                                aria-label={`Dígito ${i + 1}`}
                                                value={digito}
                                                onChange={(e) => handleCodigo(i, e.target.value)}
                                                onKeyDown={(e) => handleTecla(i, e)}
                                                onPaste={handlePegar}
                                            />
                                        ))}
                                    </div>

                                    <div className="rec-resend">
                                        <span>¿No recibiste el correo?</span>
                                        <button type="button" onClick={reenviar} disabled={segundos > 0}>
                                            <span className="material-symbols-outlined">sync</span>
                                            <span>
                                                {segundos > 0
                                                    ? `Reenviar código (${formatoTiempo(segundos)})`
                                                    : "Reenviar código"}
                                            </span>
                                        </button>
                                    </div>
                                </div>

                                {/* Nueva contraseña */}
                                <div className="rec-field">
                                    <label htmlFor="clave">Nueva contraseña</label>
                                    <div className="rec-input-wrap">
                                        <span className="material-symbols-outlined rec-icon-left">key</span>
                                        <input
                                            id="clave"
                                            type={verClave ? "text" : "password"}
                                            className="rec-input rec-input--left rec-input--right"
                                            placeholder="Mínimo 8 caracteres"
                                            autoComplete="new-password"
                                            value={clave}
                                            onChange={(e) => setClave(e.target.value)}
                                            required
                                        />
                                        <button
                                            type="button"
                                            className="rec-eye"
                                            aria-label="Ver u ocultar contraseña"
                                            onClick={() => setVerClave((v) => !v)}
                                        >
                                            <span className="material-symbols-outlined">
                                                {verClave ? "visibility_off" : "visibility"}
                                            </span>
                                        </button>
                                    </div>
                                    {clave.length > 0 && !claveValida && (
                                        <p className="rec-error">La contraseña debe tener mínimo 8 caracteres.</p>
                                    )}
                                </div>

                                <div className="rec-field">
                                    <label htmlFor="confirmar">Confirmar nueva contraseña</label>
                                    <div className="rec-input-wrap">
                                        <span className="material-symbols-outlined rec-icon-left">lock</span>
                                        <input
                                            id="confirmar"
                                            type={verConfirmar ? "text" : "password"}
                                            className="rec-input rec-input--left rec-input--right"
                                            placeholder="Repite tu nueva clave"
                                            autoComplete="new-password"
                                            value={confirmar}
                                            onChange={(e) => setConfirmar(e.target.value)}
                                            required
                                        />
                                        <button
                                            type="button"
                                            className="rec-eye"
                                            aria-label="Ver u ocultar confirmación"
                                            onClick={() => setVerConfirmar((v) => !v)}
                                        >
                                            <span className="material-symbols-outlined">
                                                {verConfirmar ? "visibility_off" : "visibility"}
                                            </span>
                                        </button>
                                    </div>
                                    {confirmar.length > 0 && !coinciden && (
                                        <p className="rec-error">Las contraseñas no coinciden.</p>
                                    )}
                                </div>

                                <button type="submit" className="rec-btn rec-btn--secondary" disabled={!formPaso2Valido}>
                                    <span className="material-symbols-outlined">check_circle</span>
                                    <span>Restablecer contraseña y acceder</span>
                                </button>
                            </form>
                        )}
                    </div>

                    <div className="rec-nav">
                        <Link to="/login" className="rec-back">
                            <span className="material-symbols-outlined">arrow_back</span>
                            <span>
                                ¿Recordaste tu clave? <strong>Volver a iniciar sesión</strong>
                            </span>
                        </Link>
                    </div>
                </section>
            </div>

            {/* Modal de éxito */}
            {exito && (
                <div className="rec-modal" role="dialog" aria-modal="true" aria-labelledby="rec-modal-title">
                    <div className="rec-modal__box">
                        <div className="rec-modal__icon">
                            <span className="material-symbols-outlined">task_alt</span>
                        </div>
                        <h3 id="rec-modal-title">¡Contraseña actualizada!</h3>
                        <p>
                            Tus credenciales de colaborador han sido renovadas con éxito. Ya puedes
                            ingresar al panel de turno.
                        </p>
                        <button type="button" className="rec-btn rec-btn--primary" onClick={irAlLogin}>
                            Ir a iniciar sesión
                        </button>
                    </div>
                </div>
            )}
        </main>
    );
};

export default RecuperarClave;