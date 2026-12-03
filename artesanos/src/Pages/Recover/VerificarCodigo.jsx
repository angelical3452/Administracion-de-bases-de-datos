import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import "./VerificarCodigo.css";
import logo from "../../assets/logo.png";
import mascota from "../../assets/mascota.png";

const LONGITUD_CODIGO = 6;
const SEGUNDOS_REENVIO = 45;

const formatoTiempo = (s) => {
    const mm = String(Math.floor(s / 60)).padStart(2, "0");
    const ss = String(s % 60).padStart(2, "0");
    return `${mm}:${ss}`;
};

const VerificarCodigo = () => {
    const navigate = useNavigate();
    const location = useLocation();

    // El correo llega desde el paso 1 (RecuperarClave)
    const correo = location.state?.correo;

    const [codigo, setCodigo] = useState(Array(LONGITUD_CODIGO).fill(""));
    const [clave, setClave] = useState("");
    const [confirmar, setConfirmar] = useState("");
    const [verClave, setVerClave] = useState(false);
    const [verConfirmar, setVerConfirmar] = useState(false);
    const [segundos, setSegundos] = useState(SEGUNDOS_REENVIO);

    const otpRefs = useRef([]);

    // Cuenta regresiva para reenviar el código
    useEffect(() => {
        if (segundos <= 0) return;
        const id = setInterval(() => setSegundos((s) => s - 1), 1000);
        return () => clearInterval(id);
    }, [segundos]);

    // Enfoca la primera casilla al entrar
    useEffect(() => {
        otpRefs.current[0]?.focus();
    }, []);

    // Si entran directo a esta URL sin pasar por el paso 1, los devolvemos
    if (!correo) {
        return <Navigate to="/recuperar" replace />;
    }

    const reglas = {
        longitud: clave.length >= 8,
        mayuscula: /[A-Z]/.test(clave),
        numero: /\d/.test(clave),
    };
    const claveValida = reglas.longitud && reglas.mayuscula && reglas.numero;
    const coinciden = clave.length > 0 && clave === confirmar;
    const codigoCompleto = codigo.every((d) => d !== "");
    const formValido = codigoCompleto && claveValida && coinciden;

    /* ---------- Código ---------- */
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
        setCodigo(Array(LONGITUD_CODIGO).fill(""));
        setSegundos(SEGUNDOS_REENVIO);
        otpRefs.current[0]?.focus();
    };

    /* ---------- Envío ---------- */
    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formValido) return;

        // TODO: POST /api/auth/restablecer  { correo, codigo: codigo.join(""), clave }
        // El backend valida el código y guarda la clave con hash (bcrypt).
        navigate("/login");
    };

    return (
        <main className="ver-page">
            <div className="ver-card">
                {/* Columna izquierda: identidad */}
                <aside className="ver-brand">
                    <div className="ver-brand__blob ver-brand__blob--orange" />
                    <div className="ver-brand__blob ver-brand__blob--green" />

                    <div className="ver-brand__top">
                        <div className="ver-brand__head">
                            <div className="ver-brand__logo">
                                <img src={logo} alt="Artesanos Pizza Laboyana" />
                            </div>
                            <div className="ver-brand__titles">
                                <span className="ver-brand__eyebrow">Portal del Colaborador</span>
                                <span className="ver-brand__sede">
                                    <span className="ver-pulse" />
                                    Sede Florencia • Caquetá
                                </span>
                            </div>
                        </div>

                        <div className="ver-brand__intro">
                            <h1>¿Revisaste tu bandeja?</h1>
                            <p>
                                Hemos enviado un código de verificación de 6 dígitos al correo
                                registrado del colaborador.
                            </p>
                        </div>
                    </div>

                    <div className="ver-brand__mascot">
                        <div className="ver-bubble">
                            <span className="material-symbols-outlined ver-bubble__icon">mark_email_unread</span>
                            <p>
                                ¡Casi listo! Revisa tu bandeja de entrada o spam. Ingresa el código y
                                crea tu nueva contraseña para volver a tu turno.
                            </p>
                            <span className="ver-bubble__notch" />
                        </div>
                        <img className="ver-mascot" src={mascota} alt="Mascota Chef Artesanos Pizza" />
                    </div>

                    <div className="ver-brand__footer">
                        <span className="ver-secure">
                            <span className="material-symbols-outlined">verified_user</span>
                            Acceso seguro interno
                        </span>
                        <span className="ver-step-pill">Paso 2 / 2</span>
                    </div>
                </aside>

                {/* Columna derecha: formulario */}
                <section className="ver-form-side">
                    <div>
                        {/* Progreso */}
                        <div className="ver-progress">
                            <div className="ver-progress__dots">
                                <span className="ver-dot ver-dot--done">
                                    <span className="material-symbols-outlined">check</span>
                                </span>
                                <span className="ver-line" />
                                <span className="ver-dot ver-dot--active">2</span>
                            </div>
                            <span className="ver-progress__text">Paso 2 de 2</span>
                        </div>

                        {/* Banner */}
                        <div className="ver-banner">
                            <div className="ver-banner__icon">
                                <span className="material-symbols-outlined">password</span>
                            </div>
                            <div>
                                <h2>Verificación de código y nueva clave</h2>
                                <p>
                                    Ingresa los 6 dígitos enviados a <strong>{correo}</strong> y define una
                                    contraseña segura para tu acceso.
                                </p>
                            </div>
                        </div>

                        <form className="ver-form" onSubmit={handleSubmit}>
                            {/* Código */}
                            <div className="ver-field">
                                <label id="ver-lbl-codigo">Código de 6 dígitos enviado por correo</label>
                                <div className="ver-otp" role="group" aria-labelledby="ver-lbl-codigo">
                                    {codigo.map((digito, i) => (
                                        <input
                                            key={i}
                                            ref={(el) => (otpRefs.current[i] = el)}
                                            type="text"
                                            inputMode="numeric"
                                            pattern="[0-9]*"
                                            autoComplete={i === 0 ? "one-time-code" : "off"}
                                            maxLength={1}
                                            className="ver-otp__input"
                                            placeholder="•"
                                            aria-label={`Dígito ${i + 1}`}
                                            value={digito}
                                            onChange={(e) => handleCodigo(i, e.target.value)}
                                            onKeyDown={(e) => handleTecla(i, e)}
                                            onPaste={handlePegar}
                                        />
                                    ))}
                                </div>

                                <div className="ver-resend">
                                    <span>
                                        ¿No recibiste el código?{" "}
                                        <button type="button" onClick={reenviar} disabled={segundos > 0}>
                                            Reenviar código
                                        </button>
                                    </span>
                                    {segundos > 0 && (
                                        <span className="ver-timer">
                                            <span className="material-symbols-outlined">timer</span>
                                            {formatoTiempo(segundos)}
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Nueva contraseña */}
                            <div className="ver-field">
                                <label htmlFor="ver-clave">Nueva contraseña</label>
                                <div className="ver-input-wrap">
                                    <span className="material-symbols-outlined ver-icon-left">lock</span>
                                    <input
                                        id="ver-clave"
                                        type={verClave ? "text" : "password"}
                                        className="ver-input"
                                        placeholder="••••••••••••"
                                        autoComplete="new-password"
                                        value={clave}
                                        onChange={(e) => setClave(e.target.value)}
                                        required
                                    />
                                    <button
                                        type="button"
                                        className="ver-eye"
                                        aria-label="Ver u ocultar contraseña"
                                        onClick={() => setVerClave((v) => !v)}
                                    >
                                        <span className="material-symbols-outlined">
                                            {verClave ? "visibility_off" : "visibility"}
                                        </span>
                                    </button>
                                </div>
                                <p className={`ver-rule ${claveValida ? "is-ok" : ""}`}>
                                    <span className="material-symbols-outlined">
                                        {claveValida ? "check_circle" : "radio_button_unchecked"}
                                    </span>
                                    Mínimo 8 caracteres, incluye una mayúscula y un número
                                </p>
                            </div>

                            <div className="ver-field">
                                <label htmlFor="ver-confirmar">Confirmar nueva contraseña</label>
                                <div className="ver-input-wrap">
                                    <span className="material-symbols-outlined ver-icon-left">lock_reset</span>
                                    <input
                                        id="ver-confirmar"
                                        type={verConfirmar ? "text" : "password"}
                                        className="ver-input"
                                        placeholder="••••••••••••"
                                        autoComplete="new-password"
                                        value={confirmar}
                                        onChange={(e) => setConfirmar(e.target.value)}
                                        required
                                    />
                                    <button
                                        type="button"
                                        className="ver-eye"
                                        aria-label="Ver u ocultar confirmación"
                                        onClick={() => setVerConfirmar((v) => !v)}
                                    >
                                        <span className="material-symbols-outlined">
                                            {verConfirmar ? "visibility_off" : "visibility"}
                                        </span>
                                    </button>
                                </div>
                                {confirmar.length > 0 && !coinciden && (
                                    <p className="ver-error">Las contraseñas no coinciden.</p>
                                )}
                            </div>

                            <button type="submit" className="ver-btn" disabled={!formValido}>
                                <span>Restablecer contraseña e iniciar sesión</span>
                                <span className="material-symbols-outlined">arrow_forward</span>
                            </button>
                        </form>
                    </div>

                    <div className="ver-nav">
                        <Link to="/login" className="ver-back">
                            <span className="material-symbols-outlined">arrow_back</span>
                            Volver a iniciar sesión
                        </Link>
                    </div>
                </section>
            </div>
        </main>
    );
};

export default VerificarCodigo;