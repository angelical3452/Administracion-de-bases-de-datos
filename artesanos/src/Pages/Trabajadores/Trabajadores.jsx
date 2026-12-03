import { useEffect, useState } from "react";
import "material-symbols/outlined.css";
import "./Trabajadores.css";

// Plantilla visual: datos de ejemplo, sin lógica de negocio ni backend.

const SEDES = ["Sede Florencia", "Sede Pitalito"];

const ROLES = [
    { valor: "Cocinero", etiqueta: "Cocineros / Maestros pizzeros", opcion: "Cocinero / Pizzero maestro", icono: "outdoor_grill" },
    { valor: "Mesero", etiqueta: "Meseros de salón", opcion: "Mesero de salón & atención", icono: "room_service" },
    { valor: "Cajero", etiqueta: "Cajeros / Terminal POS", opcion: "Cajero / Operador POS", icono: "point_of_sale" },
    { valor: "Administrador", etiqueta: "Administradores", opcion: "Administrador de sede", icono: "manage_accounts" },
];

const ESTADOS = [
    { valor: "Activo", clave: "activo", detalle: "Laborando normalmente" },
    { valor: "Renunció", clave: "renuncio", detalle: "Retiro voluntario" },
    { valor: "Inactivo", clave: "inactivo", detalle: "Permiso / suspensión" },
    { valor: "Despedido", clave: "despedido", detalle: "Terminación laboral" },
];

const TRABAJADORES = [
    {
        id: 1,
        nombres: "Carlos",
        apellidos: "Gómez Hernández",
        cedula: "1.083.921.844",
        cedulaRaw: "1083921844",
        username: "cgomez",
        rol: "Cocinero",
        rolDetalle: "Cocinero / Pizzero maestro",
        email: "carlos.gomez@artesanospizza.co",
        estado: "Activo",
        cuenta: true,
        telefonos: [
            { numero: "312 458 8912", activo: true, nota: "Celular principal / WhatsApp" },
            { numero: "310 220 1199", activo: false, nota: "Número anterior (inactivo)" },
        ],
        historial: [
            { sede: "Sede Florencia", inicio: "2024-01-01", fin: null, activa: true },
            { sede: "Sede Pitalito", inicio: "2023-01-01", fin: "2023-12-31", activa: false },
        ],
    },
    {
        id: 2,
        nombres: "Valentina",
        apellidos: "Rojas Pérez",
        cedula: "1.084.223.190",
        cedulaRaw: "1084223190",
        username: "vrojas",
        rol: "Mesero",
        rolDetalle: "Mesera de salón",
        email: "valentina.rojas@artesanospizza.co",
        estado: "Activo",
        cuenta: true,
        telefonos: [{ numero: "315 889 2145", activo: true, nota: "Celular activo de contacto" }],
        historial: [{ sede: "Sede Florencia", inicio: "2024-03-15", fin: null, activa: true }],
    },
    {
        id: 3,
        nombres: "Mateo",
        apellidos: "Ortiz Castro",
        cedula: "1.083.554.120",
        cedulaRaw: "1083554120",
        username: "mortiz",
        rol: "Cajero",
        rolDetalle: "Cajero / Terminal central",
        email: "mateo.ortiz@artesanospizza.co",
        estado: "Activo",
        cuenta: true,
        telefonos: [
            { numero: "311 723 6099", activo: true, nota: "Celular activo" },
            { numero: "320 991 4455", activo: false, nota: "Línea anterior (histórico)" },
        ],
        historial: [{ sede: "Sede Florencia", inicio: "2023-02-10", fin: null, activa: true }],
    },
    {
        id: 4,
        nombres: "Camilo",
        apellidos: "Herrera Montenegro",
        cedula: "1.081.774.392",
        cedulaRaw: "1081774392",
        username: "cherrera",
        rol: "Mesero",
        rolDetalle: "Mesero (desvinculado)",
        email: "camilo.herrera@correo.com",
        estado: "Despedido",
        cuenta: false,
        telefonos: [{ numero: "318 902 4433", activo: false, nota: "Celular registrado (inactivo)" }],
        historial: [{ sede: "Sede Florencia", inicio: "2023-06-01", fin: "2024-01-15", activa: false }],
    },
];

/* ---------- Utilidades ---------- */
const nombreCompleto = (t) => `${t.nombres} ${t.apellidos}`;
const iniciales = (t) => (t.nombres[0] + t.apellidos[0]).toUpperCase();
const infoRol = (rol) => ROLES.find((r) => r.valor === rol) || ROLES[0];
const claveEstado = (estado) => ESTADOS.find((e) => e.valor === estado)?.clave || "activo";
const fecha = (iso) => (iso ? iso.split("-").reverse().join("/") : "Indefinido");
const sedeActual = (t) => t.historial.find((h) => h.activa) || null;

const Icono = ({ nombre, className = "" }) => (
    <span className={`material-symbols-outlined ${className}`} aria-hidden="true">
        {nombre}
    </span>
);

const BadgeEstado = ({ estado }) => (
    <span className={`tra-estado tra-estado--${claveEstado(estado)}`}>
        <span className="tra-estado__punto" />
        {estado}
    </span>
);

/* ---------- Modal base ---------- */
const Modal = ({ onCerrar, ancho, children }) => {
    useEffect(() => {
        const alTeclear = (e) => e.key === "Escape" && onCerrar();
        window.addEventListener("keydown", alTeclear);
        return () => window.removeEventListener("keydown", alTeclear);
    }, [onCerrar]);

    return (
        <div className="tra-overlay" onMouseDown={(e) => e.target === e.currentTarget && onCerrar()}>
            <div className={`tra-modal tra-modal--${ancho}`} role="dialog" aria-modal="true">
                {children}
            </div>
        </div>
    );
};

const Dato = ({ rotulo, children }) => (
    <div className="tra-dato">
        <span className="tra-dato__rotulo">{rotulo}</span>
        <div className="tra-dato__valor">{children}</div>
    </div>
);

/* ---------- Modal: ficha de consulta ---------- */
const ModalConsulta = ({ t, onCerrar, onGestionar }) => {
    const rol = infoRol(t.rol);
    const vigente = sedeActual(t);

    return (
        <Modal onCerrar={onCerrar} ancho="md">
            <div className="tra-modal__cabecera tra-modal__cabecera--consulta">
                <div className="tra-modal__persona">
                    <div className="tra-avatar-grande">{iniciales(t)}</div>
                    <div className="tra-modal__textos">
                        <div className="tra-fila tra-fila--envolver">
                            <span className="tra-chip tra-chip--primario">Ficha de consulta</span>
                            <BadgeEstado estado={t.estado} />
                        </div>
                        <h2>{nombreCompleto(t)}</h2>
                        <div className="tra-modal__sub">
                            <span>C.C. {t.cedula}</span>
                            <span>•</span>
                            <strong>@{t.username}</strong>
                        </div>
                    </div>
                </div>
                <button type="button" className="tra-btn-icono" onClick={onCerrar} aria-label="Cerrar ficha">
                    <Icono nombre="close" />
                </button>
            </div>

            <div className="tra-modal__cuerpo">
                <section>
                    <h3 className="tra-seccion"><Icono nombre="person" />1. Información del trabajador</h3>
                    <div className="tra-datos">
                        <Dato rotulo="Nombres y apellidos">{nombreCompleto(t)}</Dato>
                        <Dato rotulo="Cédula de ciudadanía">{t.cedula}</Dato>
                        <Dato rotulo="Cargo / especialidad">
                            <Icono nombre={rol.icono} className="tra-texto-primario" />
                            {t.rolDetalle}
                        </Dato>
                        <Dato rotulo="Estado laboral"><BadgeEstado estado={t.estado} /></Dato>
                    </div>
                </section>

                <section>
                    <h3 className="tra-seccion"><Icono nombre="account_box" />2. Información de usuario y sistema POS</h3>
                    <div className="tra-datos">
                        <Dato rotulo="Usuario en sistema">
                            <Icono nombre="alternate_email" className="tra-texto-primario" />
                            <span className="tra-texto-primario">{t.username}</span>
                        </Dato>
                        <Dato rotulo="Correo registrado">{t.email}</Dato>
                        <Dato rotulo="Acceso a software">
                            <span className={`tra-acceso ${t.cuenta ? "tra-acceso--ok" : "tra-acceso--no"}`}>
                                <Icono nombre={t.cuenta ? "check_circle" : "block"} />
                                {t.cuenta ? "Habilitada (POS / Comandas)" : "Inhabilitada (bloqueado)"}
                            </span>
                        </Dato>
                        <Dato rotulo="Sede asignada actual">
                            <Icono nombre="store" className={vigente ? "tra-texto-secundario" : ""} />
                            {vigente ? (
                                <span>{vigente.sede} <small>({fecha(vigente.inicio)})</small></span>
                            ) : (
                                <span>Sin asignación activa</span>
                            )}
                        </Dato>
                    </div>
                </section>

                <section className="tra-bloque">
                    <div className="tra-bloque__cabecera">
                        <h3 className="tra-seccion"><Icono nombre="phone_iphone" />3. Celulares registrados</h3>
                        <span className="tra-texto-suave">Línea activa para notificaciones operativas</span>
                    </div>
                    <div className="tra-pila">
                        {t.telefonos.map((p) => (
                            <div key={p.numero} className={`tra-telefono ${p.activo ? "tra-telefono--activo" : ""}`}>
                                <div className="tra-fila tra-fila--gap">
                                    <div className={`tra-icono-caja ${p.activo ? "tra-icono-caja--ok" : ""}`}>
                                        <Icono nombre={p.activo ? "phone_iphone" : "phone_disabled"} />
                                    </div>
                                    <div>
                                        <strong>{p.numero}</strong>
                                        <span className="tra-texto-suave">{p.nota}</span>
                                    </div>
                                </div>
                                <span className={`tra-chip ${p.activo ? "tra-chip--ok" : "tra-chip--neutro"}`}>
                                    {p.activo ? "Activo / principal" : "Inactivo / histórico"}
                                </span>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="tra-bloque">
                    <div className="tra-bloque__cabecera">
                        <h3 className="tra-seccion"><Icono nombre="history" />4. Historial de sedes asignadas</h3>
                        <span className="tra-texto-suave">Rotación y vigencias en sedes</span>
                    </div>
                    <div className="tra-pila">
                        {t.historial.map((h) => (
                            <div key={h.sede + h.inicio} className={`tra-historial ${h.activa ? "tra-historial--activa" : ""}`}>
                                <div className="tra-fila tra-fila--gap">
                                    <Icono nombre="storefront" className={h.activa ? "tra-texto-secundario" : ""} />
                                    <div>
                                        <strong>{h.sede}</strong>
                                        <span className="tra-texto-suave">
                                            Vigencia: {fecha(h.inicio)} hasta {h.fin ? fecha(h.fin) : "indefinido (actual)"}
                                        </span>
                                    </div>
                                </div>
                                <span className={`tra-chip ${h.activa ? "tra-chip--ok" : "tra-chip--neutro"}`}>
                                    {h.activa ? "Asignación vigente" : "Cerrada / histórico"}
                                </span>
                            </div>
                        ))}
                    </div>
                </section>
            </div>

            <div className="tra-modal__pie">
                <span className="tra-modal__nota">
                    <Icono nombre="verified" className="tra-texto-secundario" />
                    Modo consulta: registro verificado en Artesanos Pizza Laboyana
                </span>
                <div className="tra-fila tra-fila--gap">
                    <button type="button" className="tra-btn tra-btn--suave" onClick={onCerrar}>Cerrar ficha</button>
                    <button type="button" className="tra-btn tra-btn--primario" onClick={onGestionar}>
                        <Icono nombre="tune" />
                        Ir a gestionar
                    </button>
                </div>
            </div>
        </Modal>
    );
};

/* ---------- Modal: gestionar trabajador ---------- */
const PanelDatos = ({ t }) => {
    const [estado, setEstado] = useState(t.estado);

    return (
        <form className="tra-form" onSubmit={(e) => e.preventDefault()}>
            <div className="tra-form__rejilla">
                <label className="tra-campo">
                    <span>Nombres *</span>
                    <input type="text" defaultValue={t.nombres} required />
                </label>
                <label className="tra-campo">
                    <span>Apellidos *</span>
                    <input type="text" defaultValue={t.apellidos} required />
                </label>
                <label className="tra-campo">
                    <span>Número de cédula (C.C.) *</span>
                    <span className="tra-campo__entrada">
                        <Icono nombre="pin" />
                        <input type="text" defaultValue={t.cedulaRaw} required />
                    </span>
                </label>
                <label className="tra-campo">
                    <span>Cargo / rol en la pizzería *</span>
                    <span className="tra-campo__entrada">
                        <Icono nombre="work" />
                        <select defaultValue={t.rol}>
                            {ROLES.map((r) => (
                                <option key={r.valor} value={r.valor}>{r.opcion}</option>
                            ))}
                        </select>
                    </span>
                </label>
                <label className="tra-campo">
                    <span>Nombre de usuario en sistema</span>
                    <span className="tra-campo__entrada">
                        <Icono nombre="badge" />
                        <input type="text" defaultValue={t.username} required />
                    </span>
                </label>
                <label className="tra-campo">
                    <span>Correo electrónico registrado</span>
                    <span className="tra-campo__entrada">
                        <Icono nombre="mail" />
                        <input type="email" defaultValue={t.email} required />
                    </span>
                </label>
            </div>

            <div className="tra-bloque tra-pila">
                <div className="tra-bloque__cabecera">
                    <div>
                        <h3 className="tra-seccion"><Icono nombre="phone_iphone" />Números celulares del colaborador</h3>
                        <p className="tra-texto-suave">
                            Regla: un único celular activo para notificaciones de turno; los anteriores pasan a histórico inactivo.
                        </p>
                    </div>
                    <span className="tra-chip tra-chip--ok">Gestión de contacto</span>
                </div>

                {t.telefonos.map((p) => (
                    <div key={p.numero} className={`tra-telefono ${p.activo ? "tra-telefono--activo" : ""}`}>
                        <div className="tra-fila tra-fila--gap">
                            <Icono nombre={p.activo ? "phone_enabled" : "phone_disabled"} className={p.activo ? "tra-texto-secundario" : ""} />
                            <div>
                                <strong>
                                    {p.numero}{" "}
                                    <span className={`tra-chip ${p.activo ? "tra-chip--ok" : "tra-chip--neutro"}`}>
                                        {p.activo ? "● Activo (vigente)" : "○ Inactivo / histórico"}
                                    </span>
                                </strong>
                                <span className="tra-texto-suave">{p.nota}</span>
                            </div>
                        </div>
                        {p.activo ? (
                            <span className="tra-enlace tra-enlace--ok">En uso</span>
                        ) : (
                            <button type="button" className="tra-enlace">Habilitar como activo</button>
                        )}
                    </div>
                ))}

                <div className="tra-nuevo-telefono">
                    <span className="tra-campo__entrada">
                        <Icono nombre="add_call" />
                        <input type="tel" placeholder="Ingresar nuevo celular (ej. 312 999 8877)..." aria-label="Nuevo celular" />
                    </span>
                    <button type="button" className="tra-btn tra-btn--suave-primario">
                        <Icono nombre="add" />
                        Registrar nuevo celular activo
                    </button>
                </div>
            </div>

            <div className="tra-bloque tra-pila">
                <span className="tra-campo__rotulo">Estado dentro de la empresa (laboral)</span>
                <div className="tra-estados">
                    {ESTADOS.map((e) => (
                        <label key={e.valor} className={`tra-radio tra-radio--${e.clave} ${estado === e.valor ? "tra-radio--marcado" : ""}`}>
                            <input
                                type="radio"
                                name="estadoLaboral"
                                value={e.valor}
                                checked={estado === e.valor}
                                onChange={() => setEstado(e.valor)}
                            />
                            <div>
                                <strong>{e.valor}</strong>
                                <span>{e.detalle}</span>
                            </div>
                        </label>
                    ))}
                </div>

                {estado !== "Activo" && (
                    <div className="tra-aviso">
                        <Icono nombre="warning" />
                        <span>
                            <strong>Aviso de seguridad operativa:</strong> al marcar a este colaborador en estado de{" "}
                            <em>Renunció</em>, <em>Inactivo</em> o <em>Despedido</em>, el sistema revocará automáticamente sus
                            permisos de ingreso a terminales de caja y comandas.
                        </span>
                    </div>
                )}
            </div>

            <div className="tra-modal__acciones">
                <button type="submit" className="tra-btn tra-btn--primario tra-btn--grande">
                    <Icono nombre="save" />
                    Guardar cambios de perfil
                </button>
            </div>
        </form>
    );
};

const PanelSedes = ({ t }) => {
    const vigente = sedeActual(t);
    const [subpanel, setSubpanel] = useState(null); // null | "fechas" | "finalizar"
    const [indefEdicion, setIndefEdicion] = useState(true);
    const [indefNueva, setIndefNueva] = useState(true);
    const alternar = (nombre) => setSubpanel((s) => (s === nombre ? null : nombre));

    return (
        <div className="tra-pila tra-pila--grande">
            {vigente ? (
                <div className="tra-vigente">
                    <div className="tra-vigente__cabecera">
                        <div className="tra-fila tra-fila--gap">
                            <div className="tra-icono-caja tra-icono-caja--ok tra-icono-caja--grande">
                                <Icono nombre="store" />
                            </div>
                            <div>
                                <div className="tra-fila tra-fila--envolver">
                                    <strong className="tra-vigente__titulo">{vigente.sede}</strong>
                                    <span className="tra-chip tra-chip--ok">● Sede vigente activa</span>
                                </div>
                                <span className="tra-texto-suave">
                                    Inicio: <b>{fecha(vigente.inicio)}</b> • Fin: <b className="tra-texto-secundario">{vigente.fin ? fecha(vigente.fin) : "Indefinida / en curso"}</b>
                                </span>
                            </div>
                        </div>
                        <div className="tra-fila tra-fila--gap">
                            <button type="button" className="tra-btn tra-btn--suave-primario" onClick={() => alternar("fechas")}>
                                <Icono nombre="edit_calendar" />
                                Modificar fechas
                            </button>
                            <button type="button" className="tra-btn tra-btn--error-suave" onClick={() => alternar("finalizar")}>
                                <Icono nombre="event_busy" />
                                Finalizar asignación
                            </button>
                        </div>
                    </div>

                    {subpanel === "fechas" && (
                        <div className="tra-subpanel">
                            <div className="tra-bloque__cabecera">
                                <strong className="tra-seccion"><Icono nombre="edit" />Cambiar fechas de la asignación vigente</strong>
                                <button type="button" className="tra-enlace tra-enlace--neutro" onClick={() => setSubpanel(null)}>Cancelar</button>
                            </div>
                            <div className="tra-form__rejilla">
                                <label className="tra-campo">
                                    <span>Fecha de inicio *</span>
                                    <input type="date" defaultValue={vigente.inicio} />
                                </label>
                                <div className="tra-campo">
                                    <div className="tra-bloque__cabecera">
                                        <label htmlFor="tra-fin-edit" className="tra-campo__rotulo">Fecha de fin</label>
                                        <label className="tra-check">
                                            <input type="checkbox" checked={indefEdicion} onChange={(e) => setIndefEdicion(e.target.checked)} />
                                            Indefinida
                                        </label>
                                    </div>
                                    <input id="tra-fin-edit" type="date" disabled={indefEdicion} className="tra-input" />
                                </div>
                            </div>
                            <div className="tra-modal__acciones">
                                <button type="button" className="tra-btn tra-btn--primario">
                                    <Icono nombre="save" />
                                    Guardar nuevas fechas
                                </button>
                            </div>
                        </div>
                    )}

                    {subpanel === "finalizar" && (
                        <div className="tra-subpanel tra-subpanel--error">
                            <div className="tra-bloque__cabecera">
                                <strong className="tra-seccion tra-texto-error"><Icono nombre="event_available" />Registrar fecha de fin (culminar asignación)</strong>
                                <button type="button" className="tra-enlace tra-enlace--neutro" onClick={() => setSubpanel(null)}>Cancelar</button>
                            </div>
                            <p className="tra-texto-suave">
                                Al registrar la fecha de finalización, la asignación en la sede actual pasará al historial cerrado con su vigencia formal registrada.
                            </p>
                            <div className="tra-form__rejilla tra-form__rejilla--fin">
                                <label className="tra-campo">
                                    <span>Fecha de fin / cierre en sede *</span>
                                    <input type="date" className="tra-input" />
                                </label>
                                <div className="tra-fila tra-fila--gap">
                                    <button type="button" className="tra-btn tra-btn--suave">Hoy</button>
                                    <button type="button" className="tra-btn tra-btn--error tra-btn--flex">
                                        <Icono nombre="done_all" />
                                        Confirmar y finalizar asignación
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            ) : (
                <div className="tra-sin-sede">
                    <Icono nombre="location_off" />
                    <div>
                        <strong>Sin asignación activa</strong>
                        <span className="tra-texto-suave">Registra una nueva asignación para volver a asignar una sede.</span>
                    </div>
                </div>
            )}

            <form className="tra-bloque tra-pila" onSubmit={(e) => e.preventDefault()}>
                <div className="tra-bloque__cabecera">
                    <h3 className="tra-seccion"><Icono nombre="add_location_alt" />Registrar nueva asignación de sede</h3>
                    <span className="tra-chip tra-chip--primario">Multi-sede histórico</span>
                </div>
                <div className="tra-form__rejilla tra-form__rejilla--tres">
                    <label className="tra-campo">
                        <span>Sede de destino *</span>
                        <select className="tra-input" required>
                            <option>Sede Florencia (Principal - Caquetá)</option>
                            <option>Sede Pitalito (Valle de Laboyos - Huila)</option>
                        </select>
                    </label>
                    <label className="tra-campo">
                        <span>Fecha de inicio *</span>
                        <input type="date" className="tra-input" defaultValue="2024-01-01" required />
                    </label>
                    <div className="tra-campo">
                        <div className="tra-bloque__cabecera">
                            <label htmlFor="tra-fin-nueva" className="tra-campo__rotulo">Fecha de fin (opcional)</label>
                            <label className="tra-check">
                                <input type="checkbox" checked={indefNueva} onChange={(e) => setIndefNueva(e.target.checked)} />
                                Vigente (indefinida)
                            </label>
                        </div>
                        <input id="tra-fin-nueva" type="date" disabled={indefNueva} className="tra-input" />
                    </div>
                </div>
                <div className="tra-modal__acciones">
                    <button type="submit" className="tra-btn tra-btn--secundario tra-btn--grande">
                        <Icono nombre="check" />
                        Asignar a sede
                    </button>
                </div>
            </form>

            <div className="tra-pila">
                <div>
                    <h3 className="tra-seccion tra-seccion--grande"><Icono nombre="history" className="tra-texto-terciario" />Historial de sedes y vigencias</h3>
                    <p className="tra-texto-suave">
                        Modifica fechas de inicio/fin o finaliza asignaciones directamente en cada registro histórico.
                    </p>
                </div>
                {t.historial.map((h) => (
                    <div key={h.sede + h.inicio} className={`tra-historial tra-historial--grande ${h.activa ? "tra-historial--activa" : ""}`}>
                        <div className="tra-fila tra-fila--gap">
                            <div className={`tra-icono-caja ${h.activa ? "tra-icono-caja--ok" : ""}`}>
                                <Icono nombre={h.activa ? "store" : "storefront"} />
                            </div>
                            <div>
                                <div className="tra-fila tra-fila--envolver">
                                    <strong>{h.sede}</strong>
                                    <span className={`tra-chip ${h.activa ? "tra-chip--ok" : "tra-chip--neutro"}`}>
                                        {h.activa ? "Asignación vigente" : "Cerrada"}
                                    </span>
                                </div>
                                <span className="tra-texto-suave">
                                    Vigencia: {fecha(h.inicio)} hasta {h.fin ? fecha(h.fin) : "presente (indefinido)"}
                                </span>
                            </div>
                        </div>
                        {h.activa ? (
                            <button type="button" className="tra-btn tra-btn--suave tra-texto-error">Finalizar vigencia</button>
                        ) : (
                            <span className="tra-texto-suave">Completada</span>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

const PanelSeguridad = ({ t }) => (
    <div className="tra-bloque tra-bloque--grande tra-pila tra-pila--grande">
        <div className="tra-fila tra-fila--gap tra-fila--arriba">
            <div className={`tra-icono-caja tra-icono-caja--xl ${t.cuenta ? "tra-icono-caja--ok" : "tra-icono-caja--error"}`}>
                <Icono nombre={t.cuenta ? "lock_open" : "lock"} />
            </div>
            <div className="tra-seguridad__texto">
                <div className="tra-fila tra-fila--envolver">
                    <h3>Estado de acceso al software</h3>
                    <span className={`tra-chip ${t.cuenta ? "tra-chip--ok" : "tra-chip--error"}`}>
                        {t.cuenta ? "Cuenta habilitada (acceso activo)" : "Cuenta inhabilitada (bloqueo temporal)"}
                    </span>
                </div>
                <p>
                    Inhabilitar la cuenta impide inmediatamente que el colaborador inicie sesión en el sistema POS, comanderos y
                    aplicación administrativa, pero <strong>conserva intacto todo su historial de trabajo, auditorías de pedidos y
                        asignaciones históricas</strong>.
                </p>
            </div>
        </div>

        <div className="tra-datos tra-datos--dos">
            <Dato rotulo="Usuario del sistema">
                <Icono nombre="person" className="tra-texto-primario" />
                <span className="tra-texto-primario">{t.username}</span>
            </Dato>
            <Dato rotulo="Correo vinculado">{t.email}</Dato>
        </div>

        <div className="tra-politicas">
            <strong><Icono nombre="shield" className="tra-texto-primario" />Políticas de seguridad de Artesanos Pizza:</strong>
            <ul>
                <li>El colaborador no podrá abrir turnos de caja ni certificar recetas de masa madre.</li>
                <li>Los reportes de ventas pasadas conservarán su nombre y cédula para fines contables y tributarios.</li>
                <li>Un administrador puede restaurar el acceso en cualquier momento con un solo clic.</li>
            </ul>
        </div>

        <div className="tra-centrado">
            <button type="button" className={`tra-btn tra-btn--grande ${t.cuenta ? "tra-btn--error" : "tra-btn--secundario"}`}>
                <Icono nombre={t.cuenta ? "block" : "check_circle"} />
                {t.cuenta ? "Inhabilitar cuenta de usuario" : "Habilitar acceso al sistema"}
            </button>
        </div>
    </div>
);

const PESTANAS = [
    { id: "datos", icono: "person", etiqueta: "1. Datos personales & teléfonos" },
    { id: "sedes", icono: "store", etiqueta: "2. Asignación de sedes & fechas" },
    { id: "seguridad", icono: "lock_person", etiqueta: "3. Acceso & credenciales" },
];

const ModalGestionar = ({ t, onCerrar }) => {
    const [pestana, setPestana] = useState("datos");

    return (
        <Modal onCerrar={onCerrar} ancho="lg">
            <div className="tra-modal__cabecera tra-modal__cabecera--gestion">
                <div className="tra-modal__persona">
                    <div className="tra-avatar-grande">{iniciales(t)}</div>
                    <div className="tra-modal__textos">
                        <div className="tra-fila tra-fila--envolver">
                            <span className="tra-chip tra-chip--ok">Modo gestión / edición</span>
                            <h2>{nombreCompleto(t)}</h2>
                            <span className="tra-chip tra-chip--rol">{t.rol}</span>
                        </div>
                        <div className="tra-modal__sub">
                            <span>C.C. {t.cedula}</span>
                            <span>•</span>
                            <span className="tra-fila"><Icono nombre="account_circle" className="tra-texto-primario" />@{t.username}</span>
                            <span>•</span>
                            <BadgeEstado estado={t.estado} />
                        </div>
                    </div>
                </div>
                <button type="button" className="tra-btn-icono" onClick={onCerrar} aria-label="Cerrar modal de gestión">
                    <Icono nombre="close" />
                </button>
            </div>

            <div className="tra-pestanas" role="tablist">
                {PESTANAS.map((p) => (
                    <button
                        key={p.id}
                        type="button"
                        role="tab"
                        aria-selected={pestana === p.id}
                        className={`tra-pestana ${pestana === p.id ? "tra-pestana--activa" : ""}`}
                        onClick={() => setPestana(p.id)}
                    >
                        <Icono nombre={p.icono} />
                        {p.etiqueta}
                    </button>
                ))}
            </div>

            <div className="tra-modal__cuerpo">
                {pestana === "datos" && <PanelDatos t={t} />}
                {pestana === "sedes" && <PanelSedes t={t} />}
                {pestana === "seguridad" && <PanelSeguridad t={t} />}
            </div>

            <div className="tra-modal__pie">
                <span className="tra-modal__nota">Artesanos Pizza Laboyana • Gestión de talento humano</span>
                <button type="button" className="tra-btn tra-btn--suave" onClick={onCerrar}>Cerrar panel</button>
            </div>
        </Modal>
    );
};

/* ---------- Página ---------- */
const Trabajadores = () => {
    const [busqueda, setBusqueda] = useState("");
    const [sede, setSede] = useState("ALL");
    const [rol, setRol] = useState("ALL");
    const [estado, setEstado] = useState("ALL");
    const [consultando, setConsultando] = useState(null);
    const [gestionando, setGestionando] = useState(null);

    const q = busqueda.trim().toLowerCase();
    const visibles = TRABAJADORES.filter((t) => {
        const vigente = sedeActual(t);
        const texto =
            !q ||
            nombreCompleto(t).toLowerCase().includes(q) ||
            t.cedula.includes(q) ||
            t.cedulaRaw.includes(q) ||
            t.rol.toLowerCase().includes(q) ||
            t.username.toLowerCase().includes(q) ||
            t.telefonos.some((p) => p.numero.includes(q));
        const porSede = sede === "ALL" || vigente?.sede === sede;
        const porRol = rol === "ALL" || t.rol === rol;
        const porEstado = estado === "ALL" || t.estado === estado;
        return texto && porSede && porRol && porEstado;
    });

    const operativos = TRABAJADORES.filter((t) => t.estado === "Activo").length;
    const novedades = TRABAJADORES.length - operativos;

    const abrirGestion = (e, t) => {
        e.stopPropagation();
        setGestionando(t);
    };

    return (
        <section className="tra-pagina">
            {/* Encabezado */}
            <div className="tra-encabezado">

                <h1>Plantilla de trabajadores</h1>
                <p>
                    Supervisión de personal, asignación de sedes con vigencias temporales y control de credenciales operativas.
                    Haz clic en cualquier tarjeta para abrir la <strong>ficha de consulta</strong> o usa el botón{" "}
                    <strong>Gestionar</strong> para editar.
                </p>

                <div className="tra-metricas">
                    <div className="tra-metrica">
                        <div className="tra-metrica__icono tra-metrica__icono--ok"><Icono nombre="badge" /></div>
                        <div>
                            <span>Personal activo</span>
                            <strong>{operativos} operativos</strong>
                        </div>
                    </div>
                    <div className="tra-metrica">
                        <div className="tra-metrica__icono tra-metrica__icono--error"><Icono nombre="person_off" /></div>
                        <div>
                            <span>Novedades / bajas</span>
                            <strong>{novedades} {novedades === 1 ? "registro" : "registros"}</strong>
                        </div>
                    </div>
                </div>
            </div>

            {/* Filtros */}
            <div className="tra-filtros">
                <div className="tra-filtros__izquierda">
                    <div className="tra-buscador">
                        <Icono nombre="search" />
                        <input
                            type="text"
                            value={busqueda}
                            onChange={(e) => setBusqueda(e.target.value)}
                            placeholder="Buscar por nombre, cédula, rol o teléfono..."
                            aria-label="Buscar trabajadores"
                        />
                    </div>
                    <div className="tra-select">
                        <select value={sede} onChange={(e) => setSede(e.target.value)} aria-label="Filtrar por sede">
                            <option value="ALL">Todas las sedes</option>
                            <option value={SEDES[0]}>Sede Florencia (Principal)</option>
                            <option value={SEDES[1]}>Sede Pitalito (Horno Sur)</option>
                        </select>
                        <Icono nombre="expand_more" />
                    </div>
                    <div className="tra-select">
                        <select value={rol} onChange={(e) => setRol(e.target.value)} aria-label="Filtrar por rol">
                            <option value="ALL">Todos los roles</option>
                            {ROLES.map((r) => (
                                <option key={r.valor} value={r.valor}>{r.etiqueta}</option>
                            ))}
                        </select>
                        <Icono nombre="expand_more" />
                    </div>
                </div>

                <div className="tra-tabs" role="tablist" aria-label="Filtrar por estado laboral">
                    {[{ valor: "ALL", etiqueta: "Todos" }, ...ESTADOS.map((e) => ({ valor: e.valor, etiqueta: e.valor }))].map((e) => (
                        <button
                            key={e.valor}
                            type="button"
                            role="tab"
                            aria-selected={estado === e.valor}
                            className={`tra-tab ${estado === e.valor ? "tra-tab--activa" : ""}`}
                            onClick={() => setEstado(e.valor)}
                        >
                            {e.etiqueta}
                        </button>
                    ))}
                </div>
            </div>

            {/* Listado */}
            <div className="tra-listado">
                {visibles.length === 0 ? (
                    <div className="tra-vacio">
                        <Icono nombre="person_search" />
                        <h3>No se encontraron trabajadores</h3>
                        <p>Prueba cambiando la búsqueda o los filtros.</p>
                    </div>
                ) : (
                    <>
                        <div className="tra-tabla-envoltura">
                            <table className="tra-tabla">
                                <thead>
                                    <tr>
                                        <th>Colaborador &amp; cédula</th>
                                        <th>Cargo &amp; especialidad</th>
                                        <th>Sede asignada actual</th>
                                        <th>Contacto directo</th>
                                        <th className="tra-centro">Estado laboral</th>
                                        <th className="tra-centro">Acceso sistema</th>
                                        <th className="tra-derecha">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {visibles.map((t) => {
                                        const r = infoRol(t.rol);
                                        const vigente = sedeActual(t);
                                        const ultima = t.historial[0];
                                        const tel = t.telefonos.find((p) => p.activo) || t.telefonos[0];
                                        const baja = t.estado !== "Activo";
                                        return (
                                            <tr key={t.id} className={baja ? "tra-fila-baja" : ""} onClick={() => setConsultando(t)}>
                                                <td>
                                                    <div className="tra-persona">
                                                        <div className={`tra-avatar tra-avatar--${t.rol.toLowerCase()}`}>{iniciales(t)}</div>
                                                        <div>
                                                            <div className="tra-persona__nombre">
                                                                <span className={baja ? "tra-tachado" : ""}>{nombreCompleto(t)}</span>
                                                            </div>
                                                            <div className="tra-persona__datos">
                                                                <Icono nombre="pin" />
                                                                C.C. {t.cedula} <span className="tra-sep">•</span>
                                                                <strong>@{t.username}</strong>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td>
                                                    <span className="tra-cargo">
                                                        <Icono nombre={baja ? "person_off" : r.icono} className={baja ? "" : "tra-texto-primario"} />
                                                        {t.rolDetalle}
                                                    </span>
                                                </td>
                                                <td>
                                                    <div className="tra-sede">
                                                        <strong>
                                                            <Icono nombre={vigente ? "store" : "location_off"} className={vigente ? "tra-texto-secundario" : ""} />
                                                            {vigente ? vigente.sede : "Sin asignación activa"}
                                                        </strong>
                                                        <span className={vigente ? "" : "tra-texto-error"}>
                                                            {vigente
                                                                ? `Desde: ${fecha(vigente.inicio)} (${vigente.fin ? "hasta " + fecha(vigente.fin) : "Indefinido"})`
                                                                : `Fin: ${fecha(ultima.fin)} (Baja definitiva)`}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="tra-contacto">
                                                        <span>
                                                            <Icono nombre="phone_iphone" />
                                                            {tel.numero}
                                                            <em className={tel.activo ? "tra-mini tra-mini--ok" : "tra-mini"}>{tel.activo ? "Activo" : "Histórico"}</em>
                                                        </span>
                                                        <span className="tra-contacto__correo">
                                                            <Icono nombre="mail" />
                                                            {t.email}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="tra-centro"><BadgeEstado estado={t.estado} /></td>
                                                <td className="tra-centro">
                                                    <span className={`tra-acceso ${t.cuenta ? "tra-acceso--texto-ok" : "tra-acceso--texto-no"}`}>
                                                        <Icono nombre={t.cuenta ? "check_circle" : "block"} />
                                                        {t.cuenta ? "Habilitada" : "Inhabilitada"}
                                                    </span>
                                                </td>
                                                <td className="tra-derecha">
                                                    <button type="button" className="tra-btn-gestionar" onClick={(e) => abrirGestion(e, t)} title="Gestionar y editar colaborador">
                                                        <Icono nombre="tune" />
                                                        Gestionar
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        <div className="tra-tarjetas">
                            {visibles.map((t) => {
                                const vigente = sedeActual(t);
                                const tel = t.telefonos.find((p) => p.activo) || t.telefonos[0];
                                const baja = t.estado !== "Activo";
                                return (
                                    <article key={t.id} className="tra-tarjeta" onClick={() => setConsultando(t)}>
                                        <div className="tra-tarjeta__arriba">
                                            <div className="tra-persona">
                                                <div className={`tra-avatar tra-avatar--${t.rol.toLowerCase()}`}>{iniciales(t)}</div>
                                                <div>
                                                    <strong className={`tra-persona__nombre ${baja ? "tra-tachado" : ""}`}>{nombreCompleto(t)}</strong>
                                                    <div className="tra-persona__datos">
                                                        C.C. {t.cedula} <span className="tra-sep">•</span> <strong>@{t.username}</strong>
                                                    </div>
                                                </div>
                                            </div>
                                            <BadgeEstado estado={t.estado} />
                                        </div>

                                        <div className="tra-tarjeta__info">
                                            <span><Icono nombre="work" className="tra-texto-primario" />{t.rol}</span>
                                            <span><Icono nombre="store" className="tra-texto-secundario" />{vigente ? vigente.sede : "Sin asignación activa"}</span>
                                            <span className="tra-tarjeta__tel">
                                                <Icono nombre="phone_iphone" className="tra-texto-primario" />
                                                <b>{tel.numero}</b>
                                                <em className={tel.activo ? "tra-mini tra-mini--ok" : "tra-mini"}>{tel.activo ? "Activo" : "Histórico"}</em>
                                            </span>
                                        </div>

                                        <div className="tra-tarjeta__pie">
                                            <span className={`tra-acceso ${t.cuenta ? "tra-acceso--texto-ok" : "tra-acceso--texto-no"}`}>
                                                <Icono nombre={t.cuenta ? "check_circle" : "block"} />
                                                {t.cuenta ? "Cuenta habilitada" : "Cuenta inhabilitada"}
                                            </span>
                                            <div className="tra-fila tra-fila--gap">
                                                <span className="tra-ver-ficha tra-ver-ficha--texto"><Icono nombre="visibility" />Ver ficha</span>
                                                <button type="button" className="tra-btn-gestionar" onClick={(e) => abrirGestion(e, t)}>
                                                    <Icono nombre="tune" />
                                                    Gestionar
                                                </button>
                                            </div>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    </>
                )}
            </div>

            {consultando && (
                <ModalConsulta
                    t={consultando}
                    onCerrar={() => setConsultando(null)}
                    onGestionar={() => {
                        setGestionando(consultando);
                        setConsultando(null);
                    }}
                />
            )}
            {gestionando && <ModalGestionar key={gestionando.id} t={gestionando} onCerrar={() => setGestionando(null)} />}
        </section>
    );
};

export default Trabajadores;
