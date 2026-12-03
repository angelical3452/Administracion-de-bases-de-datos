import { useState } from "react";
import "./Register.css";
import logo from "../../assets/logo.png";
import mascota from "../../assets/mascota.png";
import { Link, useLocation, useNavigate } from "react-router-dom";

const CARGOS = [
    { value: "cajero", label: "Cajero" },
    { value: "mesero", label: "Mesero" },
    { value: "cocinero", label: "Cocinero" },
];

const Registro = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const guardados = location.state?.datos;

    const [form, setForm] = useState({
        cedula: guardados?.cedula ?? "",
        primerNombre: guardados?.primerNombre ?? "",
        segundoNombre: guardados?.segundoNombre ?? "",
        primerApellido: guardados?.primerApellido ?? "",
        segundoApellido: guardados?.segundoApellido ?? "",
        cargo: guardados?.cargo ?? "",
        telefono: guardados?.telefono ?? "",
        correo: guardados?.correo ?? "",
    });


    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleTelefono = (index, value) => {
        setTelefonos((prev) => prev.map((t, i) => (i === index ? value : t)));
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        navigate("/registro/credenciales", {
            state: {
                datos: {
                    ...form
                },
            },
        });
    };

    return (
        <main className="reg-page">
            <div className="reg-card">
                {/* Columna izquierda: identidad y bienvenida */}
                <aside className="reg-brand">
                    <div className="reg-brand__blob reg-brand__blob--orange" />
                    <div className="reg-brand__blob reg-brand__blob--green" />

                    <div className="reg-brand__content">
                        <div className="reg-brand__head">
                            <div className="reg-brand__logo">
                                <img src={logo} alt="Logo Artesanos Pizza Laboyana" />
                            </div>
                            <div className="reg-brand__titles">
                                <span className="reg-brand__eyebrow">Portal del Colaborador</span>
                                <span className="reg-brand__name">Artesanos Pizza</span>
                            </div>
                        </div>

                        <div className="reg-brand__welcome">
                            <h2>¿Nuevo en el equipo?</h2>
                            <p>
                                Inicia tu registro completando tu información básica y cargo
                                asignado para preparar tu perfil institucional.
                            </p>
                        </div>

                        {/* Solo en pantallas grandes */}
                        <div className="reg-brand__mascot">
                            <div className="reg-bubble">
                                <div className="reg-bubble__title">
                                    <span className="material-symbols-outlined">local_pizza</span>
                                    <span>Mensaje de bienvenida</span>
                                </div>
                                <p>
                                    "¡Bienvenido a la familia de Artesanos! Comenzaremos con tus
                                    datos personales y de contacto en este primer paso."
                                </p>
                                <span className="reg-bubble__notch" />
                            </div>

                            <div className="reg-mascot">
                                <img src={mascota} alt="Mascota Chef Artesanos Pizza" />
                                <div className="reg-mascot__info">
                                    <span className="reg-mascot__name">Chef Laboyano</span>
                                    <span className="reg-mascot__status">
                                        <span className="reg-dot" /> En línea para asistirte
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="reg-brand__footer">
                        <span className="reg-pill">
                            <span className="material-symbols-outlined">verified_user</span>
                            Registro de Personal Interno
                        </span>
                    </div>
                </aside>

                {/* Columna derecha: formulario */}
                <section className="reg-form-side">
                    <div>
                        <header className="reg-header">
                            <div className="reg-steps">
                                <div className="reg-steps__label">
                                    <span className="reg-steps__num">1</span>
                                    <span>Paso 1 de 2: Datos personales</span>
                                </div>
                                <div className="reg-steps__bars" aria-hidden="true">
                                    <span className="reg-steps__bar reg-steps__bar--on" />
                                    <span className="reg-steps__bar" />
                                </div>
                            </div>
                            <h1>Información personal y laboral</h1>
                            <p>
                                Ingresa tus datos básicos y de contacto para asignarte a tu
                                puesto de trabajo.
                            </p>
                        </header>

                        <form className="reg-form" onSubmit={handleSubmit}>
                            {/* Sección 1 */}
                            <fieldset className="reg-section">
                                <legend>
                                    <span className="material-symbols-outlined">badge</span>
                                    1. Información personal y de identificación
                                </legend>

                                <div className="reg-field">
                                    <label htmlFor="cedula">
                                        Cédula <span className="reg-req">*</span>
                                    </label>
                                    <div className="reg-input-wrap">
                                        <input
                                            id="cedula"
                                            name="cedula"
                                            type="text"
                                            inputMode="numeric"
                                            className="reg-input reg-input--icon-right"
                                            placeholder="Ej. 1083928123"
                                            value={form.cedula}
                                            onChange={handleChange}
                                            required
                                        />
                                        <span className="material-symbols-outlined reg-icon-right">pin</span>
                                    </div>
                                </div>

                                <div className="reg-grid">
                                    <div className="reg-field">
                                        <label htmlFor="primerNombre">
                                            Primer nombre <span className="reg-req">*</span>
                                        </label>
                                        <input
                                            id="primerNombre"
                                            name="primerNombre"
                                            type="text"
                                            className="reg-input"
                                            placeholder="Ej. Carlos"
                                            value={form.primerNombre}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                    <div className="reg-field">
                                        <div className="reg-label-row">
                                            <label htmlFor="segundoNombre">Segundo nombre</label>
                                            <span className="reg-optional">Opcional</span>
                                        </div>
                                        <input
                                            id="segundoNombre"
                                            name="segundoNombre"
                                            type="text"
                                            className="reg-input"
                                            placeholder="Ej. Alberto"
                                            value={form.segundoNombre}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </div>

                                <div className="reg-grid">
                                    <div className="reg-field">
                                        <label htmlFor="primerApellido">
                                            Primer apellido <span className="reg-req">*</span>
                                        </label>
                                        <input
                                            id="primerApellido"
                                            name="primerApellido"
                                            type="text"
                                            className="reg-input"
                                            placeholder="Ej. Gómez"
                                            value={form.primerApellido}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                    <div className="reg-field">
                                        <div className="reg-label-row">
                                            <label htmlFor="segundoApellido">Segundo apellido</label>
                                            <span className="reg-optional">Opcional</span>
                                        </div>
                                        <input
                                            id="segundoApellido"
                                            name="segundoApellido"
                                            type="text"
                                            className="reg-input"
                                            placeholder="Ej. Muñoz"
                                            value={form.segundoApellido}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </div>
                            </fieldset>

                            {/* Sección 2 */}
                            <fieldset className="reg-section">
                                <legend>
                                    <span className="material-symbols-outlined">work</span>
                                    2. Datos de cargo y contacto
                                </legend>

                                <div className="reg-field">
                                    <label htmlFor="cargo">
                                        Cargo / rol en la pizzería <span className="reg-req">*</span>
                                    </label>
                                    <div className="reg-input-wrap">
                                        <select
                                            id="cargo"
                                            name="cargo"
                                            className="reg-input reg-select"
                                            value={form.cargo}
                                            onChange={handleChange}
                                            required
                                        >
                                            <option value="" disabled>
                                                Selecciona tu cargo...
                                            </option>
                                            {CARGOS.map((c) => (
                                                <option key={c.value} value={c.value}>
                                                    {c.label}
                                                </option>
                                            ))}
                                        </select>
                                        <span className="material-symbols-outlined reg-icon-right reg-icon-right--select">
                                            expand_more
                                        </span>
                                    </div>
                                </div>

                                <div className="reg-field">
                                    <label htmlFor="telefono">
                                        Teléfono de contacto <span className="reg-req">*</span>
                                    </label>
                                    <div className="reg-input-wrap">
                                        <span className="reg-prefix">+57</span>
                                        <input
                                            id="telefono"
                                            name="telefono"
                                            type="tel"
                                            inputMode="tel"
                                            className="reg-input reg-input--prefix"
                                            placeholder="310 123 4567"
                                            value={form.telefono}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="reg-field">
                                    <label htmlFor="correo">
                                        Correo electrónico <span className="reg-req">*</span>
                                    </label>
                                    <div className="reg-input-wrap">
                                        <input
                                            id="correo"
                                            name="correo"
                                            type="email"
                                            className="reg-input reg-input--icon-right"
                                            placeholder="tu.correo@ejemplo.com"
                                            value={form.correo}
                                            onChange={handleChange}
                                            required
                                        />
                                        <span className="material-symbols-outlined reg-icon-right">mail</span>
                                    </div>
                                </div>
                            </fieldset>

                            {/* Acciones */}
                            <div className="reg-actions">
                                <button type="submit" className="reg-btn">
                                    <span>Continuar a credenciales</span>
                                    <span className="material-symbols-outlined reg-btn__arrow">arrow_forward</span>
                                </button>

                                <p className="reg-login">
                                    ¿Ya tienes una cuenta de colaborador?{" "}
                                    <Link to="/login">Iniciar sesión</Link>
                                </p>
                            </div>
                        </form>
                    </div>

                    <p className="reg-copy">© Artesanos Pizza Laboyana • Sistema Interno de Gestión</p>
                </section>
            </div>
        </main>
    );
};

export default Registro;