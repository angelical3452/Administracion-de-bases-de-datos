import React, { useState, useEffect, useMemo } from 'react';
import 'material-symbols/outlined.css';
import './ClientesAdmin.css';

// Datos temporales mientras conectas tu backend
const MOCK_CLIENTES = [
  {
    id: 1,
    nombre: 'Carlos Méndez Triana',
    email: 'carlos.mendez@artesanos.co',
    telefono: '312 456 7890',
    estado: 'activo',
    direccion: 'Cra. 4 # 7-42, Barrio Centro, Florencia',
    fechaRegistro: '14 Feb 2023',
    pedidos: 18,
    avatarBg: 'avatar-primary-fixed',
  },
  {
    id: 2,
    nombre: 'Laura Gómez Pérez',
    email: 'laura.gomez@gmail.com',
    telefono: '315 789 1234',
    estado: 'activo',
    direccion: 'Calle 12 # 5-18, Barrio Las Palmas, Florencia',
    fechaRegistro: '02 Abr 2023',
    pedidos: 24,
    avatarBg: 'avatar-tertiary-fixed',
  },
  {
    id: 3,
    nombre: 'Andrés Felipe Vargas Arango',
    email: 'andres.vargas.arango@hotmail.com',
    telefono: '314 209 1184',
    estado: 'activo',
    direccion: 'Cra. 11 # 18-09, Barrio Prado Alto, Florencia',
    fechaRegistro: '19 May 2023',
    pedidos: 9,
    avatarBg: 'avatar-primary-dim',
  },
  {
    id: 4,
    nombre: 'Sofía Morales Castro',
    email: 'sofia.morales@outlook.com',
    telefono: '311 784 6210',
    estado: 'inactivo',
    direccion: 'Calle 7 # 14-30, Barrio Versalles, Florencia',
    fechaRegistro: '11 Ago 2023',
    pedidos: 3,
    avatarBg: 'avatar-neutral',
  },
  {
    id: 5,
    nombre: 'Mariana Dussán Rivera',
    email: 'mariana.dussan@gmail.com',
    telefono: '318 632 7701',
    estado: 'activo',
    direccion: 'Cra. 9 # 10-15, Barrio Siete de Agosto, Florencia',
    fechaRegistro: '05 Sep 2023',
    pedidos: 15,
    avatarBg: 'avatar-secondary-fixed',
  },
  {
    id: 6,
    nombre: 'Diego Alejandro Ospina Fierro',
    email: 'diego.ospina.f@gmail.com',
    telefono: '313 554 9081',
    estado: 'activo',
    direccion: 'Calle 15 # 6-64, Barrio Los Pinos, Florencia',
    fechaRegistro: '28 Oct 2023',
    pedidos: 31,
    avatarBg: 'avatar-primary-fixed',
  },
];

// Genera las iniciales automáticamente desde el nombre que llega del backend
const obtenerIniciales = (nombreCompleto = '') => {
  const partes = nombreCompleto.trim().split(/\s+/);
  if (!partes[0]) return '??';
  if (partes.length === 1) return partes[0].substring(0, 2).toUpperCase();
  return (partes[0][0] + partes[1][0]).toUpperCase();
};

const ClientesAdmin = ({ onFetchClientes, onSelectCliente }) => {
  const [clientes, setClientes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('all'); // 'all' | 'activo' | 'inactivo'

  // =========================================================================
  // LLAMADA AL BACKEND / AUTOCOMPLETADO DE DATOS
  // =========================================================================
  useEffect(() => {
    let activo = true;

    const cargarDatos = async () => {
      setCargando(true);
      try {
        /*
        // Cuando conectes tu backend, llama aquí a tu función/endpoint:
        // const data = await obtenerClientes();
        */
        const data = typeof onFetchClientes === 'function'
          ? await onFetchClientes()
          : MOCK_CLIENTES;

        if (activo && Array.isArray(data)) {
          setClientes(data);
        }
      } catch (error) {
        console.error('Error al obtener clientes:', error);
      } finally {
        if (activo) setCargando(false);
      }
    };

    cargarDatos();
    return () => {
      activo = false;
    };
  }, [onFetchClientes]);

  // Contadores calculados automáticamente a partir de los datos cargados
  const contadores = useMemo(() => {
    const total = clientes.length;
    const activos = clientes.filter((c) => c.estado?.toLowerCase() === 'activo').length;
    const inactivos = clientes.filter((c) => c.estado?.toLowerCase() === 'inactivo').length;
    return { total, activos, inactivos };
  }, [clientes]);

  // Filtrado por pestaña de estado y texto de búsqueda
  const clientesFiltrados = useMemo(() => {
    const termino = busqueda.toLowerCase().trim();
    const telefonoBuscado = termino.replace(/\s+/g, '');

    return clientes.filter((cliente) => {
      const estadoCliente = cliente.estado?.toLowerCase();
      const coincideEstado = filtroEstado === 'all' || estadoCliente === filtroEstado;

      const coincideTexto =
        !termino ||
        cliente.nombre?.toLowerCase().includes(termino) ||
        cliente.email?.toLowerCase().includes(termino) ||
        cliente.telefono?.replace(/\s+/g, '').includes(telefonoBuscado);

      return coincideEstado && coincideTexto;
    });
  }, [clientes, filtroEstado, busqueda]);

  const handleRowClick = (cliente) => {
    if (typeof onSelectCliente === 'function') {
      onSelectCliente(cliente);
    }
  };

  return (
    <main className="apl-main">
      <div className="apl-container">
        <div className="apl-page-header">
          <h1 className="apl-page-title">Directorio de Clientes</h1>
          <p className="apl-page-subtitle">
            Consulta el listado general de clientes registrados en el sistema, historial de
            fidelidad y estado de cuenta activo para los pedidos de horno de leña.
          </p>
        </div>

        <div className="apl-metrics-grid">
          <div className="apl-metric-card">
            <div className="apl-metric-icon active">
              <span className="material-symbols-outlined">verified</span>
            </div>
            <div>
              <span className="apl-metric-label">Comensales Activos</span>
              <span className="apl-metric-value">{contadores.activos} clientes</span>
            </div>
            <span className="material-symbols-outlined apl-metric-watermark">local_pizza</span>
          </div>

          <div className="apl-metric-card">
            <div className="apl-metric-icon inactive">
              <span className="material-symbols-outlined">person_off</span>
            </div>
            <div>
              <span className="apl-metric-label">Comensales Inactivos</span>
              <span className="apl-metric-value">{contadores.inactivos} clientes</span>
            </div>
            <span className="material-symbols-outlined apl-metric-watermark">history_toggle_off</span>
          </div>
        </div>

        <div className="apl-toolbar">
          <div className="apl-search-box">
            <span className="material-symbols-outlined apl-search-icon">search</span>
            <input
              type="text"
              className="apl-search-input"
              placeholder="Buscar por nombre, apellido o teléfono celular..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
            {busqueda && (
              <button
                type="button"
                className="apl-clear-search"
                title="Limpiar búsqueda"
                onClick={() => setBusqueda('')}
              >
                <span className="material-symbols-outlined icon-18">close</span>
              </button>
            )}
          </div>

          <div className="apl-filter-tabs">
            <button
              type="button"
              className={`apl-tab ${filtroEstado === 'all' ? 'active' : ''}`}
              onClick={() => setFiltroEstado('all')}
            >
              <span>Todos</span>
              <span className="apl-tab-badge">{contadores.total}</span>
            </button>

            <button
              type="button"
              className={`apl-tab ${filtroEstado === 'activo' ? 'active' : ''}`}
              onClick={() => setFiltroEstado('activo')}
            >
              <span className="apl-dot bg-secondary" />
              <span>Activos</span>
              <span className="apl-tab-badge">{contadores.activos}</span>
            </button>

            <button
              type="button"
              className={`apl-tab ${filtroEstado === 'inactivo' ? 'active' : ''}`}
              onClick={() => setFiltroEstado('inactivo')}
            >
              <span className="apl-dot bg-outline" />
              <span>Inactivos</span>
              <span className="apl-tab-badge">{contadores.inactivos}</span>
            </button>
          </div>
        </div>

        {cargando ? (
          <div className="apl-empty-state">Cargando clientes...</div>
        ) : clientesFiltrados.length === 0 ? (
          <div className="apl-empty-state">
            No se encontraron clientes que coincidan con el filtro.
          </div>
        ) : (
          <div className="apl-table-card">
            <table className="apl-table">
              <thead>
                <tr>
                  <th>Comensal / Cliente</th>
                  <th>Teléfono Celular</th>
                  <th className="text-center">Estado</th>
                </tr>
              </thead>
              <tbody>
                {clientesFiltrados.map((cliente) => {
                  const esActivo = cliente.estado?.toLowerCase() === 'activo';
                  return (
                    <tr
                      key={cliente.id}
                      className={`apl-table-row ${!esActivo ? 'row-inactive' : ''}`}
                      onClick={() => handleRowClick(cliente)}
                    >
                      <td data-label="Comensal / Cliente">
                        <div className="apl-client-cell">
                          <div className={`apl-client-avatar ${cliente.avatarBg || 'avatar-primary-fixed'}`}>
                            {obtenerIniciales(cliente.nombre)}
                          </div>
                          <div className="apl-client-info">
                            <span className="apl-client-name">{cliente.nombre}</span>
                            <span className="apl-client-email">{cliente.email}</span>
                          </div>
                        </div>
                      </td>
                      <td data-label="Teléfono Celular">
                        <a
                          href={`tel:${cliente.telefono?.replace(/\s+/g, '')}`}
                          className="apl-phone-link"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <span className={`material-symbols-outlined icon-18 ${esActivo ? 'text-primary' : 'text-outline'}`}>
                            phone_iphone
                          </span>
                          <span className={!esActivo ? 'text-muted' : ''}>{cliente.telefono}</span>
                        </a>
                      </td>
                      <td data-label="Estado" className="text-center">
                        <span className={`apl-status-badge ${esActivo ? 'status-active' : 'status-inactive'}`}>
                          <span className={`apl-dot ${esActivo ? 'bg-secondary' : 'bg-outline'}`} />
                          <span>{esActivo ? 'Activo' : 'Inactivo'}</span>
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}

export default ClientesAdmin;