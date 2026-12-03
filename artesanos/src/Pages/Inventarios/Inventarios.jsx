import { useState } from "react";
import "material-symbols/outlined.css";
import "./Inventarios.css";

// Plantilla visual: datos de ejemplo, sin lógica de negocio ni backend.

const SEDES = [
    { valor: "florencia", etiqueta: "Sede Florencia — Horno Principal" },
    { valor: "pitalito-centro", etiqueta: "Sede Pitalito — Centro Histórico" },
    { valor: "pitalito-valle", etiqueta: "Sede Pitalito — Valle Laboyano" },
];

const TIPOS = [
    { valor: "diario", etiqueta: "Diario / Cierre de Turno" },
    { valor: "semanal", etiqueta: "Semanal de Insumos & Cava" },
    { valor: "mensual", etiqueta: "Mensual General Consolidado" },
    { valor: "mermas", etiqueta: "Mermas y Ajustes de Masa" },
];

const ESTADOS = {
    cuadrado: { etiqueta: "Cuadrado / Aprobado", clase: "ok" },
    pendiente: { etiqueta: "Pendiente de Revisión", clase: "pendiente" },
    diferencias: { etiqueta: "Con Diferencias / Ajustado", clase: "error" },
};

const ESTADO_INSUMO = {
    conforme: { etiqueta: "Conforme", icono: "check", clase: "ok" },
    agotarse: { etiqueta: "Por agotarse", icono: "trending_down", clase: "pendiente" },
    merma: { etiqueta: "Merma / Dañado", icono: "delete", clase: "error" },
    vencer: { etiqueta: "Próximo a vencer", icono: "event_busy", clase: "pendiente" },
};

const AUDITORIAS = [
    {
        id: 1,
        acta: "FL-892",
        sede: "florencia",
        sedeNombre: "Sede Florencia — Horno Principal",
        tipo: "diario",
        tipoNombre: "Cierre de Turno Noche",
        estado: "cuadrado",
        fecha: "2026-12-02",
        fechaTexto: "Hoy, 2 dic 2026 • 23:15",
        responsable: "Carlos Gómez",
        cargo: "Maestro Pizzero",
        icono: "local_fire_department",
        color: "primario",
        resumen: { icono: "inventory_2", texto: "5 insumos clave auditados" },
        subtitulo: "Desglose físico de materiales & insumos",
        descripcion: "Conteo realizado al finalizar el servicio con pesaje certificado en báscula digital de cocina.",
        chip: { texto: "Sin diferencias de peso", clase: "ok" },
        validado: "Sofía Andrade (Admin Central) el 02/12/2026 23:40",
        items: [
            { nombre: "Queso Mozzarella Campesino", detalle: "Lácteos del Caquetá • Bloque hilado", icono: "nutrition", unidad: "Kg", cantidad: "32.40", observacion: "Lote fresco mantenido a 4°C en nevera de línea. Textura y humedad conformes.", estado: "conforme" },
            { nombre: "Harina de Trigo Masa Madre W300", detalle: "Molino La Toscana • Alta fuerza", icono: "grain", unidad: "Bultos 50kg", cantidad: "4.50", observacion: "Almacenado en silo seco ventilado, pallets elevados a 15cm del piso.", estado: "conforme" },
            { nombre: "Tomate San Marzano Artesanal", detalle: "Pomodoro pelado macerado a mano", icono: "soup_kitchen", unidad: "Litros", cantidad: "18.00", observacion: "Acidez balanceada (pH 4.3), sellado al vacío en cubetas sanitarias.", estado: "conforme" },
            { nombre: "Jamón Serrano Reserva", detalle: "Curado 12 meses • Tajado fino", icono: "restaurant", unidad: "Kg", cantidad: "6.80", observacion: "Empacado al vacío. Temperatura 2°C. Grasa entreverada óptima.", estado: "conforme" },
            { nombre: "Cajas Pizza 35cm Kraft Laboyana", detalle: "Cartón microcorrugado impreso", icono: "inventory", unidad: "Unidades", cantidad: "320", observacion: "Paquetes de 50 sellados, estiba seca en bodega B.", estado: "conforme" },
        ],
    },
    {
        id: 2,
        acta: "PC-441",
        sede: "pitalito-centro",
        sedeNombre: "Sede Pitalito — Centro Histórico",
        tipo: "semanal",
        tipoNombre: "Semanal Insumos & Cava",
        estado: "pendiente",
        fecha: "2026-12-01",
        fechaTexto: "Ayer, 1 dic 2026 • 18:30",
        responsable: "Valentina Rojas",
        cargo: "Administradora Sede",
        icono: "date_range",
        color: "terciario",
        resumen: { icono: "priority_high", texto: "Requiere aprobación de masa madre", alerta: "terciario" },
        subtitulo: "Auditoría semanal de stocks & fermentación",
        descripcion: "Revisión de existencias en frío y cálculo de reaprovisionamiento para fin de semana.",
        aprobar: true,
        items: [
            { nombre: "Queso Mozzarella Campesino", detalle: "Lácteos del Caquetá", icono: "nutrition", unidad: "Kg", cantidad: "9.50", tono: "alerta", observacion: "Consumo acelerado por promoción jueves de masa madre. Se requiere pedido urgente.", estado: "agotarse" },
            { nombre: "Harina de Trigo Masa Madre W300", detalle: "Molino La Toscana", icono: "grain", unidad: "Bultos 50kg", cantidad: "7.00", observacion: "Inventario estable para 12 días de producción regular de bollos de masa.", estado: "conforme" },
            { nombre: "Cajas Pizza 35cm Kraft Laboyana", detalle: "Diseño Tradición Huila", icono: "inventory", unidad: "Unidades", cantidad: "510", observacion: "Excelente condición. Stock suficiente para dos semanas completas.", estado: "conforme" },
        ],
    },
    {
        id: 3,
        acta: "PV-109",
        sede: "pitalito-valle",
        sedeNombre: "Sede Pitalito — Valle Laboyano",
        tipo: "mermas",
        tipoNombre: "Mermas y Ajustes de Producción",
        estado: "diferencias",
        fecha: "2026-11-30",
        fechaTexto: "30 nov 2026 • 15:45",
        responsable: "Nicolás Pérez",
        cargo: "Jefe de Cocina",
        icono: "balance",
        color: "error",
        resumen: { icono: "report_problem", texto: "Merma reportada en cámara de fermentación", alerta: "error" },
        subtitulo: "Auditoría extraordinaria de descarte y calibración",
        descripcion: "Registro por falla térmica temporal en cámara de maduración lenta (48h).",
        subtituloColor: "error",
        chip: { texto: "Ajuste contable aplicado", clase: "error" },
        items: [
            { nombre: "Bollos de Masa Madre Fermentada (280g)", detalle: "Receta tradicional laboyana", icono: "bakery_dining", unidad: "Unidades", cantidad: "24 descartados", tono: "error", observacion: "Sobre-fermentación ácida debido a apagón eléctrico de 3 horas en la noche.", estado: "merma" },
            { nombre: "Tomate San Marzano Artesanal", detalle: "Lote #TM-08", icono: "soup_kitchen", unidad: "Litros", cantidad: "4.00", tono: "alerta", observacion: "Fecha límite recomendada para hoy. Se priorizó su uso para preparación de bases.", estado: "vencer" },
        ],
    },
    {
        id: 4,
        acta: "FL-M04",
        sede: "florencia",
        sedeNombre: "Sede Florencia — Horno Principal",
        tipo: "mensual",
        tipoNombre: "Mensual General Consolidado",
        estado: "cuadrado",
        fecha: "2026-10-31",
        fechaTexto: "31 oct 2026 • 22:00",
        responsable: "Sofía Andrade",
        cargo: "Admin Auditor Central",
        icono: "assessment",
        color: "primario",
        resumen: { icono: "verified", texto: "Auditoría general de cierre de mes" },
        subtitulo: "Balance físico integral mensual",
        descripcion: "Conteo cruzado con órdenes de proveedores locales de Florencia y Pitalito.",
        chip: { texto: "Auditoría certificada", clase: "ok" },
        items: [
            { nombre: "Harina de Trigo Masa Madre W300", detalle: "Molino La Toscana", icono: "grain", unidad: "Bultos 50kg", cantidad: "12.00", observacion: "Humedad de grano bajo norma técnica (13.2%). Estibas en bodega principal.", estado: "conforme" },
            { nombre: "Cajas Pizza 35cm Kraft Laboyana", detalle: "Embalaje biodegradable", icono: "inventory", unidad: "Unidades", cantidad: "1.250", observacion: "Sin deformaciones ni humedad ambiental. Conteo 100% exacto contra kardex.", estado: "conforme" },
        ],
    },
];

const quitarTildes = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

const Icono = ({ nombre, className = "" }) => (
    <span className={`material-symbols-outlined ${className}`} aria-hidden="true">
        {nombre}
    </span>
);

/* ---------- Tarjeta de auditoría ---------- */
const TarjetaAuditoria = ({ a, abierta, onAlternar }) => {
    const estado = ESTADOS[a.estado];

    return (
        <article className="inv-card">
            <div className="inv-card__resumen" onClick={onAlternar} role="button" tabIndex={0} aria-expanded={abierta}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onAlternar())}>
                <div className="inv-card__identidad">
                    <div className={`inv-avatar inv-avatar--${a.color}`}>
                        <Icono nombre={a.icono} />
                    </div>
                    <div className="inv-card__textos">
                        <div className="inv-fila inv-fila--envolver">
                            <strong className="inv-card__titulo">{a.sedeNombre}</strong>
                            <span className={`inv-estado inv-estado--${estado.clase}`}>
                                <span />
                                {estado.etiqueta}
                            </span>
                            <span className="inv-etiqueta">{a.tipoNombre}</span>
                        </div>
                        <div className="inv-meta">
                            <span><Icono nombre="schedule" />{a.fechaTexto}</span>
                            <span>
                                <Icono nombre="person" />
                                {a.responsable} <em>({a.cargo})</em>
                            </span>
                            <span className={a.resumen.alerta ? `inv-meta__alerta inv-meta__alerta--${a.resumen.alerta}` : ""}>
                                <Icono nombre={a.resumen.icono} />
                                {a.resumen.texto}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="inv-card__acciones">
                    <span className="inv-acta">Acta #{a.acta}</span>
                    <span className="inv-btn-detalle">
                        {abierta ? "Ocultar detalle" : "Ver detalle completo"}
                        <Icono nombre="expand_more" className={abierta ? "inv-girado" : ""} />
                    </span>
                </div>
            </div>

            {abierta && (
                <div className="inv-detalle">
                    <div className="inv-detalle__cabecera">
                        <div>
                            <p className={`inv-detalle__titulo inv-detalle__titulo--${a.subtituloColor || (a.color === "terciario" ? "terciario" : "primario")}`}>
                                {a.subtitulo}
                            </p>
                            <p className="inv-detalle__desc">{a.descripcion}</p>
                        </div>
                        {a.chip && <span className={`inv-chip inv-chip--${a.chip.clase}`}>{a.chip.texto}</span>}
                        {a.aprobar && (
                            <button type="button" className="inv-btn inv-btn--secundario">
                                <Icono nombre="check_circle" />
                                Aprobar conteo ahora
                            </button>
                        )}
                    </div>

                    <div className="inv-tabla-envoltura">
                        <table className="inv-tabla">
                            <thead>
                                <tr>
                                    <th>Producto / insumo</th>
                                    <th className="inv-centro">Unidad</th>
                                    <th className="inv-derecha">Cantidad física</th>
                                    <th>Observación técnica</th>
                                    <th className="inv-centro">Estado del insumo</th>
                                </tr>
                            </thead>
                            <tbody>
                                {a.items.map((it) => {
                                    const e = ESTADO_INSUMO[it.estado];
                                    return (
                                        <tr key={it.nombre}>
                                            <td>
                                                <div className="inv-fila inv-fila--gap">
                                                    <div className="inv-insumo-icono"><Icono nombre={it.icono} /></div>
                                                    <div>
                                                        <strong>{it.nombre}</strong>
                                                        <span>{it.detalle}</span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="inv-centro inv-unidad">{it.unidad}</td>
                                            <td className="inv-derecha">
                                                <span className={`inv-cantidad ${it.tono ? `inv-cantidad--${it.tono}` : ""}`}>{it.cantidad}</span>
                                            </td>
                                            <td className="inv-observacion">{it.observacion}</td>
                                            <td className="inv-centro">
                                                <span className={`inv-chip inv-chip--${e.clase}`}>
                                                    <Icono nombre={e.icono} />
                                                    {e.etiqueta}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {a.validado && (
                        <div className="inv-detalle__pie">
                            <span>
                                <Icono nombre="verified_user" className="inv-texto-secundario" />
                                Validado por: <strong>{a.validado}</strong>
                            </span>
                            <button type="button" className="inv-btn inv-btn--suave">
                                <Icono nombre="print" />
                                Imprimir comprobante físico
                            </button>
                        </div>
                    )}
                </div>
            )}
        </article>
    );
};

/* ---------- Página ---------- */
const Inventarios = () => {
    const [busqueda, setBusqueda] = useState("");
    const [sede, setSede] = useState("todas");
    const [tipo, setTipo] = useState("todos");
    const [estado, setEstado] = useState("todos");
    const [fecha, setFecha] = useState("");
    const [abiertas, setAbiertas] = useState([]);

    const q = quitarTildes(busqueda.trim());
    const visibles = AUDITORIAS.filter((a) => {
        const texto = quitarTildes(
            [a.sedeNombre, a.acta, a.responsable, a.tipoNombre, ...a.items.map((i) => i.nombre)].join(" ")
        );
        return (
            (!q || texto.includes(q)) &&
            (sede === "todas" || a.sede === sede) &&
            (tipo === "todos" || a.tipo === tipo) &&
            (estado === "todos" || a.estado === estado) &&
            (!fecha || a.fecha === fecha)
        );
    });

    const alternar = (id) => setAbiertas((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

    const restablecer = () => {
        setBusqueda("");
        setSede("todas");
        setTipo("todos");
        setEstado("todos");
        setFecha("");
    };

    return (
        <section className="inv-pagina">
            {/* Encabezado */}
            <div className="inv-encabezado">
                <h1>Inventarios por sede</h1>
                <p>
                    Consulta consolidada de existencias físicas, balance de masa madre y auditorías de mermas registradas por los
                    jefes de horno en Huila y Caquetá.
                </p>
            </div>

            {/* Indicadores */}
            <div className="inv-stats">
                <div className="inv-stat">
                    <div className="inv-stat__burbuja inv-stat__burbuja--primario" aria-hidden="true" />
                    <div className="inv-stat__arriba">
                        <span>Total sedes activas</span>
                        <div className="inv-stat__icono"><Icono nombre="storefront" /></div>
                    </div>
                    <div className="inv-stat__valor">
                        <strong>3 sedes</strong>
                        <em className="inv-texto-secundario"><i /> 100% en línea</em>
                    </div>
                    <p>Florencia, Pitalito Centro &amp; Valle Laboyano</p>
                </div>

                <div className="inv-stat">
                    <div className="inv-stat__burbuja inv-stat__burbuja--secundario" aria-hidden="true" />
                    <div className="inv-stat__arriba">
                        <span>Cuadrados &amp; aprobados</span>
                        <div className="inv-stat__icono inv-stat__icono--ok"><Icono nombre="check_circle" /></div>
                    </div>
                    <div className="inv-stat__valor">
                        <strong className="inv-texto-secundario">18</strong>
                        <small>de 21 conteos</small>
                    </div>
                    <p>85.7% conformidad semana en curso</p>
                </div>

                <div className="inv-stat">
                    <div className="inv-stat__burbuja inv-stat__burbuja--terciario" aria-hidden="true" />
                    <div className="inv-stat__arriba">
                        <span>Pendientes de revisión</span>
                        <div className="inv-stat__icono inv-stat__icono--terciario"><Icono nombre="pending_actions" /></div>
                    </div>
                    <div className="inv-stat__valor">
                        <strong className="inv-texto-terciario">2</strong>
                        <b className="inv-chip inv-chip--neutro">Turno nocturno</b>
                    </div>
                    <p>Pitalito Centro y Florencia Horno #1</p>
                </div>
            </div>

            {/* Filtros */}
            <div className="inv-filtros">
                <div className="inv-filtros__fila">
                    <div className="inv-buscador">
                        <Icono nombre="search" />
                        <input
                            type="text"
                            value={busqueda}
                            onChange={(e) => setBusqueda(e.target.value)}
                            placeholder="Buscar por insumo (ej. Harina, Queso), sede, responsable o código de acta..."
                            aria-label="Buscar auditorías"
                        />
                        {busqueda && (
                            <button type="button" className="inv-buscador__limpiar" onClick={() => setBusqueda("")} aria-label="Limpiar búsqueda">
                                <Icono nombre="close" />
                            </button>
                        )}
                    </div>
                    <div className="inv-fila inv-fila--gap-sm">
                        <span className="inv-rotulo">Mostrando:</span>
                        <span className="inv-chip inv-chip--contador">
                            {visibles.length} {visibles.length === 1 ? "auditoría" : "auditorías"}
                        </span>
                    </div>
                </div>

                <div className="inv-filtros__selects">
                    <label className="inv-campo">
                        <span className="inv-campo__rotulo"><Icono nombre="location_on" />Sede regional</span>
                        <select value={sede} onChange={(e) => setSede(e.target.value)}>
                            <option value="todas">Todas las sedes (Región Sur)</option>
                            {SEDES.map((s) => (
                                <option key={s.valor} value={s.valor}>{s.etiqueta}</option>
                            ))}
                        </select>
                    </label>
                    <label className="inv-campo">
                        <span className="inv-campo__rotulo"><Icono nombre="category" />Tipo de inventario</span>
                        <select value={tipo} onChange={(e) => setTipo(e.target.value)}>
                            <option value="todos">Todos los tipos de conteo</option>
                            {TIPOS.map((t) => (
                                <option key={t.valor} value={t.valor}>{t.etiqueta}</option>
                            ))}
                        </select>
                    </label>
                    <label className="inv-campo">
                        <span className="inv-campo__rotulo"><Icono nombre="verified" />Estado general</span>
                        <select value={estado} onChange={(e) => setEstado(e.target.value)}>
                            <option value="todos">Todos los estados</option>
                            <option value="cuadrado">Cuadrado / Aprobado</option>
                            <option value="pendiente">Pendiente de Revisión</option>
                            <option value="diferencias">Con Diferencias / Ajustado</option>
                        </select>
                    </label>
                    <div className="inv-campo">
                        <span className="inv-campo__rotulo"><Icono nombre="calendar_today" />Fecha de conteo</span>
                        <div className="inv-fila inv-fila--gap-sm">
                            <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} aria-label="Fecha de conteo" />
                            <button type="button" className="inv-btn-icono" onClick={restablecer} title="Limpiar filtros" aria-label="Limpiar filtros">
                                <Icono nombre="restart_alt" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Listado */}
            <div className="inv-listado">
                <div className="inv-listado__cabecera">
                    <h2>
                        <span className="inv-punto" />
                        Auditorías registradas
                    </h2>
                    <div className="inv-fila inv-fila--gap-sm">
                        <button type="button" className="inv-enlace" onClick={() => setAbiertas([])}>
                            <Icono nombre="unfold_less" />
                            Contraer todos
                        </button>
                        <span className="inv-separador">|</span>
                        <button type="button" className="inv-enlace" onClick={() => setAbiertas(AUDITORIAS.map((a) => a.id))}>
                            <Icono nombre="unfold_more" />
                            Expandir todos
                        </button>
                    </div>
                </div>

                {visibles.length === 0 ? (
                    <div className="inv-vacio">
                        <div className="inv-vacio__icono"><Icono nombre="inventory_2" /></div>
                        <h3>No se encontraron inventarios</h3>
                        <p>No hay registros que coincidan con los filtros de sede, tipo de auditoría o término de búsqueda ingresado.</p>
                        <button type="button" className="inv-btn inv-btn--primario" onClick={restablecer}>
                            Restablecer todos los filtros
                        </button>
                    </div>
                ) : (
                    <div className="inv-stream">
                        {visibles.map((a) => (
                            <TarjetaAuditoria key={a.id} a={a} abierta={abiertas.includes(a.id)} onAlternar={() => alternar(a.id)} />
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
};

export default Inventarios;
