const { MongoClient } = require('mongodb');

let db = null;
let client = null;

async function connectMongo() {
  if (db) return db;

  client = new MongoClient(process.env.MONGO_URI);
  await client.connect();

  // Usa la base de datos 'artesanos' definida en tu script
  db = client.db('artesanos');
  console.log('MongoDB conectado -> artesanos');
  return db;
}

function getMongoDb() {
  if (!db) {
    throw new Error('MongoDB no ha sido inicializado. Llama primero a connectMongo().');
  }
  return db;
}

module.exports = { connectMongo, getMongoDb };