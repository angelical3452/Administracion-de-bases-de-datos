import { useEffect, useState } from "react";
import mascota from "../../assets/mascota.png";
import { obtenerUsuario } from "../../utils/session";
import { formatearPesos } from "../../utils/formato";
import { ORDENES_PENDIENTES, VENTAS_INICIALES, BASE_TURNO } from "../../data/ventasPrueba";
import "./Ventas.css";

const MESES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
const BILLETES = [20000, 50000, 100000];

const METODOS = {
    efectivo: { nombre: "Efectivo", corto: "Efectivo", icono: "payments" },
    tarjeta: { nombre: "Tarjeta", corto: "Tarjeta", icono: "credit_card" },
    transferencia: { nombre: "Nequi / Davi", corto: "Nequi", icono: "phone_android" },
};

const pad = (n) => String(n).padStart(2, "0");
const horaActual = () => {
    const d = new Date();
    return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
const fechaHora = () => {
    const d = new Date();
    return `Hoy, ${d.getDate()} ${MESES[d.getMonth()]} - ${horaActual()}`;
};
const totalOrden = (orden) => (orden ? orden.items.reduce((s, i) => s + i.precio, 0) : 0);
const numeroFactura = (n) => `V-${String(n).padStart(3, "0")}`;

/* ---------- Piezas reutilizables ---------- */

const MetodoChip = ({ metodo }) => (
    <span className={`vnt-chip vnt-chip--${metodo}`}>
        <span className="material-symbols-outlined">{METODOS[metodo].icono}</span>
        {METODOS[metodo].corto}
    </span>
);

const EstadoChip = ({ estado }) => (
    <span className={`vnt-chip vnt-chip--${estado}`}>{estado === "anulada" ? "Anulada" : "Cobrada"}</span>
);

const ModalCorregir = ({ venta, onCerrar, onGuardar }) => {
    const [metodo, setMetodo] = useState(venta.metodo);
    const [estado, setEstado] = useState(venta.estado);

    // Cierra con Escape y bloquea el scroll del fondo
    useEffect(() => {
        const esc = (e) => e.key === "Escape" && onCerrar();
        document.addEventListener("keydown", esc);
        document.body.style.overflow = "hidden";
        return () => {
            document.removeEventListener("keydown", esc);
            document.body.style.overflow = "";
        };
    }, [onCerrar]);

    const guardar = (e) => {
        e.preventDefault();
        onGuardar({ metodo, estado });
    };

    return (
        <div
            className="vnt-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="vnt-modal-titulo"
            onMouseDown={(e) => e.target === e.currentTarget && onCerrar()}
        >
            <div className="vnt-modal__box">
                <header className="vnt-modal__head">
                    <div className="vnt-modal__title">
                        <span className="material-symbols-outlined">edit_note</span>
                        <div>
                            <h3 id="vnt-modal-titulo">Corregir registro de venta</h3>
                            <span>Factura #{numeroFactura(venta.numero)}</span>
                        </div>
                    </div>
                    <button type="button" className="vnt-icon-btn" aria-label="Cerrar" onClick={onCerrar}>
                        <span className="material-symbols-outlined">close</span>
                    </button>
                </header>

                <div className="vnt-modal__info">
                    <div>
                        <strong>{venta.cliente}</strong>
                        <span>Orden #{venta.orden}</span>
                    </div>
                    <b>{formatearPesos(venta.total)} COP</b>
                </div>

                <form className="vnt-modal__form" onSubmit={guardar}>
                    <div className="vnt-field">
                        <label htmlFor="mod-metodo">Modificar método de pago registrado</label>
                        <select
                            id="mod-metodo"
                            className="vnt-input"
                            value={metodo}
                            onChange={(e) => setMetodo(e.target.value)}
                        >
                            <option value="efectivo">Efectivo en caja</option>
                            <option value="tarjeta">Tarjeta débito / crédito (datafono)</option>
                            <option value="transferencia">Transferencia digital (Nequi / Daviplata)</option>
                        </select>
                        <p className="vnt-help">
                            Úsalo si hubo una equivocación al seleccionar el medio en el momento del cobro.
                        </p>
                    </div>

                    <fieldset className="vnt-field vnt-status">
                        <legend>Estado de la venta</legend>
                        <label className="vnt-radio">
                            <input
                                type="radio"
                                name="estado"
                                value="cobrada"
                                checked={estado === "cobrada"}
                                onChange={() => setEstado("cobrada")}
                            />
                            <span>
                                <strong>Cobrada</strong>
                                <em>Venta válida en caja</em>
                            </span>
                        </label>
                        <label className="vnt-radio vnt-radio--danger">
                            <input
                                type="radio"
                                name="estado"
                                value="anulada"
                                checked={estado === "anulada"}
                                onChange={() => setEstado("anulada")}
                            />
                            <span>
                                <strong>Anulada</strong>
                                <em>Cancelar comprobante</em>
                            </span>
                        </label>
                    </fieldset>



                    <div className="vnt-modal__actions">
                        <button type="button" className="vnt-btn vnt-btn--light" onClick={onCerrar}>
                            Cancelar
                        </button>
                        <button type="submit" className="vnt-btn vnt-btn--main">
                            <span className="material-symbols-outlined">save</span>
                            Guardar corrección
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

/* ---------- Página ---------- */

const Ventas = () => {
    const usuario = obtenerUsuario();

    const [ahora, setAhora] = useState(fechaHora);
    const [ordenes, setOrdenes] = useState(ORDENES_PENDIENTES);
    const [ordenId, setOrdenId] = useState(ORDENES_PENDIENTES[0]?.id ?? "");
    const [metodo, setMetodo] = useState("efectivo");
    const [recibido, setRecibido] = useState(String(totalOrden(ORDENES_PENDIENTES[0])));
    const [voucher, setVoucher] = useState("");
    const [referencia, setReferencia] = useState("");
    const [ventas, setVentas] = useState(VENTAS_INICIALES);
    const [editando, setEditando] = useState(null);
    const [aviso, setAviso] = useState(null);

    // Reloj del sistema
    useEffect(() => {
        const id = setInterval(() => setAhora(fechaHora()), 30000);
        return () => clearInterval(id);
    }, []);

    // Los avisos desaparecen solos
    useEffect(() => {
        if (!aviso) return;
        const id = setTimeout(() => setAviso(null), 5000);
        return () => clearTimeout(id);
    }, [aviso]);

    const orden = ordenes.find((o) => o.id === ordenId) ?? null;
    const total = totalOrden(orden);
    const recibidoNum = Number(recibido) || 0;
    const diferencia = recibidoNum - total;
    const puedeCobrar = !!orden && (metodo !== "efectivo" || diferencia >= 0);

    // Métricas del turno: ventas no listadas + ventas cobradas de la tabla
    const cobradas = ventas.filter((v) => v.estado === "cobrada");
    const totalTurno = BASE_TURNO.total + cobradas.reduce((s, v) => s + v.total, 0);
    const cantidadTurno = BASE_TURNO.cantidad + cobradas.length;

    /* --- Orden seleccionada --- */
    const seleccionar = (id, lista = ordenes) => {
        setOrdenId(id);
        setRecibido(String(totalOrden(lista.find((o) => o.id === id))));
        setVoucher("");
        setReferencia("");
    };

    /* --- Cobrar --- */
    const cobrar = (e) => {
        e.preventDefault();
        if (!orden || !puedeCobrar) return;

        const numero = ventas.reduce((m, v) => Math.max(m, v.numero), 0) + 1;
        const nueva = {
            numero,
            cliente: orden.cliente,
            orden: orden.id,
            hora: horaActual(),
            total,
            metodo,
            estado: "cobrada",
        };

        // TODO: POST /api/ventas  { ordenId, metodo, voucher | referencia, recibido }
        // El backend crea la venta, cierra la orden y devuelve el número de factura.
        console.log("Venta:", { ...nueva, voucher, referencia });

        setVentas((prev) => [nueva, ...prev]);

        const restantes = ordenes.filter((o) => o.id !== orden.id);
        setOrdenes(restantes);
        if (restantes.length) {
            seleccionar(restantes[0].id, restantes);
        } else {
            setOrdenId("");
            setRecibido("");
        }
        setAviso({ tipo: "ok", texto: `¡Venta #${numeroFactura(numero)} registrada con éxito!` });
    };

    /* --- Corregir --- */
    const guardarCorreccion = ({ metodo: nuevoMetodo, estado, motivo }) => {
        // TODO: PATCH /api/ventas/:id  { metodo, estado, motivo, usuarioId }
        // El motivo queda en el log de auditoría del turno.
        console.log("Corrección:", {
            factura: numeroFactura(editando.numero),
            metodo: nuevoMetodo,
            estado,
            motivo,
            por: usuario?.nombre,
        });

        setVentas((prev) =>
            prev.map((v) => (v.numero === editando.numero ? { ...v, metodo: nuevoMetodo, estado } : v))
        );
        setEditando(null);
        setAviso({ tipo: "ok", texto: "Corrección registrada con éxito en el log de auditoría." });
    };

    return (
        <div className="vnt">
            {aviso && (
                <div className={`vnt-aviso vnt-aviso--${aviso.tipo}`} role="status">
                    <span className="material-symbols-outlined">check_circle</span>
                    <p>{aviso.texto}</p>
                    <button type="button" aria-label="Cerrar aviso" onClick={() => setAviso(null)}>
                        <span className="material-symbols-outlined">close</span>
                    </button>
                </div>
            )}

            {/* Encabezado */}
            <header className="vnt-top">
                <div className="vnt-top__text">
                    <h1>Gestión de Ventas y Facturación</h1>
                    <p>
                        Registra el cobro de órdenes recientes, selecciona método de pago y consulta el
                        historial del turno diario.
                    </p>
                </div>

                <div className="vnt-clock">
                    <span className="material-symbols-outlined">schedule</span>
                    <div>
                        <span>Fecha y hora sistema</span>
                        <strong>{ahora}</strong>
                    </div>
                </div>
            </header>

            <div className="vnt-grid">
                {/* ===== Columna izquierda: registrar venta ===== */}
                <section className="vnt-col">
                    <form className="vnt-card" onSubmit={cobrar}>
                        <div className="vnt-card__title">
                            <span className="material-symbols-outlined">receipt_long</span>
                            <h2>Registrar venta de orden</h2>
                        </div>

                        <div className="vnt-note">
                            <span className="material-symbols-outlined">info</span>
                            <p>
                                Cada orden genera una sola venta. Solo se listan las órdenes pendientes de
                                cobro en esta sede.
                            </p>
                        </div>

                        <div className="vnt-field">
                            <label htmlFor="orden">Seleccionar orden pendiente</label>
                            <div className="vnt-select">
                                <select
                                    id="orden"
                                    className="vnt-input vnt-input--lg"
                                    value={ordenId}
                                    onChange={(e) => seleccionar(e.target.value)}
                                    disabled={!ordenes.length}
                                >
                                    {!ordenes.length && <option value="">Sin órdenes pendientes</option>}
                                    {ordenes.map((o) => (
                                        <option key={o.id} value={o.id}>
                                            Orden #{o.id} • {o.cliente} ({formatearPesos(totalOrden(o))})
                                        </option>
                                    ))}
                                </select>
                                <span className="material-symbols-outlined">arrow_drop_down</span>
                            </div>
                        </div>

                        {/* Detalle de la orden */}
                        <div className="vnt-orden">
                            {orden ? (
                                <>
                                    <div className="vnt-orden__head">
                                        <div>
                                            <strong>{orden.cliente}</strong>
                                            <span>{orden.etiqueta}</span>
                                        </div>
                                        <span className="vnt-chip vnt-chip--pendiente">Lista para cobrar</span>
                                    </div>

                                    <ul className="vnt-items">
                                        {orden.items.map((item) => (
                                            <li key={item.nombre}>
                                                <span>
                                                    <b>{item.cantidad}x</b> {item.nombre}
                                                </span>
                                                <strong>{formatearPesos(item.precio)}</strong>
                                            </li>
                                        ))}
                                    </ul>

                                    <div className="vnt-totales">
                                        <div>
                                            <span>Subtotal alimentos</span>
                                            <span>{formatearPesos(total)} COP</span>
                                        </div>
                                        <div className="vnt-totales__final">
                                            <span>Total a cobrar</span>
                                            <strong>{formatearPesos(total)} COP</strong>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <p className="vnt-vacio">No hay órdenes pendientes en este momento.</p>
                            )}
                        </div>

                        {/* Método de pago */}
                        <div className="vnt-field">
                            <span className="vnt-label">Método de pago</span>
                            <div className="vnt-metodos" role="radiogroup" aria-label="Método de pago">
                                {Object.entries(METODOS).map(([clave, m]) => (
                                    <button
                                        key={clave}
                                        type="button"
                                        role="radio"
                                        aria-checked={metodo === clave}
                                        className={`vnt-metodo ${metodo === clave ? "is-active" : ""}`}
                                        onClick={() => setMetodo(clave)}
                                    >
                                        <span className="material-symbols-outlined">{m.icono}</span>
                                        <span>{m.nombre}</span>
                                    </button>
                                ))}
                            </div>
                        </div>


                        <button type="submit" className="vnt-cobrar" disabled={!puedeCobrar}>
                            <span className="material-symbols-outlined">check_circle</span>
                            <span>Cobrar y registrar venta</span>
                        </button>
                    </form>

                    <aside className="vnt-tip">
                        <div className="vnt-tip__img">
                            <img src={mascota} alt="Chef Laboyano - Mascota de Artesanos Pizza" />
                        </div>
                        <div>
                            <span>Consejo de {usuario?.nombre?.split(" ")[0] ?? "tu equipo"} &amp; Chef Laboyano</span>
                            <p>
                                ¡Recuerda siempre confirmar el comprobante de transferencia y el código de
                                aprobación antes de cerrar la factura al cliente!
                            </p>
                        </div>
                    </aside>
                </section>

                {/* ===== Columna derecha: métricas e historial ===== */}
                <section className="vnt-col">
                    <div className="vnt-metricas">
                        <div className="vnt-metrica">
                            <div className="vnt-metrica__top">
                                <span>Total facturado</span>
                                <span className="material-symbols-outlined">account_balance_wallet</span>
                            </div>
                            <strong className="is-primary">{formatearPesos(totalTurno)}</strong>
                            <em>Turno de hoy • Activo</em>
                        </div>
                        <div className="vnt-metrica">
                            <div className="vnt-metrica__top">
                                <span>Ventas cobradas</span>
                                <span className="material-symbols-outlined is-green">task_alt</span>
                            </div>
                            <strong>{cantidadTurno}</strong>
                        </div>
                    </div>

                    <div className="vnt-card vnt-card--tabla">
                        <header className="vnt-tabla__head">
                            <div className="vnt-card__title">
                                <span className="material-symbols-outlined">history</span>
                                <h3>Ventas de la jornada actual</h3>
                            </div>
                            <div className="vnt-live">
                                <span>Sede Florencia</span>
                                <i />
                                <b>En vivo</b>
                            </div>
                        </header>

                        <div className="vnt-scroll">
                            <table className="vnt-tabla">
                                <thead>
                                    <tr>
                                        <th>N° Factura</th>
                                        <th>Orden &amp; Cliente</th>
                                        <th>Hora</th>
                                        <th>Total</th>
                                        <th>Método</th>
                                        <th>Estado</th>
                                        <th className="is-right">Acción</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {ventas.map((v) => (
                                        <tr key={v.numero} className={v.estado === "anulada" ? "is-anulada" : ""}>
                                            <td className="vnt-tabla__num">#{numeroFactura(v.numero)}</td>
                                            <td>
                                                <div className="vnt-tabla__cliente">
                                                    <strong>{v.cliente}</strong>
                                                    <span>Orden #{v.orden}</span>
                                                </div>
                                            </td>
                                            <td className="is-muted">{v.hora}</td>
                                            <td className="vnt-tabla__total">{formatearPesos(v.total)}</td>
                                            <td>
                                                <MetodoChip metodo={v.metodo} />
                                            </td>
                                            <td>
                                                <EstadoChip estado={v.estado} />
                                            </td>
                                            <td className="is-right">
                                                <button
                                                    type="button"
                                                    className="vnt-corregir"
                                                    title="Corregir datos de venta"
                                                    onClick={() => setEditando(v)}
                                                >
                                                    <span className="material-symbols-outlined">edit</span>
                                                    Corregir
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <footer className="vnt-tabla__foot">
                            <span>
                                Mostrando las últimas {ventas.length} ventas de {cantidadTurno} registradas
                            </span>
                            <button
                                type="button"
                                onClick={() =>
                                    // TODO: generar el PDF / enviar a la impresora térmica
                                    setAviso({ tipo: "ok", texto: "Se envió el reporte del turno a la impresora." })
                                }
                            >
                                <span className="material-symbols-outlined">print</span>
                                Reimprimir comprobantes
                            </button>
                        </footer>
                    </div>
                </section>
            </div>

            {editando && (
                <ModalCorregir
                    venta={editando}
                    onCerrar={() => setEditando(null)}
                    onGuardar={guardarCorreccion}
                />
            )}
        </div>
    );
};

export default Ventas;
