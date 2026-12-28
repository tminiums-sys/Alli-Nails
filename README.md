# Alli Nails: tarjeta de sellos

## Carpetas
    public/     iconos, manifest, service worker
    src/        config.js, db.js, main.jsx, Card.jsx (clienta), Admin.jsx, index.css
    supabase/   schema.sql

## 1. Probar en tu computadora (modo local)
Instala Node 20 o superior. En esta carpeta: `npm install` y `npm run dev`.
Clienta: http://localhost:5173 · Admin: http://localhost:5173/admin (PIN 1234).
En modo local los datos quedan en ese navegador: sirve para probar, NO para atender clientas.
La cámara funciona en localhost o https (no en la IP de tu red).

## 2. Base de datos (Supabase, plan gratis)
1. supabase.com → New project.
2. SQL Editor → pega `supabase/schema.sql`, cambia `CAMBIA-ESTE-PIN` y pulsa Run.
3. Copia la Project URL y la clave anon/publishable (botón Connect o Project Settings → API).
4. Copia `.env.example` como `.env` y pega ambos valores.
El PIN se cambia con: `update settings set pin='NUEVO' where id=1;`
Los proyectos gratis de Supabase se pausan tras un tiempo sin actividad; se reactivan desde su panel.

## 3. Publicar en Vercel
1. Sube la carpeta a un repositorio de GitHub (sin `.env` ni `node_modules`).
2. vercel.com → Add New → Project → elige el repositorio (detecta Vite).
3. En Environment Variables agrega VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY.
4. Deploy. Si cambias variables, haz Redeploy.
El plan gratis (Hobby) de Vercel es para uso no comercial según sus términos: revísalos.
Alternativas gratuitas que permiten sitios de negocio: Cloudflare Pages o Netlify (revisa sus condiciones).

## 4. QR de mostrador
Abre `https://tu-app.vercel.app/admin` → Ajustes → guarda la imagen del QR e imprímela.
Imprímelo solo cuando ya tengas la dirección definitiva.

## Antes de abrir al público
- Prueba con dos teléfonos: registro, escaneo, sello, canje y WhatsApp.
- Si una clienta cambia de teléfono: búscala y toca "Enviar su tarjeta".
- Avisa a tus clientas que guardas nombre, teléfono y cumpleaños para recordatorios.
