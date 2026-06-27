# Androide IA ❄️🤖

App de chat con IA en una sola página (HTML+CSS+JS puro) con 5 modos:
Normal, Generación de Imágenes, Generación de Video, Potencia A (código con
5 agentes encadenados) y Modo Perplexity (finanzas/cripto/e-commerce).

## 1. Por qué hay un proxy (y por qué es obligatorio)

NVIDIA NIM (`integrate.api.nvidia.com`) **no permite llamadas directas desde
el navegador**: no manda las cabeceras CORS necesarias, y a diferencia de
OpenAI o Anthropic, no tiene ningún header especial para habilitarlo. Esto
está confirmado en el foro oficial de desarrolladores de NVIDIA. Cualquier
app que sea 100% frontend (sin servidor) y trate de hablarle a NVIDIA
directo desde el celular o la PC **siempre** va a chocar con un error de
CORS — no es algo que se pueda arreglar solo con JavaScript del lado del
navegador.

La solución: `server.js`, un proxy de unas 70 líneas que corre en tu
computadora (o gratis en la nube) y hace de intermediario. La app le habla
a este proxy (que sí permite CORS), y el proxy le habla a NVIDIA por detrás.
De yapa, esto evita que tu API Key quede expuesta en el código que ve
cualquiera que abra la página.

## 2. Cómo correrlo (2 minutos)

Necesitás [Node.js](https://nodejs.org) 18 o más nuevo instalado.

```bash
npm install
npm start
```

Vas a ver: `✅ Proxy de Androide IA escuchando en http://localhost:8787`

Después, abrí `index.html` en tu navegador (doble clic, o con la extensión
"Live Server" de VS Code, o `npx serve .`), entrá a **Configuración ⚙️** y
confirmá que "URL del proxy" diga `http://localhost:8787`.

### Usar en el celular

Si abrís `index.html` desde el celular, el proxy tiene que ser accesible
desde ahí también:
- Si PC y celular están en la misma red Wi-Fi: usá la IP local de tu PC en
  vez de `localhost` (ej. `http://192.168.0.105:8787`).
- O desplegá el proxy gratis en **Render**, **Railway** o **Cloudflare
  Workers**, y poné esa URL pública en Configuración. Son tres archivos
  (`server.js`, `package.json`, este README); cualquiera de esas
  plataformas los detecta automáticamente como app de Node.

## 3. Tu API Key

Ya viene una clave por defecto puesta en `server.js` para que puedas probar
ya mismo. Como esa clave se pegó en una conversación de chat, ya quedó
registrada ahí — te recomiendo regenerarla en
[build.nvidia.com](https://build.nvidia.com) cuando puedas, y desde ahí en
adelante pasarla como variable de entorno en vez de dejarla escrita en el
archivo (las instrucciones exactas están como comentario arriba de
`DEFAULT_API_KEY` en `server.js`).

Si la clave se queda sin créditos o vence, la app va a detectarlo
automáticamente (error 401/402/429) y te va a abrir un modal pidiendo una
nueva — la pegás en Configuración ⚙️ y listo.

## 4. Sobre los nombres de modelos

Los IDs de modelos en el catálogo de NVIDIA (`build.nvidia.com/models`)
cambian con cierta frecuencia. Todos los que usa esta app están centralizados
arriba de todo en el `<script>` de `index.html`, en el objeto `MODELS`, así
que si alguno deja de existir, solo hay que cambiar el string ahí — no hace
falta tocar el resto del código.

## 5. Limitaciones honestas (para que no haya sorpresas)

- **Modo Video**: el modelo de NVIDIA (Stable Video Diffusion) anima una
  imagen, pero no acepta instrucciones de texto sobre *cómo* moverse. La
  "intensidad" que elijas (suave/media/fuerte) se traduce de forma
  aproximada a un parámetro numérico, no es control real de trayectoria.
- **Modo Potencia A**: la IA-A detecta si la tarea "necesita contexto
  actualizado", pero esta versión no tiene un buscador web real conectado
  (eso requeriría una API extra como Tavily/Serper/Bing). Queda preparado
  como punto de extensión fácil — el comentario en el código marca
  exactamente dónde conectarlo.
- **Modo Perplexity**: los modelos de NVIDIA no navegan internet en tiempo
  real. La respuesta siempre va a incluir un recordatorio de verificar
  cifras de mercado en una fuente en vivo, para no hacerte creer que son
  datos actualizados al segundo.
- **Sobre "que la IA no esté bloqueada"**: esta app no agrega ningún filtro
  propio sobre las respuestas — lo que el modelo responda depende del
  comportamiento del modelo alojado en NVIDIA, no de este código.

## 6. Tus datos

Perfil, historial de chats y configuración se guardan únicamente en
`localStorage` de tu navegador. Nada se manda a ningún servidor más que al
proxy que vos mismo corrés.
