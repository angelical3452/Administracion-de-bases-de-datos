const crypto = require('crypto');

function getPgUsername(rolUsuario, idCedula) {
  const cedulaLimpia = String(idCedula).toLowerCase().replace(/[^a-z0-9]/g, '');
  const rol = rolUsuario.toLowerCase();

  if (rol === 'administrador') return `usr_admin_${cedulaLimpia}`;
  if (rol === 'mesero') return `usr_mesero_${cedulaLimpia}`;
  if (rol === 'cajero') return `usr_cajero_${cedulaLimpia}`;
  if (rol === 'cocinero') return `usr_cocinero_${cedulaLimpia}`;
  throw new Error(`Rol no soportado: ${rolUsuario}`);
}

function derivePgPassword(idCedula) {
  return crypto
    .createHmac('sha256', process.env.PG_USER_SECRET)
    .update(String(idCedula))
    .digest('hex');
}

function hashAppPassword(plainPassword) {
  return crypto.createHash('sha256').update(plainPassword).digest('hex');
}

module.exports = { getPgUsername, derivePgPassword, hashAppPassword };