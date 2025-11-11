import { useState, useEffect } from "react";

export default function Home() {
  const [tracks, setTracks] = useState([]);

  const fetchTracks = async () => {
    const res = await fetch("/api/tracks");
    setTracks(await res.json());
  };

  useEffect(() => { fetchTracks(); }, []);

  return (
    <main className="p-6">
      <h1 className="text-2xl font-bold mb-4">🎵 MarvelPoint AI Demo</h1>
      <ul>
        {tracks.map(t => (
          <li key={t.id}>
            {t.title} - {t.artist}
          </li>
        ))}
      </ul>
    </main>
  );
}
