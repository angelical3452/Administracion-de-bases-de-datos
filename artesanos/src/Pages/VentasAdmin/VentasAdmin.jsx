import React, { useState, useEffect, useMemo } from 'react';
import 'material-symbols/outlined.css';
import './VentasAdmin.css';

// Datos de prueba mientras conectas tu backend
const MOCK_VENTAS = [
    {
        id: 1,
        factura: 'V-034',
        orden: '104',
        sede: 'florencia',
        sedeNombre: 'Florencia',
        cajero: 'Mateo Ortiz',
        cajeroRol: 'Caja Principal',
        cajeroAvatarBg: 'avatar-primary-soft',
        cliente: 'Carlos Mario Restrepo',
        fechaTexto: 'Hoy, 08:42 PM',
        periodo: 'today',
        metodoPago: 'nequi',
        metodoTexto: 'Nequi (Ref: M-8921)',
        monto: 74000,
        estado: 'cobrada',
        detalleItems: '2x Pizza Artesana Campesina Personal + Bebida de Panela',
    },
    {
        id: 2,
        factura: 'V-033',
        orden: '103',
        sede: 'pitalito',
        sedeNombre: 'Pitalito',
        cajero: 'Andrés Medina',
        cajeroRol: 'Cajero Turno Tarde',
        cajeroAvatarBg: 'avatar-secondary-soft',
        cliente: 'Lucía Fernanda Tovar',
        fechaTexto: 'Hoy, 08:15 PM',
        periodo: 'today',
        metodoPago: 'efectivo',
        metodoTexto: 'Efectivo (Gaveta #1)',
        monto: 115000,
        estado: 'cobrada',
        detalleItems: '1x Pizza Familiar Fogón Huilense + 1x Porción Pan de Ajo + 2x Jugo Mora Silvestre',
    },
    {
        id: 3,
        factura: 'V-032',
        orden: '102',
        sede: 'pitalito',
        sedeNombre: 'Pitalito',
        cajero: 'Camila Vargas',
        cajeroRol: 'Caja Auxiliar',
        cajeroAvatarBg: 'avatar-tertiary-soft',
        cliente: 'Hernando Quintero',
        fechaTexto: 'Hoy, 07:50 PM',
        periodo: 'today',
        metodoPago: 'tarjeta',
        metodoTexto: 'Tarjeta Débito (Datáfono)',
        monto: 52000,
        estado: 'cobrada',
        detalleItems: '1x Pizza Mediana Hawaiana Artesanal + 1x Limonada de Coco',
    },
    {
        id: 4,
        factura: 'V-031',
        orden: '101',
        sede: 'florencia',
        sedeNombre: 'Florencia',
        cajero: 'Sofía Andrade',
        cajeroRol: 'Admin / General',
        cajeroAvatarBg: 'avatar-primary-soft',
        cliente: 'Valentina Gómez',
        fechaTexto: 'Hoy, 07:18 PM',
        periodo: 'today',
        metodoPago: 'nequi',
        metodoTexto: 'Nequi (Ref: M-8894)',
        monto: 89000,
        estado: 'revision',
        detalleItems: '1x Pizza Familiar Carnes Maduradas + 2x Gaseosa 1.5L',
    },
    {
        id: 5,
        factura: 'V-030',
        orden: '100',
        sede: 'pitalito',
        sedeNombre: 'Pitalito',
        cajero: 'Andrés Medina',
        cajeroRol: 'Cajero Turno Tarde',
        cajeroAvatarBg: 'avatar-secondary-soft',
        cliente: 'Jorge Eliécer Díaz',
        fechaTexto: 'Ayer, 09:10 PM',
        periodo: 'yesterday',
        metodoPago: 'efectivo',
        metodoTexto: 'Efectivo (Gaveta #1)',
        monto: 46000,
        estado: 'anulada',
        detalleItems: '1x Pizza Mediana Pollo con Champiñones (Nota Crédito por cambio de orden)',
    },
];

// Formateador de moneda COP
const formatearCOP = (valor = 0) => {
    return new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP',
        maximumFractionDigits: 0,
    }).format(valor);
};

// Obtener iniciales del cajero
const obtenerIniciales = (nombre = '') => {
    const partes = nombre.trim().split(/\s+/);
    if (!partes[0]) return '??';
    if (partes.length === 1) return partes[0].substring(0, 2).toUpperCase();
    return (partes[0][0] + partes[1][0]).toUpperCase();
};

const VentasAdmin = ({
    onFetchVentas,
    onVerDetalleVenta,
    onVerProtocolo,
    onRangoPersonalizado,
}) => {
    const [ventas, setVentas] = useState([]);
    const [cargando, setCargando] = useState(true);

    // Filtros interactivos
    const [sedeActiva, setSedeActiva] = useState('all'); // 'all' | 'florencia' | 'pitalito'
    const [busqueda, setBusqueda] = useState('');
    const [periodoActivo, setPeriodoActivo] = useState('today'); // 'today' | 'yesterday' | 'week' | 'custom'
    const [filtroPago, setFiltroPago] = useState('all'); // 'all' | 'efectivo' | 'nequi' | 'tarjeta'
    const [filtroEstado, setFiltroEstado] = useState('all'); // 'all' | 'cobrada' | 'revision' | 'anulada'
    const [filtroCajero, setFiltroCajero] = useState('all');

    // =========================================================================
    // PUNTO DE CONEXIÓN AL BACKEND (AUTOCOMPLETADO)
    // =========================================================================
    useEffect(() => {
        let montado = true;

        const cargarVentas = async () => {
            setCargando(true);
            try {
                /*
                // Cuando tengas tu API lista, reemplaza o pasa `onFetchVentas`:
                // const data = await obtenerVentasDesdeApi({ sede: sedeActiva, periodo: periodoActivo });
                */
                const data =
                    typeof onFetchVentas === 'function'
                        ? await onFetchVentas({ sede: sedeActiva, periodo: periodoActivo })
                        : MOCK_VENTAS;

                if (montado && Array.isArray(data)) {
                    setVentas(data);
                }
            } catch (error) {
                console.error('Error al cargar el registro de ventas:', error);
            } finally {
                if (montado) setCargando(false);
            }
        };

        cargarVentas();
        return () => {
            montado = false;
        };
    }, [onFetchVentas, sedeActiva, periodoActivo]);

    // Listado dinámico de cajeros disponibles según los datos cargados
    const cajerosDisponibles = useMemo(() => {
        const nombres = new Set(ventas.map((v) => v.cajero).filter(Boolean));
        return Array.from(nombres);
    }, [ventas]);

    // Filtrado combinado en frontend
    const ventasFiltradas = useMemo(() => {
        const termino = busqueda.toLowerCase().trim();

        return ventas.filter((venta) => {
            const coincideSede =
                sedeActiva === 'all' || venta.sede?.toLowerCase() === sedeActiva;

            const coincidePeriodo =
                periodoActivo === 'week' ||
                periodoActivo === 'custom' ||
                !venta.periodo ||
                venta.periodo === periodoActivo;

            const coincidePago =
                filtroPago === 'all' || venta.metodoPago?.toLowerCase() === filtroPago;

            const coincideEstado =
                filtroEstado === 'all' || venta.estado?.toLowerCase() === filtroEstado;

            const coincideCajero =
                filtroCajero === 'all' || venta.cajero === filtroCajero;

            const coincideBusqueda =
                !termino ||
                venta.factura?.toLowerCase().includes(termino) ||
                venta.orden?.toString().toLowerCase().includes(termino) ||
                venta.cliente?.toLowerCase().includes(termino);

            return (
                coincideSede &&
                coincidePeriodo &&
                coincidePago &&
                coincideEstado &&
                coincideCajero &&
                coincideBusqueda
            );
        });
    }, [ventas, sedeActiva, periodoActivo, filtroPago, filtroEstado, filtroCajero, busqueda]);

    // KPIs calculados dinámicamente desde las ventas filtradas
    const resumenKPI = useMemo(() => {
        let totalRecaudado = 0;
        let cobradas = 0;
        let enRevision = 0;
        let anuladas = 0;

        ventasFiltradas.forEach((v) => {
            const est = v.estado?.toLowerCase();
            if (est === 'cobrada') {
                totalRecaudado += Number(v.monto || 0);
                cobradas += 1;
            } else if (est === 'revision') {
                enRevision += 1;
            } else if (est === 'anulada') {
                anuladas += 1;
            }
        });

        return {
            totalRecaudado,
            totalComprobantes: ventasFiltradas.length,
            cobradas,
            enRevision,
            anuladas,
        };
    }, [ventasFiltradas]);

    // Helpers de presentación por método de pago y estado
    const getIconoPago = (metodo) => {
        switch (metodo?.toLowerCase()) {
            case 'nequi':
                return 'phone_android';
            case 'efectivo':
                return 'attach_money';
            case 'tarjeta':
                return 'credit_card';
            default:
                return 'payments';
        }
    };

    const getClasePago = (metodo) => {
        switch (metodo?.toLowerCase()) {
            case 'nequi':
                return 'badge-payment-nequi';
            case 'efectivo':
                return 'badge-payment-efectivo';
            default:
                return 'badge-payment-tarjeta';
        }
    };

    const getInfoEstado = (estado) => {
        switch (estado?.toLowerCase()) {
            case 'cobrada':
                return { texto: 'Cobrada', icono: 'check_circle', clase: 'status-cobrada' };
            case 'revision':
                return { texto: 'En Revisión', icono: 'pending', clase: 'status-revision' };
            case 'anulada':
                return { texto: 'Anulada', icono: 'cancel', clase: 'status-anulada' };
            default:
                return { texto: estado || 'N/A', icono: 'info', clase: 'status-revision' };
        }
    };

    return (
        <main className="apv-main">
            <div className="apv-container">
                {/* Encabezado Ejecutivo */}
                <div className="apv-header-card">
                    <div className="apv-header-text">
                        <h1 className="apv-title">Registro &amp; Auditoría de Ventas</h1>
                        <p className="apv-subtitle">
                            Supervisión directa de cobros, arqueos por cajero de turno y emisión de
                            comprobantes en los hornos de Pitalito y Florencia.
                        </p>
                    </div>
                </div>

                {/* Selector de Sedes */}
                <div className="apv-sede-bar">
                    <div className="apv-sede-group">
                        <button
                            type="button"
                            className={`apv-sede-pill ${sedeActiva === 'all' ? 'active' : ''}`}
                            onClick={() => setSedeActiva('all')}
                        >
                            <span className="material-symbols-outlined icon-16">storefront</span>
                            <span>Todas las Sedes (Consolidado)</span>
                        </button>

                        <button
                            type="button"
                            className={`apv-sede-pill ${sedeActiva === 'florencia' ? 'active' : ''}`}
                            onClick={() => setSedeActiva('florencia')}
                        >
                            <span className="material-symbols-outlined icon-16">location_on</span>
                            <span>Sede Florencia (Caquetá)</span>
                        </button>

                        <button
                            type="button"
                            className={`apv-sede-pill ${sedeActiva === 'pitalito' ? 'active highlight' : ''}`}
                            onClick={() => setSedeActiva('pitalito')}
                        >
                            <span className="material-symbols-outlined icon-16">local_fire_department</span>
                            <span>Sede Pitalito (Fogón Matriz)</span>
                        </button>
                    </div>
                </div>

                {/* Cuadrícula de Métricas Ejecutivas (KPIs) */}
                <div className="apv-kpi-grid">
                    <div className="apv-kpi-card">
                        <div className="apv-kpi-decor" />
                        <div className="apv-kpi-top">
                            <span className="apv-kpi-label">Total Recaudado</span>
                            <div className="apv-kpi-icon primary">
                                <span className="material-symbols-outlined icon-20">payments</span>
                            </div>
                        </div>
                        <div className="apv-kpi-body">
                            <p className="apv-kpi-value primary">
                                {formatearCOP(resumenKPI.totalRecaudado)}
                            </p>
                        </div>
                        <p className="apv-kpi-foot">Calculado sobre ventas netas confirmadas</p>
                    </div>

                    <div className="apv-kpi-card">
                        <div className="apv-kpi-top">
                            <span className="apv-kpi-label">Comprobantes Emitidos</span>
                            <div className="apv-kpi-icon secondary">
                                <span className="material-symbols-outlined icon-20">receipt</span>
                            </div>
                        </div>
                        <div className="apv-kpi-body">
                            <p className="apv-kpi-value">{resumenKPI.totalComprobantes}</p>
                            <div className="apv-kpi-breakdown">
                                <span className="apv-dot bg-secondary" />
                                <span>
                                    {resumenKPI.cobradas} Cobradas • {resumenKPI.enRevision} En Revisión •{' '}
                                    {resumenKPI.anuladas} Anulada{resumenKPI.anuladas === 1 ? '' : 's'}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tarjeta Guía Diaria / Consejo de Trazabilidad */}
                <div className="apv-tip-banner">
                    <div className="apv-mascot-box">
                        <div className="apv-mascot-frame">
                            <img
                                src="https://lh3.googleusercontent.com/aida-public/AB6AXuBYnkFm0FLrgfFW47uEs0s5iqqyYgiBjDLsmZro6-70dnhilsBQaFtdr91RtseQ_CdJoVQZHDNOsbUAZF5DvYi6eGpR4-OswYVM5m-fvujSQdcPNn6TyxylxDdStaUgQbcc6HqDljQZB9m5eI9DzIHe_B7I0PIkOUSMpjAsAj4XAhOgowF5MNEAWXDAEKPDdvNEd9qTivs83bgnPmATZSiUkwg9nbb5xbdb-eUCFJH1Xv6CrqMWCzSg"
                                alt="Chef Artesano Laboyano"
                                className="apv-mascot-img"
                            />
                        </div>
                        <span className="apv-mascot-badge">Guía Diaria</span>
                    </div>

                    <div className="apv-tip-content">
                        <div className="apv-tip-tags">
                            <span className="apv-tip-pill">Consejo de Trazabilidad Laboyana</span>
                            <span className="apv-tip-sub">Arqueo continuo por turnos</span>
                        </div>
                        <h3 className="apv-tip-quote">
                            &ldquo;¡Masa reposada y cuentas al centavo! Cuida cada comprobante de Nequi y el
                            efectivo en gaveta.&rdquo;
                        </h3>
                        <p className="apv-tip-desc">
                            Cada venta registrada lleva la firma del cajero de turno. Recuerda conciliar las
                            transferencias digitales verificando el número M-xxxx de Nequi en pantalla antes
                            de validar la entrega de pedidos para llevar o domicilio.
                        </p>
                    </div>

                    <div className="apv-tip-action">
                        <button
                            type="button"
                            className="apv-protocol-btn"
                            onClick={() => onVerProtocolo && onVerProtocolo()}
                        >
                            <span className="material-symbols-outlined icon-18">verified</span>
                            <span>Protocolo de Caja</span>
                        </button>
                    </div>
                </div>

                {/* Panel de Búsqueda y Filtros Avanzados */}
                <div className="apv-filters-card">
                    <div className="apv-filters-top">
                        <div className="apv-search-wrap">
                            <span className="material-symbols-outlined apv-search-icon">search</span>
                            <input
                                type="text"
                                className="apv-search-input"
                                placeholder="Buscar por N° Factura (#V-034), Orden #, o Cliente..."
                                value={busqueda}
                                onChange={(e) => setBusqueda(e.target.value)}
                            />
                        </div>

                        <div className="apv-period-group">
                            <span className="apv-period-label">Período:</span>
                            <button
                                type="button"
                                className={`apv-period-btn ${periodoActivo === 'today' ? 'active' : ''}`}
                                onClick={() => setPeriodoActivo('today')}
                            >
                                Hoy
                            </button>
                            <button
                                type="button"
                                className={`apv-period-btn ${periodoActivo === 'yesterday' ? 'active' : ''}`}
                                onClick={() => setPeriodoActivo('yesterday')}
                            >
                                Última Jornada
                            </button>
                            <button
                                type="button"
                                className={`apv-period-btn ${periodoActivo === 'week' ? 'active' : ''}`}
                                onClick={() => setPeriodoActivo('week')}
                            >
                                Semana Actual
                            </button>
                            <button
                                type="button"
                                className={`apv-period-btn with-icon ${periodoActivo === 'custom' ? 'active' : ''}`}
                                onClick={() => {
                                    setPeriodoActivo('custom');
                                    if (onRangoPersonalizado) onRangoPersonalizado();
                                }}
                            >
                                <span className="material-symbols-outlined icon-16">calendar_month</span>
                                <span>Rango Específico</span>
                            </button>
                        </div>
                    </div>

                    <div className="apv-selects-grid">
                        <div className="apv-field">
                            <label className="apv-field-label" htmlFor="filter-payment">
                                Método de Pago
                            </label>
                            <select
                                id="filter-payment"
                                className="apv-select"
                                value={filtroPago}
                                onChange={(e) => setFiltroPago(e.target.value)}
                            >
                                <option value="all">Todos los Métodos de Pago</option>
                                <option value="efectivo">Efectivo en Caja</option>
                                <option value="nequi">Nequi / Daviplata</option>
                                <option value="tarjeta">Tarjeta Débito / Crédito</option>
                            </select>
                        </div>

                        <div className="apv-field">
                            <label className="apv-field-label" htmlFor="filter-status">
                                Estado de Transacción
                            </label>
                            <select
                                id="filter-status"
                                className="apv-select"
                                value={filtroEstado}
                                onChange={(e) => setFiltroEstado(e.target.value)}
                            >
                                <option value="all">Todos los Estados</option>
                                <option value="cobrada">Cobrada (Exitosa)</option>
                                <option value="revision">En Revisión de Soporte</option>
                                <option value="anulada">Anulada / Nota Crédito</option>
                            </select>
                        </div>

                        <div className="apv-field">
                            <label className="apv-field-label" htmlFor="filter-cashier">
                                Cajero Responsable
                            </label>
                            <select
                                id="filter-cashier"
                                className="apv-select"
                                value={filtroCajero}
                                onChange={(e) => setFiltroCajero(e.target.value)}
                            >
                                <option value="all">Todos los Cajeros de Turno</option>
                                {cajerosDisponibles.map((cajero) => (
                                    <option key={cajero} value={cajero}>
                                        {cajero}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                {/* Tabla Maestra de Transacciones */}
                <div className="apv-table-card">
                    <div className="apv-table-topbar">
                        <div className="apv-table-title-group">
                            <span className="apv-table-title">Listado Detallado de Ventas</span>
                            <span className="apv-count-badge">
                                Mostrando {ventasFiltradas.length} transacci
                                {ventasFiltradas.length === 1 ? 'ón' : 'ones'}
                            </span>
                        </div>

                        <div className="apv-sync-indicator">
                            <span className="material-symbols-outlined icon-16 text-secondary">sync</span>
                            <span>Actualización en tiempo real</span>
                        </div>
                    </div>

                    {cargando ? (
                        <div className="apv-empty-state">Cargando transacciones de ventas...</div>
                    ) : ventasFiltradas.length === 0 ? (
                        <div className="apv-empty-state">
                            No se encontraron transacciones con los filtros aplicados.
                        </div>
                    ) : (
                        <div className="apv-table-responsive">
                            <table className="apv-table">
                                <thead>
                                    <tr>
                                        <th>N° Factura</th>
                                        <th>Orden</th>
                                        <th>Sede</th>
                                        <th>Cajero Responsable</th>
                                        <th>Cliente</th>
                                        <th>Fecha &amp; Hora</th>
                                        <th>Método Pago</th>
                                        <th className="text-right">Monto Total</th>
                                        <th className="text-center">Estado</th>
                                        <th className="text-center">Auditoría</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {ventasFiltradas.map((venta) => {
                                        const infoEstado = getInfoEstado(venta.estado);
                                        const esFlorencia = venta.sede?.toLowerCase() === 'florencia';

                                        return (
                                            <tr key={venta.id} className="apv-sale-row">
                                                <td data-label="N° Factura">
                                                    <span className="apv-invoice-code">#{venta.factura}</span>
                                                </td>

                                                <td data-label="Orden">
                                                    <span className="apv-order-chip">Orden #{venta.orden}</span>
                                                </td>

                                                <td data-label="Sede">
                                                    <div className="apv-sede-cell">
                                                        <span className={`apv-dot ${esFlorencia ? 'bg-secondary' : 'bg-primary'}`} />
                                                        <span className="apv-sede-name">{venta.sedeNombre || venta.sede}</span>
                                                    </div>
                                                </td>

                                                <td data-label="Cajero Responsable">
                                                    <div className="apv-cashier-cell">
                                                        <div className={`apv-cashier-avatar ${venta.cajeroAvatarBg || 'avatar-primary-soft'}`}>
                                                            {obtenerIniciales(venta.cajero)}
                                                        </div>
                                                        <div className="apv-cashier-info">
                                                            <span className="apv-cashier-name">{venta.cajero}</span>
                                                            {venta.cajeroRol && (
                                                                <span className="apv-cashier-role">{venta.cajeroRol}</span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>

                                                <td data-label="Cliente">
                                                    <span className="apv-client-name">{venta.cliente}</span>
                                                </td>

                                                <td data-label="Fecha & Hora">
                                                    <span className="apv-date-text">{venta.fechaTexto}</span>
                                                </td>

                                                <td data-label="Método Pago">
                                                    <span className={`apv-payment-badge ${getClasePago(venta.metodoPago)}`}>
                                                        <span className="material-symbols-outlined icon-16">
                                                            {getIconoPago(venta.metodoPago)}
                                                        </span>
                                                        <span>{venta.metodoTexto}</span>
                                                    </span>
                                                </td>

                                                <td data-label="Monto Total" className="text-right">
                                                    <span className="apv-amount-text">
                                                        {formatearCOP(venta.monto)} COP
                                                    </span>
                                                </td>

                                                <td data-label="Estado" className="text-center">
                                                    <span className={`apv-status-badge ${infoEstado.clase}`}>
                                                        <span className="material-symbols-outlined icon-14">
                                                            {infoEstado.icono}
                                                        </span>
                                                        <span>{infoEstado.texto}</span>
                                                    </span>
                                                </td>

                                                <td data-label="Auditoría" className="text-center">
                                                    <button
                                                        type="button"
                                                        className="apv-audit-btn"
                                                        title="Ver Detalle Auditoría"
                                                        onClick={() =>
                                                            onVerDetalleVenta ? onVerDetalleVenta(venta) : console.log(venta)
                                                        }
                                                    >
                                                        <span className="material-symbols-outlined icon-20">visibility</span>
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </main>
    );
}
export default VentasAdmin;