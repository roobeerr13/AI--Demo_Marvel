import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

export default async function handler(req, res) {
  if (req.method === "GET") {
    const tracks = await prisma.track.findMany();
    return res.status(200).json(tracks);
  }

  if (req.method === "POST") {
    const { title, artist } = req.body;
    const track = await prisma.track.create({ data: { title, artist } });
    return res.status(201).json(track);
  }
}
