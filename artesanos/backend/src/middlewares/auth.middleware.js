const jwt = require('jsonwebtoken');
const { getUserPool } = require('../config/postgres');
const { derivePgPassword } = require('../utils/pgCredentials');

function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token no proporcionado' });
  }

  try {
    const token = authHeader.split(' ')[1];
    const payload = jwt.verify(token, process.env.JWT_SECRET);

    req.user = payload;
    // Inyecta el Pool de PostgreSQL del usuario individual (ej. usr_cocinero_12345)
    req.db = getUserPool(payload.pg_user, derivePgPassword(payload.idcedula));
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Token inválido o expirado' });
  }
}

function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    const userRole = req.user?.rol_usuario?.toLowerCase();
    const allowed = allowedRoles.map((r) => r.toLowerCase());

    if (!userRole || !allowed.includes(userRole)) {
      return res.status(403).json({
        error: `Acceso denegado. Se requiere rol: ${allowedRoles.join(', ')}`,
      });
    }
    next();
  };
}

module.exports = { authenticate, authorizeRoles };