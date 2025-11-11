import React from "react";
import TrackList from "../components/traclist";

export default function Home() {
  return (
    <main className="p-6">
      <h1 className="text-2xl font-bold mb-4">🎵 MarvelPoint AI Demo</h1>
      <TrackList />
    </main>
  );
}
