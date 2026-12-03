// src/app.js
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth.routes');
const menuRoutes = require('./routes/menu.routes');
const adminRoutes = require('./routes/admin.routes');
const meseroRoutes = require('./routes/mesero.routes');
const cajeroRoutes = require('./routes/cajero.routes');
const cocineroRoutes = require('./routes/cocinero.routes');

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL || '*' }));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/mesero', meseroRoutes);
app.use('/api/cajero', cajeroRoutes);
app.use('/api/cocinero', cocineroRoutes);

module.exports = app;