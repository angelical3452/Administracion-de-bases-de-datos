const express = require('express');
const jwt = require('jsonwebtoken');
const { authPool } = require('../config/postgres');
const { authenticate } = require('../middlewares/auth.middleware');
const { getPgUsername, hashAppPassword } = require('../utils/pgCredentials');

const router = express.Router();

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { usuario, contrasenia } = req.body;
    if (!usuario || !contrasenia) {
      return res.status(400).json({ error: 'Debe enviar usuario y contraseña' });
    }

    const contraseniaHash = hashAppPassword(contrasenia);
    const { rows } = await authPool.query(
      'SELECT * FROM seguridad.fn_validar_login($1, $2)',
      [usuario, contraseniaHash]
    );

    if (rows.length === 0) {
      return res.status(401).json({ error: 'Credenciales inválidas o usuario inactivo' });
    }

    const user = rows[0];
    const pgUser = getPgUsername(user.rol_usuario, user.idcedula);

    const tokenPayload = {
      idusuario: user.idusuario,
      nombre_usuario: user.nombre_usuario,
      rol_usuario: user.rol_usuario,
      idcedula: user.idcedula,
      nombre_completo: user.nombre_completo,
      pg_user: pgUser,
    };

    const token = jwt.sign(tokenPayload, process.env.JWT_SECRET, { expiresIn: '8h' });
    res.json({ token, usuario: tokenPayload });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/auth/cambiar-contrasenia (Todos los roles autenticados)
router.put('/cambiar-contrasenia', authenticate, async (req, res) => {
  try {
    const { nuevaContrasenia } = req.body;
    if (!nuevaContrasenia || nuevaContrasenia.length < 6) {
      return res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres' });
    }

    const hash = hashAppPassword(nuevaContrasenia);
    await req.db.query('CALL seguridad.sp_cambiar_contrasenia($1, $2)', [
      req.user.idusuario,
      hash,
    ]);

    res.json({ mensaje: 'Contraseña actualizada correctamente' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;