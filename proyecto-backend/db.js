// db.js — Conexión a MySQL/MariaDB y creación automática de la tabla

const mysql = require('mysql2/promise');
require('dotenv').config();

const DB_NAME = process.env.DB_NAME || 'prueba_db';

// Pool de conexiones — apunta a la base de datos correcta
const pool = mysql.createPool({
  host:             process.env.DB_HOST     || 'localhost',
  port:             process.env.DB_PORT     || 3306,
  user:             process.env.DB_USER     || 'root',
  password:         process.env.DB_PASSWORD || '',
  database:         DB_NAME,
  waitForConnections: true,
  connectionLimit:  10,
});

// Crea la base de datos y la tabla si no existen
async function inicializarDB() {
  // Conexión temporal SIN base de datos para poder crearla
  const conexionTemp = await mysql.createConnection({
    host:     process.env.DB_HOST     || 'localhost',
    port:     process.env.DB_PORT     || 3306,
    user:     process.env.DB_USER     || 'root',
    password: process.env.DB_PASSWORD || '',
  });

  await conexionTemp.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\``);
  await conexionTemp.end();

  // Crear tabla dentro de la base de datos
  await pool.query(
    `CREATE TABLE IF NOT EXISTS usuarios (
      id         INT AUTO_INCREMENT PRIMARY KEY,
      nombre     VARCHAR(150) NOT NULL,
      email      VARCHAR(255) NOT NULL UNIQUE,
      cc         VARCHAR(20)  NOT NULL UNIQUE,
      contrasena VARCHAR(255) NOT NULL,
      creado_en  DATETIME     DEFAULT CURRENT_TIMESTAMP
    )`
  );

  console.log('Base de datos y tabla usuarios listas.');
}

module.exports = { pool, inicializarDB };
