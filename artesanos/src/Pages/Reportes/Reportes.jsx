import { useState } from "react";
import "material-symbols/outlined.css";
import "./Reportes.css";

// Plantilla visual: datos de ejemplo, sin lógica de negocio ni backend.

const PERIODOS = {
    "2026-11": { etiqueta: "Noviembre 2026 (mes en curso)", rango: "01 nov 2026 — 30 nov 2026", vendido: "$ 42.850.000", ordenes: "684" },
    "2026-10": { etiqueta: "Octubre 2026", rango: "01 oct 2026 — 31 oct 2026", vendido: "$ 36.180.000", ordenes: "579" },
    "2026-09": { etiqueta: "Septiembre 2026", rango: "01 sep 2026 — 30 sep 2026", vendido: "$ 34.920.000", ordenes: "542" },
    custom: { etiqueta: "Rango personalizado...", rango: "Rango personalizado elegido", vendido: "$ 42.850.000", ordenes: "684" },
};

const SEDES = [
    { valor: "todas", etiqueta: "Todas las sedes (consolidado)" },
    { valor: "florencia", etiqueta: "Sede Florencia (Tradición Caquetá)" },
    { valor: "pitalito", etiqueta: "Sede Pitalito (Horno Artesanal Central)" },
];

const PAGOS = [
    { id: "efectivo", etiqueta: "Efectivo en caja", monto: "$ 18.211.250", pct: 42.5, color: "primario" },
    { id: "transferencia", etiqueta: "Transferencias (Nequi / Davi)", monto: "$ 15.640.250", pct: 36.5, color: "secundario" },
    { id: "tarjeta", etiqueta: "Datáfono y tarjetas", monto: "$ 8.998.500", pct: 21.0, color: "terciario" },
];

const PLATOS = [
    { pos: 1, tipo: "pizzas", nombre: "Pizza Laboyana Especial", etiqueta: "Pizza Leña", detalle: "Masa madre 48h", unidades: 342, facturado: "$ 15.390.000", pct: 35.9, barra: 100, icono: "local_pizza", color: "primario" },
    { pos: 2, tipo: "pizzas", nombre: "Pizza Campesina Artesanal", etiqueta: "Pizza Leña", detalle: "Maíz & plátano", unidades: 215, facturado: "$ 8.600.000", pct: 20.1, barra: 63, icono: "local_pizza", color: "primario" },
    { pos: 3, tipo: "pizzas", nombre: "Pizza Cuatro Quesos Huilense", etiqueta: "Pizza Leña", detalle: "Quesillo regional", unidades: 148, facturado: "$ 5.920.000", pct: 13.8, barra: 43, icono: "local_pizza", color: "primario" },
    { pos: 4, tipo: "bebidas", nombre: "Limonada de Coco Natural", etiqueta: "Bebidas", detalle: "Fruta fresca", unidades: 280, facturado: "$ 2.800.000", pct: 6.5, barra: 20, icono: "local_cafe", color: "secundario" },
    { pos: 5, tipo: "bebidas", nombre: "Soda Frutos Rojos", etiqueta: "Sodas", detalle: "Almíbar casero", unidades: 195, facturado: "$ 1.950.000", pct: 4.5, barra: 14, icono: "wine_bar", color: "terciario" },
];

const FILTROS_PLATOS = [
    { id: "all", etiqueta: "Todos" },
    { id: "pizzas", etiqueta: "Pizzas" },
    { id: "bebidas", etiqueta: "Bebidas" },
];

const CLIENTES = [
    { pos: 1, nombre: "Camila Mosquera", telefono: "312 458 9210", pedidos: 18, consumo: "$ 1.420.000", categoria: "VIP Laboyano", nivel: "vip", color: "primario" },
    { pos: 2, nombre: "Jorge Medina", telefono: "315 782 1140", pedidos: 14, consumo: "$ 980.000", categoria: "Frecuente", nivel: "frecuente", color: "secundario" },
    { pos: 3, nombre: "Andrea Vargas", telefono: "310 994 3321", pedidos: 11, consumo: "$ 740.000", categoria: "Frecuente", nivel: "frecuente", color: "terciario" },
    { pos: 4, nombre: "Felipe Morales", telefono: "318 642 7709", pedidos: 9, consumo: "$ 610.000", categoria: "Regular", nivel: "regular", color: "neutro" },
    { pos: 5, nombre: "Daniela Castillo", telefono: "311 205 8834", pedidos: 8, consumo: "$ 520.000", categoria: "Regular", nivel: "regular", color: "neutro" },
];

const iniciales = (nombre) =>
    nombre
        .split(" ")
        .map((p) => p[0])
        .slice(0, 2)
        .join("")
        .toUpperCase();

const Icono = ({ nombre, className = "", lleno = false }) => (
    <span className={`material-symbols-outlined ${lleno ? "rep-lleno" : ""} ${className}`} aria-hidden="true">
        {nombre}
    </span>
);

const Posicion = ({ pos }) =>
    pos === 1 ? (
        <div className="rep-pos">
            <span className="rep-pos__num rep-pos__num--oro">#1</span>
            <Icono nombre="workspace_premium" lleno className="rep-texto-terciario" />
        </div>
    ) : (
        <span className={`rep-pos__num ${pos <= 3 ? "rep-pos__num--plata" : "rep-pos__num--base"}`}>#{pos}</span>
    );

/* ---------- Gráfico de dona: participación por medio de pago ---------- */
const RADIO = 62;
const CIRCUNFERENCIA = 2 * Math.PI * RADIO;

const Dona = () => {
    let acumulado = 0;
    return (
        <div className="rep-dona">
            <svg viewBox="0 0 160 160" role="img" aria-label="Participación por medio de pago">
                <circle className="rep-dona__fondo" cx="80" cy="80" r={RADIO} fill="none" strokeWidth="20" />
                {PAGOS.map((p) => {
                    const largo = (p.pct / 100) * CIRCUNFERENCIA;
                    const offset = -acumulado;
                    acumulado += largo;
                    return (
                        <circle
                            key={p.id}
                            className={`rep-dona__tramo rep-dona__tramo--${p.color}`}
                            cx="80"
                            cy="80"
                            r={RADIO}
                            fill="none"
                            strokeWidth="20"
                            strokeDasharray={`${largo} ${CIRCUNFERENCIA}`}
                            strokeDashoffset={offset}
                        />
                    );
                })}
            </svg>
            <div className="rep-dona__centro">
                <span>Total</span>
                <strong>$ 42.8M</strong>
                <em>100% POS</em>
            </div>
        </div>
    );
};

/* ---------- Página ---------- */
const Reportes = () => {
    const [periodo, setPeriodo] = useState("2026-11");
    const [sede, setSede] = useState("todas");
    const [filtroPlatos, setFiltroPlatos] = useState("all");

    const datos = PERIODOS[periodo];
    const platos = PLATOS.filter((p) => filtroPlatos === "all" || p.tipo === filtroPlatos);

    return (
        <section className="rep-pagina">
            <div className="rep-contenedor">
                {/* Encabezado */}
                <div className="rep-encabezado">
                    <div className="rep-encabezado__texto">
                        <h1>Reportes &amp; analítica de ventas</h1>
                        <p>
                            Monitoreo integral de ingresos, transacciones registradas, fidelidad de clientes laboyanos y
                            rendimiento del recetario a la leña.
                        </p>
                    </div>

                    <div className="rep-exportar">
                        <button type="button" className="rep-btn rep-btn--suave">
                            <Icono nombre="picture_as_pdf" className="rep-texto-primario" />
                            Descargar PDF
                        </button>
                        <button type="button" className="rep-btn rep-btn--secundario">
                            <Icono nombre="table_view" />
                            Exportar a Excel
                        </button>
                    </div>
                </div>

                {/* Filtros */}
                <div className="rep-filtros">
                    <label className="rep-campo">
                        <span className="rep-campo__rotulo">
                            <Icono nombre="calendar_month" />
                            Periodo de análisis
                        </span>
                        <span className="rep-select">
                            <select value={periodo} onChange={(e) => setPeriodo(e.target.value)}>
                                {Object.entries(PERIODOS).map(([valor, p]) => (
                                    <option key={valor} value={valor}>{p.etiqueta}</option>
                                ))}
                            </select>
                            <Icono nombre="expand_more" />
                        </span>
                    </label>

                    <label className="rep-campo">
                        <span className="rep-campo__rotulo">
                            <Icono nombre="storefront" />
                            Sede operativa
                        </span>
                        <span className="rep-select">
                            <select value={sede} onChange={(e) => setSede(e.target.value)}>
                                {SEDES.map((s) => (
                                    <option key={s.valor} value={s.valor}>{s.etiqueta}</option>
                                ))}
                            </select>
                            <Icono nombre="expand_more" />
                        </span>
                    </label>

                </div>

                {/* Balance */}
                <section className="rep-seccion">
                    <div className="rep-seccion__cabecera">
                        <div className="rep-fila rep-fila--gap">
                            <div className="rep-icono-caja">
                                <Icono nombre="insights" />
                            </div>
                            <div>
                                <h2>Balance de facturación del periodo</h2>
                                <p>Consolidado financiero auditado en tiempo real</p>
                            </div>
                        </div>
                        <span className="rep-moneda">
                            <span className="rep-punto rep-punto--quieto" />
                            Moneda base: pesos colombianos (COP)
                        </span>
                    </div>

                    <div className="rep-metricas">
                        <article className="rep-metrica">
                            <div className="rep-metrica__arriba">
                                <span>Total facturado</span>
                                <div className="rep-metrica__icono rep-metrica__icono--primario"><Icono nombre="payments" /></div>
                            </div>
                            <div className="rep-metrica__cuerpo">
                                <strong className="rep-metrica__valor rep-texto-primario">{datos.vendido}</strong>
                                <span className="rep-tendencia">
                                    <Icono nombre="trending_up" />
                                    +18.4% vs mes anterior
                                </span>
                            </div>
                            <div className="rep-metrica__pie">
                                <span>Meta del periodo</span>
                                <b>107.1% alcanzada</b>
                            </div>
                        </article>

                        <article className="rep-metrica">
                            <div className="rep-metrica__arriba">
                                <span>Órdenes efectivas</span>
                                <div className="rep-metrica__icono rep-metrica__icono--secundario"><Icono nombre="receipt_long" /></div>
                            </div>
                            <div className="rep-metrica__cuerpo">
                                <strong className="rep-metrica__valor">{datos.ordenes}</strong>
                                <span className="rep-tendencia">
                                    <Icono nombre="check_circle" />
                                    100% liquidadas con éxito
                                </span>
                            </div>
                            <div className="rep-metrica__pie">
                                <span>Promedio diario</span>
                                <b>22.8 pedidos / día</b>
                            </div>
                        </article>

                        <article className="rep-metrica">
                            <div className="rep-metrica__arriba">
                                <span className="rep-texto-error">Ventas canceladas</span>
                                <div className="rep-metrica__icono rep-metrica__icono--error"><Icono nombre="cancel" /></div>
                            </div>
                            <div className="rep-metrica__cuerpo">
                                <div className="rep-fila rep-fila--base">
                                    <strong className="rep-metrica__valor rep-texto-error">14</strong>
                                    <span className="rep-texto-suave">anulaciones</span>
                                </div>
                                <span className="rep-tendencia rep-tendencia--neutra">
                                    <Icono nombre="error_outline" className="rep-texto-error" />
                                    2.0% tasa de cancelación
                                </span>
                            </div>
                            <div className="rep-metrica__pie">
                                <span>Monto no recaudado</span>
                                <b className="rep-texto-error rep-metrica__pie-error">$ 842.000 COP</b>
                            </div>
                        </article>
                    </div>

                    {/* Medios de pago */}
                    <div className="rep-tarjeta rep-pagos">
                        <div className="rep-pagos__texto">
                            <h3>
                                <Icono nombre="pie_chart" className="rep-texto-terciario" />
                                Participación por medio de pago
                            </h3>
                            <p>Distribución porcentual de los $ 42.850.000 COP recaudados en el punto de venta.</p>
                            <div className="rep-pagos__verif">
                                <Icono nombre="verified" className="rep-texto-secundario" />
                                Conciliación de caja al 100%
                            </div>
                        </div>

                        <Dona />

                        <div className="rep-pagos__lista">
                            {PAGOS.map((p) => (
                                <div key={p.id} className="rep-pago">
                                    <div className="rep-pago__fila">
                                        <span className="rep-fila rep-fila--gap-sm">
                                            <span className={`rep-leyenda rep-leyenda--${p.color}`} />
                                            <strong>{p.etiqueta}</strong>
                                        </span>
                                        <span className="rep-fila rep-fila--gap-sm">
                                            <span className="rep-texto-suave">{p.monto}</span>
                                            <b className={`rep-pct rep-pct--${p.color}`}>{p.pct.toFixed(1)}%</b>
                                        </span>
                                    </div>
                                    <div className="rep-barra">
                                        <div className={`rep-barra__relleno rep-barra__relleno--${p.color}`} style={{ width: `${p.pct}%` }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Rankings */}
                <div className="rep-rankings">
                    <section className="rep-seccion">
                        <div className="rep-seccion__cabecera">
                            <div className="rep-fila rep-fila--gap">
                                <div className="rep-icono-caja rep-icono-caja--solido">
                                    <Icono nombre="local_fire_department" />
                                </div>
                                <div>
                                    <h2>Platos más vendidos</h2>
                                    <p>Basado en volumen y facturación de órdenes liquidadas</p>
                                </div>
                            </div>
                            <div className="rep-segmentos" role="tablist" aria-label="Filtrar platos">
                                {FILTROS_PLATOS.map((f) => (
                                    <button
                                        key={f.id}
                                        type="button"
                                        role="tab"
                                        aria-selected={filtroPlatos === f.id}
                                        className={`rep-segmento ${filtroPlatos === f.id ? "rep-segmento--activo" : ""}`}
                                        onClick={() => setFiltroPlatos(f.id)}
                                    >
                                        {f.etiqueta}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="rep-tarjeta rep-tarjeta--tabla">
                            <div className="rep-tabla-envoltura">
                                <table className="rep-tabla">
                                    <thead>
                                        <tr>
                                            <th>Posición</th>
                                            <th>Plato &amp; categoría</th>
                                            <th className="rep-centro">Unidades</th>
                                            <th className="rep-derecha">Facturado (COP)</th>
                                            <th className="rep-centro">Aporte</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {platos.map((p) => (
                                            <tr key={p.pos}>
                                                <td><Posicion pos={p.pos} /></td>
                                                <td>
                                                    <div className="rep-fila rep-fila--gap">
                                                        <div className={`rep-plato-icono rep-plato-icono--${p.color}`}>
                                                            <Icono nombre={p.icono} />
                                                        </div>
                                                        <div className="rep-plato-texto">
                                                            <strong>{p.nombre}</strong>
                                                            <span>
                                                                <em className={`rep-chip rep-chip--${p.tipo === "pizzas" ? "primario" : "ok"}`}>{p.etiqueta}</em>
                                                                {p.detalle}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="rep-centro"><span className="rep-pildora">{p.unidades} uds</span></td>
                                                <td className={`rep-derecha rep-monto ${p.pos === 1 ? "rep-texto-primario" : ""}`}>{p.facturado}</td>
                                                <td>
                                                    <div className="rep-aporte">
                                                        <div className="rep-barra rep-barra--corta">
                                                            <div className={`rep-barra__relleno rep-barra__relleno--${p.color}`} style={{ width: `${p.barra}%` }} />
                                                        </div>
                                                        <b>{p.pct.toFixed(1)}%</b>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <div className="rep-tarjeta__pie">
                                <span>Mostrando top 5 de 38 productos</span>
                                <button type="button" className="rep-enlace">
                                    Ver reporte completo
                                    <Icono nombre="arrow_forward" />
                                </button>
                            </div>
                        </div>
                    </section>

                    <section className="rep-seccion">
                        <div className="rep-seccion__cabecera">
                            <div className="rep-fila rep-fila--gap">
                                <div className="rep-icono-caja rep-icono-caja--solido">
                                    <Icono nombre="loyalty" />
                                </div>
                                <div>
                                    <h2>Clientes más frecuentes</h2>
                                    <p>Top 5 laboyanos con mayor recurrencia y fidelidad</p>
                                </div>
                            </div>
                            <span className="rep-chip rep-chip--insignia">
                                <Icono nombre="star" />
                                Top 5 del mes
                            </span>
                        </div>

                        <div className="rep-tarjeta rep-tarjeta--tabla">
                            <div className="rep-tabla-envoltura">
                                <table className="rep-tabla">
                                    <thead>
                                        <tr>
                                            <th>Posición</th>
                                            <th>Cliente &amp; contacto</th>
                                            <th className="rep-centro">Pedidos</th>
                                            <th className="rep-derecha">Consumo (COP)</th>
                                            <th className="rep-centro">Categoría</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {CLIENTES.map((c) => (
                                            <tr key={c.pos}>
                                                <td><Posicion pos={c.pos} /></td>
                                                <td>
                                                    <div className="rep-fila rep-fila--gap">
                                                        <div className={`rep-avatar rep-avatar--${c.color}`}>{iniciales(c.nombre)}</div>
                                                        <div className="rep-plato-texto">
                                                            <strong>{c.nombre}</strong>
                                                            <span>{c.telefono}</span>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="rep-centro"><span className="rep-pildora">{c.pedidos} pedidos</span></td>
                                                <td className={`rep-derecha rep-monto ${c.pos === 1 ? "rep-texto-primario" : ""}`}>{c.consumo}</td>
                                                <td className="rep-centro"><span className={`rep-nivel rep-nivel--${c.nivel}`}>{c.categoria}</span></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <div className="rep-tarjeta__pie">
                                <span>Mostrando top 5 clientes fidelizados</span>
                                <button type="button" className="rep-enlace">
                                    Ver todos los clientes
                                    <Icono nombre="arrow_forward" />
                                </button>
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </section>
    );
};

export default Reportes;
