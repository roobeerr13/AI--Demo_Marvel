# AI--Demo_Marvel

Demo creada para mostrar cómo uso **Next.js + Prisma + IA (OpenAI)** en mi flujo de trabajo diario.

### Funcionalidades
- CRUD simple de tracks con Prisma y PostgreSQL.
- API que genera descripciones musicales usando IA (OpenAI API).
- Frontend minimalista en Next.js + TypeScript.
- Estructura lista para despliegue en Vercel o Azure.

### Instalación
1. Clonar el repo  
2. Crear un `.env` con:
DATABASE_URL="postgresql://..."
OPENAI_API_KEY="tu_api_key"
3. Ejecutar:
```bash
npm install
npx prisma migrate dev
npm run dev