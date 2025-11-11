import { PrismaClient } from "@prisma/client";
import type { NextApiRequest, NextApiResponse } from "next";
const prisma = new PrismaClient();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    if (req.method === "GET") {
      const tracks = await prisma.track.findMany({ orderBy: { createdAt: "desc" } });
      return res.status(200).json(tracks);
    }

    if (req.method === "POST") {
      const { title, artist } = req.body || {};
      if (!title || !artist) return res.status(400).json({ error: "title and artist required" });
      const track = await prisma.track.create({ data: { title, artist } });
      return res.status(201).json(track);
    }

    if (req.method === "PUT") {
      const { id, title, artist } = req.body || {};
      if (!id) return res.status(400).json({ error: "id required" });
      const track = await prisma.track.update({ where: { id: Number(id) }, data: { title, artist } });
      return res.status(200).json(track);
    }

    if (req.method === "DELETE") {
      // allow id in query or body
      const id = req.query.id || (req.body && req.body.id);
      if (!id) return res.status(400).json({ error: "id required" });
      await prisma.track.delete({ where: { id: Number(id) } });
      return res.status(200).json({ ok: true });
    }

    res.setHeader("Allow", ["GET", "POST", "PUT", "DELETE"]);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "internal" });
  }
}
