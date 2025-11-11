# AI--Demo_Marvel — README (demo)

Demo creada para mostrar cómo uso **Next.js + Prisma + IA (OpenAI)** en mi flujo de trabajo diario.

### Funcionalidades
- CRUD simple de tracks con Prisma y PostgreSQL/SQLite.
- API que genera descripciones musicales usando IA (OpenAI API).
- Frontend minimalista en Next.js + TypeScript.
- Estructura lista para despliegue en Vercel o Azure.

### Instalación (rápida)
1. Clonar el repo
2. Crear un `.env` con (ejemplo para pruebas locales usando SQLite):

```env
DATABASE_URL="file:./dev.db"
OPENAI_API_KEY="sk-..."  # opcional para pruebas locales
```

3. Ejecutar:
```bash
npm install
npx prisma migrate dev
npm run dev
```

---

## Nota importante sobre la generación de descripciones (modo prueba)

Este demo incluye una API que, en condiciones normales, usa la API de OpenAI para generar descripciones musicales (`/api/generate-description`).

Para facilitar pruebas y entrevistas sin obligar a tener una cuenta activa con cuota, el endpoint implementa un texto de prueba (fallback) cuando:
- No se configura `OPENAI_API_KEY` en `.env`, o
- La llamada a OpenAI falla (clave inválida, falta de cuota o errores de modelo).

Por tanto, durante una prueba local sin clave válida o sin cuota verás siempre una descripción de prueba en lugar de la respuesta del modelo. Esto está hecho adrede para que la app funcione en entornos aislados y en entrevistas.

Si quieres obtener respuestas reales del modelo (no el texto de prueba), sigue estos pasos:

1. Crea/actualiza `.env` en la raíz del proyecto con tu clave real (no subas `.env` al repositorio):

```env
DATABASE_URL="file:./dev.db"   # o la URL de Postgres en producción
OPENAI_API_KEY="sk-..."
```

2. Asegúrate de que tu cuenta de OpenAI tiene billing/cuota activa para usar los modelos (si tu cuenta excede la cuota, la API devolverá un error y la app caerá en el fallback). Consulta: https://platform.openai.com/account/billing

3. Reinicia el servidor dev para que coja la nueva variable de entorno:

```bash
# detener proceso en 3000 si existe
PID=$(lsof -ti:3000) && [ -n "$PID" ] && kill -9 $PID || true
npm run dev
```

4. Prueba la API real (ejemplo):

```bash
curl -sS -X POST http://localhost:3000/api/generate-description \
  -H "Content-Type: application/json" \
  -d '{"title":"Canción Real","artist":"Artista Real"}' | jq
```

Si la cuenta no tiene cuota o la clave es inválida verás un error (código 401 o 402) en el log; mientras tanto la app seguirá devolviendo el texto de prueba para que puedas seguir usando la interfaz.

## Seguridad y commits

- He añadido `.gitignore` para evitar subir dependencias, artefactos y el archivo `.env` con claves.
- No incluyas claves en el chat ni las subas al repositorio. Si por error expones una clave, revócala y genera una nueva en tu panel de OpenAI.

## Resumen para la entrevista

- El proyecto funciona localmente con un fallback de descripción para pruebas rápidas.
- Con una clave válida y cuota activa, la ruta `/api/generate-description` devuelve respuestas reales del modelo.
- Para la demo en entrevistas, puedes dejar la configuración por defecto (fallback) y la interfaz mostrará una descripción de ejemplo sin necesidad de credenciales.

---

Si quieres, puedo añadir una opción en la interfaz para alternar entre "usar IA" y "usar texto de prueba" para que quede explícito durante la demo.
