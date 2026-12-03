const { Pool } = require('pg');

const userPools = new Map();

// Pool exclusivo para validar login (fn_validar_login)
const authPool = new Pool({
  host: process.env.PG_HOST,
  port: Number(process.env.PG_PORT),
  database: process.env.PG_DATABASE,
  user: process.env.PG_AUTH_USER,
  password: process.env.PG_AUTH_PASSWORD,
  max: 10,
});

// Obtiene o crea un Pool conectado directamente con el usuario propio del trabajador en PostgreSQL
function getUserPool(pgUsername, pgPassword) {
  if (!userPools.has(pgUsername)) {
    const pool = new Pool({
      host: process.env.PG_HOST,
      port: Number(process.env.PG_PORT),
      database: process.env.PG_DATABASE,
      user: pgUsername,
      password: pgPassword,
      max: 5,
      idleTimeoutMillis: 300000,
    });
    userPools.set(pgUsername, pool);
  }
  return userPools.get(pgUsername);
}

module.exports = { authPool, getUserPool };