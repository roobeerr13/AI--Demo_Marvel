import OpenAI from "openai";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export default async function handler(req, res) {
  const { title, artist } = req.body;

  const prompt = `Escribe una descripción atractiva de una canción llamada "${title}" del artista ${artist}`;
  const response = await openai.chat.completions.create({
    model: "gpt-4-turbo",
    messages: [{ role: "user", content: prompt }],
  });

  res.status(200).json({ description: response.choices[0].message.content });
}
