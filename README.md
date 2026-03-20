# Prueba App — Guía de instalación

Este proyecto tiene dos partes:
- **`prueba/`** → Frontend en Vue 3 + Vite
- **`prueba-backend/`** → Backend en Node.js + Express + MySQL

---

## Requisitos previos
- Node.js 18 o superior
- MySQL corriendo en tu máquina (o XAMPP / WAMP / Docker)

---

## 1. Configurar el Backend

```bash
cd prueba-backend

# Instalar dependencias
npm install

# Crear el archivo de variables de entorno
cp .env.example .env
```

Abre `.env` y completa tus datos de MySQL:

```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=tu_contraseña_mysql
DB_NAME=prueba_db
PORT=3001
```

> La base de datos `prueba_db` y la tabla `usuarios` se crean **automáticamente** al iniciar el servidor.

```bash
# Iniciar el servidor backend
npm run dev        # con recarga automática (nodemon)
# ó
npm start          # sin recarga
```

Verás en la consola:
```
✅ Base de datos y tabla "usuarios" listas.
🚀 Servidor corriendo en http://localhost:3001
```

---

## 2. Configurar el Frontend

```bash
cd prueba

# Instalar dependencias
npm install

# Iniciar el servidor de desarrollo
npm run dev
```

Abre http://localhost:5173 en tu navegador.

---

## 3. Cómo funciona

### Registro de usuario
- Llena todos los campos (Nombre, CC, Correo, Contraseña)
- La contraseña se envía al backend y se guarda como **hash bcrypt** (nunca en texto plano)
- Si el correo o CC ya existen, el servidor responde con un error descriptivo

### Inicio de sesión
- Ingresa correo y contraseña
- El backend busca el usuario por email y compara la contraseña con `bcrypt.compare`
- Si coincide, responde con los datos del usuario (sin la contraseña)

---

## 4. Endpoints del API

| Método | Ruta             | Descripción                        |
|--------|------------------|------------------------------------|
| POST   | /api/registro    | Registra un nuevo usuario          |
| POST   | /api/login       | Autentica con email + contraseña   |
| GET    | /api/usuarios    | Lista todos los usuarios (sin hash)|

### Ejemplo — Registro
```json
POST http://localhost:3001/api/registro
{
  "nombre": "María García",
  "email": "maria@correo.com",
  "cc": "1234567890",
  "contrasena": "miClave123"
}
```

### Ejemplo — Login
```json
POST http://localhost:3001/api/login
{
  "email": "maria@correo.com",
  "contrasena": "miClave123"
}
```

---

## 5. Estructura del proyecto

```
prueba/                     ← Frontend Vue
  src/
    components/
      inicio_de_sesion.vue  ← Formulario registro/login
    App.vue
    main.js

prueba-backend/             ← Backend Node.js
  server.js                 ← Servidor Express + rutas
  db.js                     ← Conexión MySQL + init tabla
  .env.example              ← Plantilla de variables
  package.json
```
