import OpenAI from "openai";
import type { NextApiRequest, NextApiResponse } from "next";

// Sanitize the env var in case it includes surrounding quotes from .env file
const rawKey = process.env.OPENAI_API_KEY || "";
const OPENAI_KEY = rawKey.replace(/^"|"$/g, "");
const openai = OPENAI_KEY ? new OpenAI({ apiKey: OPENAI_KEY }) : null;

function localFallbackDescription(title: string, artist: string) {
  return `"${title}" es una pieza cautivadora de ${artist} — una mezcla de emoción y ritmo que invita a volver a escucharla una y otra vez. Perfecta para momentos introspectivos y para compartir con amigos.`;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { title, artist } = req.body || {};
    if (!title || !artist) return res.status(400).json({ error: "title and artist required" });

    const prompt = `Escribe una descripción atractiva de una canción llamada "${title}" del artista ${artist}`;

    if (!openai) {
      // No API key: devolver descripción local para facilitar pruebas locales
      const text = localFallbackDescription(title, artist);
      return res.status(200).json({ description: text, note: "fallback-local" });
    }

    // Intentaremos una lista de modelos en orden hasta que uno responda.
    const modelsToTry = ["gpt-4o-mini", "gpt-4o", "gpt-3.5-turbo", "gpt-3.5-turbo-16k"];
    for (const model of modelsToTry) {
      try {
        // Usar chat completions si está disponible
        if ((openai as any).chat?.completions?.create) {
          const response = await (openai as any).chat.completions.create({
            model,
            messages: [{ role: "user", content: prompt }],
          });
          const text = response.choices?.[0]?.message?.content || "";
          if (text) return res.status(200).json({ description: text, model });
        }

        // Fallback al nuevo endpoint responses.create
        if ((openai as any).responses?.create) {
          const response = await (openai as any).responses.create({ model, input: prompt });
          const text = Array.isArray(response.output)
            ? response.output.map((o: any) => (o.content ? (o.content.map((c: any) => c.text || c).join("")) : "")).join("\n")
            : (response.output_text || "");
          if (text) return res.status(200).json({ description: text, model });
        }
      } catch (err: any) {
        // Si es problema de autorización, no tiene sentido seguir intentando con otros modelos.
        if (err?.status === 401 || err?.code === 'invalid_api_key') {
          console.error("OpenAI auth error:", err.message || err);
          return res.status(401).json({ error: "invalid_api_key" });
        }

        // Si es problema de cuota/plan, devolver un error claro al cliente para que sepas por qué falla.
        const msg = String(err?.message || err || "").toLowerCase();
        if (err?.status === 429 || msg.includes("quota") || msg.includes("exceeded")) {
          console.error("OpenAI quota error:", err.message || err);
          return res.status(402).json({ error: "quota_exceeded", message: err.message || String(err) });
        }

        // Si modelo no disponible o error temporal, intentamos siguiente modelo.
        console.warn(`Model ${model} failed, trying next:`, err?.message || err);
        continue;
      }
    }

    // Si todos fallan, devolver fallback
    console.error("All models failed or returned empty; returning local fallback");
    const text = localFallbackDescription(title, artist);
    return res.status(200).json({ description: text, note: "fallback-on-error" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "internal" });
  }
}
