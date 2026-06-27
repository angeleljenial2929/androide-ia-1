// ============================================================================
// server.js — Proxy mínimo para "Androide IA"
//
// ¿Por qué existe este archivo?
// NVIDIA NIM (https://integrate.api.nvidia.com) NO expone cabeceras CORS para
// llamadas hechas directamente desde el navegador. Esto está confirmado en el
// propio foro de desarrolladores de NVIDIA: a diferencia de OpenAI, Anthropic
// o Google, NVIDIA no ofrece ningún header especial para habilitar llamadas
// "browser-to-API". Cualquier app 100% frontend (sin backend) que intente
// llamar a NVIDIA directo desde el navegador va a fallar siempre con un error
// de CORS — no es un bug de esta app, es una restricción del lado del servidor
// de NVIDIA que solo se puede resolver con un intermediario como este.
//
// Este proxy hace dos cosas:
//   1) Habilita CORS para que el navegador pueda hablarle a él sin problema.
//   2) Reenvía la petición a NVIDIA agregando el header Authorization, así
//      tu API Key nunca queda visible en el código del navegador.
// ============================================================================

import express from 'express';
import cors from 'cors';

const app = express();

// En desarrollo/uso personal, origin abierto está bien. Si vas a publicar esto
// para que otras personas lo usen, cambia origin: '*' por tu dominio real.
app.use(cors({ origin: '*' }));
app.use(express.json({ limit: '15mb' })); // las imágenes en base64 pueden pesar varios MB

// ----------------------------------------------------------------------------
// ⚠️ Esta clave fue pegada en una conversación de chat, así que ya quedó
// registrada ahí. Trátala como potencialmente expuesta: lo más seguro es
// regenerarla en https://build.nvidia.com y, en vez de dejarla escrita acá,
// exportarla como variable de entorno antes de arrancar el servidor:
//
//   Windows (PowerShell):  $env:NVIDIA_API_KEY="tu_clave_nueva"; node server.js
//   Mac/Linux:             NVIDIA_API_KEY="tu_clave_nueva" node server.js
//
// Si no defines la variable de entorno, se usa el valor de abajo como
// respaldo SOLO para que puedas probar la app de inmediato.
// ----------------------------------------------------------------------------
const DEFAULT_API_KEY =
  process.env.NVIDIA_API_KEY ||
  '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';

const CHAT_BASE  = 'https://integrate.api.nvidia.com/v1';
const GENAI_BASE = 'https://ai.api.nvidia.com/v1/genai';

// La app de Androide IA manda la API Key que el usuario configuró en
// Configuración ⚙️ mediante el header "x-api-key". Si no manda nada,
// usamos la clave por defecto de arriba.
function pickKey(req){
  return req.header('x-api-key') || DEFAULT_API_KEY;
}

// ----------------------------------------------------------------------------
// Ruta de CHAT (modos Normal, Imágenes [preguntas/prompts], Potencia A, Perplexity)
// ----------------------------------------------------------------------------
app.post('/v1/chat/completions', async (req, res) => {
  try {
    const upstream = await fetch(`${CHAT_BASE}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${pickKey(req)}`,
      },
      body: JSON.stringify(req.body),
    });
    const data = await upstream.json();
    res.status(upstream.status).json(data);
  } catch (err) {
    res.status(502).json({ error: { message: 'No se pudo contactar a NVIDIA NIM (chat).', detail: String(err) } });
  }
});

// ----------------------------------------------------------------------------
// Ruta GENERATIVA (imágenes y video) — formato: /v1/genai/<vendor>/<model>
// Ej: /v1/genai/stabilityai/stable-diffusion-3-medium
//     /v1/genai/stabilityai/stable-video-diffusion
// ----------------------------------------------------------------------------
app.post('/v1/genai/:vendor/:model', async (req, res) => {
  try {
    const url = `${GENAI_BASE}/${req.params.vendor}/${req.params.model}`;
    const upstream = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Bearer ${pickKey(req)}`,
      },
      body: JSON.stringify(req.body),
    });
    const data = await upstream.json();
    res.status(upstream.status).json(data);
  } catch (err) {
    res.status(502).json({ error: { message: 'No se pudo contactar al modelo generativo (imagen/video).', detail: String(err) } });
  }
});

app.get('/health', (_req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 8787;
app.listen(PORT, () => {
  console.log(`✅ Proxy de Androide IA escuchando en http://localhost:${PORT}`);
  console.log(`   Configura esa URL en la app (Configuración ⚙️ → URL del proxy).`);
});
