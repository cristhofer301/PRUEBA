// server.js — Servidor Express con endpoints de registro e inicio de sesión

const express = require('express');
const cors    = require('cors');
const bcrypt  = require('bcryptjs');
require('dotenv').config();

const { pool, inicializarDB } = require('./db');

const app  = express();
const PORT = process.env.PORT || 3001;

// ─── Middlewares ──────────────────────────────────────────────────────────────
app.use(cors({ origin: 'http://localhost:5173' })); // URL del frontend Vite
app.use(express.json());

// ─── Rutas ────────────────────────────────────────────────────────────────────

/**
 * POST /api/registro
 * Crea un nuevo usuario con la contraseña hasheada con bcrypt.
 * Body: { nombre, email, cc, contrasena }
 */
app.post('/api/registro', async (req, res) => {
  const { nombre, email, cc, contrasena } = req.body;

  // Validación básica
  if (!nombre || !email || !cc || !contrasena) {
    return res.status(400).json({ error: 'Todos los campos son obligatorios.' });
  }
  if (contrasena.length < 3) {
    return res.status(400).json({ error: 'La contraseña debe tener al menos 3 caracteres.' });
  }

  try {
    // Hash de la contraseña (10 rondas de sal = seguro y rápido)
    const hash = await bcrypt.hash(contrasena, 10);

    const [resultado] = await pool.query(
      'INSERT INTO usuarios (nombre, email, cc, contrasena) VALUES (?, ?, ?, ?)',
      [nombre.trim(), email.trim().toLowerCase(), cc.trim(), hash]
    );

    return res.status(201).json({
      mensaje: '¡Usuario registrado correctamente!',
      id: resultado.insertId,
    });
  } catch (err) {
    // Error de duplicado (email o CC ya existe)
    if (err.code === 'ER_DUP_ENTRY') {
      const campo = err.message.includes('email') ? 'correo electrónico' : 'cédula (CC)';
      return res.status(409).json({ error: `El ${campo} ya está registrado.` });
    }
    console.error('Error en /api/registro:', err);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
});

/**
 * POST /api/login
 * Verifica email + contraseña usando bcrypt.compare.
 * Body: { email, contrasena }
 */
app.post('/api/login', async (req, res) => {
  const { email, contrasena } = req.body;

  if (!email || !contrasena) {
    return res.status(400).json({ error: 'Email y contraseña son obligatorios.' });
  }

  try {
    const [filas] = await pool.query(
      'SELECT * FROM usuarios WHERE email = ?',
      [email.trim().toLowerCase()]
    );

    if (filas.length === 0) {
      return res.status(401).json({ error: 'Credenciales incorrectas.' });
    }

    const usuario = filas[0];

    // Comparar contraseña ingresada contra el hash guardado
    const coincide = await bcrypt.compare(contrasena, usuario.contrasena);
    if (!coincide) {
      return res.status(401).json({ error: 'Credenciales incorrectas.' });
    }

    // No enviar la contraseña al frontend
    const { contrasena: _, ...usuarioSeguro } = usuario;

    return res.json({
      mensaje: '¡Inicio de sesión exitoso!',
      usuario: usuarioSeguro,
    });
  } catch (err) {
    console.error('Error en /api/login:', err);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
});

/**
 * GET /api/usuarios
 * Lista todos los usuarios (sin contraseña). Útil para pruebas.
 */
app.get('/api/usuarios', async (req, res) => {
  try {
    const [filas] = await pool.query(
      'SELECT id, nombre, email, cc FROM usuarios ORDER BY creado_en DESC'
    );
    return res.json(filas);
  } catch (err) {
    console.error('Error en /api/usuarios:', err);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
});

// ─── Arrancar servidor ────────────────────────────────────────────────────────
inicializarDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ No se pudo conectar a la base de datos:', err.message);
    process.exit(1);
  });
