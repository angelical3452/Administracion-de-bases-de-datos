// src/server.js
require('dotenv').config();
const app = require('./app');
const { connectMongo } = require('./config/mongodb');

const PORT = process.env.PORT || 4000;

(async () => {
  try {
    await connectMongo();
    app.listen(PORT, () => {
      console.log(`API Artesanos escuchando en http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Error iniciando el servidor:', err);
    process.exit(1);
  }
})();