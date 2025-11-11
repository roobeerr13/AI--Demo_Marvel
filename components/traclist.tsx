import React, { useState } from "react";

type Track = { id: number; title: string; artist: string; createdAt?: string };

export default function TrackList({ initial = [] }: { initial?: Track[] }) {
  const [tracks, setTracks] = useState<Track[]>(initial);
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [loading, setLoading] = useState(false);

  const refresh = async () => {
    const res = await fetch("/api/tracks");
    if (res.ok) setTracks(await res.json());
  };

  async function createTrack(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/tracks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, artist }),
      });
      if (res.ok) {
        setTitle("");
        setArtist("");
        await refresh();
      } else {
        console.error("Create failed", await res.text());
      }
    } finally {
      setLoading(false);
    }
  }

  async function remove(id: number) {
    if (!confirm("Borrar track?")) return;
    const res = await fetch(`/api/tracks?id=${id}`, { method: "DELETE" });
    if (res.ok) await refresh();
    else console.error("Delete failed", await res.text());
  }

  async function generateDescription(id: number) {
    const t = tracks.find((x) => x.id === id);
    if (!t) return;
    const res = await fetch("/api/generate-description", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: t.title, artist: t.artist }),
    });
    const json = await res.json();
    if (res.ok) {
      alert(json.description || "Sin descripción");
    } else {
      alert(json.error || "Error generando descripción");
    }
  }

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-3">🎵 Tracks</h2>

      <form onSubmit={createTrack} className="mb-4">
        <input placeholder="Título" value={title} onChange={(e) => setTitle(e.target.value)} />
        <input placeholder="Artista" value={artist} onChange={(e) => setArtist(e.target.value)} />
        <button type="submit" disabled={loading}>
          {loading ? "Guardando..." : "Agregar"}
        </button>
      </form>

      <ul>
        {tracks.map((t) => (
          <li key={t.id} style={{ marginBottom: 8 }}>
            <strong>{t.title}</strong> — {t.artist}{" "}
            <button onClick={() => generateDescription(t.id)}>Descripción IA</button>{" "}
            <button onClick={() => remove(t.id)}>Borrar</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
