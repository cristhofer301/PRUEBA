<script setup>
import { ref } from 'vue'

const nombre     = ref('')
const email      = ref('')
const cc         = ref('')
const contrasena = ref('')
const cargando   = ref(false)
const alerta     = ref(null)

async function enviar() {
  alerta.value = null

  if (!nombre.value.trim() || !email.value.trim() || !cc.value.trim() || !contrasena.value.trim()) {
    alerta.value = { tipo: 'error', texto: 'Todos los campos son obligatorios.' }
    return
  }

  cargando.value = true
  try {
    const res = await fetch('http://localhost:3001/api/registro', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nombre:     nombre.value.trim(),
        email:      email.value.trim(),
        cc:         cc.value.trim(),
        contrasena: contrasena.value,
      }),
    })

    const datos = await res.json()

    if (!res.ok) {
      alerta.value = { tipo: 'error', texto: datos.error || 'Ocurrió un error.' }
    } else {
      alerta.value = { tipo: 'ok', texto: datos.mensaje }
      nombre.value = ''
      email.value  = ''
      cc.value     = ''
      contrasena.value = ''
    }
  } catch (e) {
    alerta.value = { tipo: 'error', texto: 'No se pudo conectar con el servidor.' }
  } finally {
    cargando.value = false
  }
}
</script>

<template>
  <div class="page">
    <div class="card">

      <h2>Crear cuenta</h2>
      <p class="subtitle">Completa el formulario para registrarte</p>

      <div v-if="alerta" :class="['alerta', alerta.tipo]">
        {{ alerta.texto }}
      </div>

      <div class="field">
        <label for="nombre">Nombre completo</label>
        <input v-model="nombre" type="text" id="nombre" placeholder="Tu nombre" />
      </div>

      <div class="field">
        <label for="email">Correo electrónico</label>
        <input v-model="email" type="email" id="email" placeholder="correo@ejemplo.com" />
      </div>

      <div class="field">
        <label for="CC">Cédula (CC)</label>
        <input v-model="cc" type="text" id="CC" placeholder="Ej: 1234567890" />
      </div>

      <div class="field">
        <label for="contrasena">Contraseña</label>
        <input
          v-model="contrasena"
          type="password"
          id="contrasena"
          placeholder="••••••••"
          @keydown.enter="enviar"
        />
      </div>

      <button class="btn" @click="enviar" :disabled="cargando">
        <span v-if="cargando" class="spinner"></span>
        <span v-else>Registrarme</span>
      </button>

    </div>
  </div>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap');

* { box-sizing: border-box; margin: 0; padding: 0; }

.page {
  font-family: 'Inter', sans-serif;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f5f5;
  padding: 20px;
}

.card {
  background: white;
  border-radius: 16px;
  padding: 40px 36px;
  width: 100%;
  max-width: 420px;
  box-shadow: 0 4px 24px rgba(0,0,0,0.08);
}

h2 { font-size: 1.5rem; font-weight: 600; color: #111; margin-bottom: 6px; }
.subtitle { font-size: 0.9rem; color: #888; margin-bottom: 24px; }

.alerta {
  padding: 11px 14px;
  border-radius: 10px;
  font-size: 0.875rem;
  margin-bottom: 18px;
  font-weight: 500;
}
.alerta.ok    { background: #f0fdf4; color: #166534; border: 1px solid #bbf7d0; }
.alerta.error { background: #fff1f2; color: #9f1239; border: 1px solid #fecdd3; }

.field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 16px; }

label { font-size: 0.85rem; font-weight: 500; color: #444; }

input {
  padding: 11px 14px;
  border: 1.5px solid #e5e5e5;
  border-radius: 10px;
  font-size: 0.9rem;
  color: #111;
  font-family: 'Inter', sans-serif;
  outline: none;
  transition: border-color 0.2s;
  background: #fafafa;
}
input::placeholder { color: #bbb; }
input:focus { border-color: #4f46e5; background: white; }

.btn {
  width: 100%;
  padding: 12px;
  margin-top: 8px;
  background: #960202;
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 0.95rem;
  font-weight: 600;
  font-family: 'Inter', sans-serif;
  cursor: pointer;
  transition: background 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
}
.btn:hover:not(:disabled) { background: #ff0000; }
.btn:disabled { opacity: 0.6; cursor: not-allowed; }

.spinner {
  width: 17px; height: 17px;
  border: 2px solid rgba(255,255,255,0.35);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
</style>
