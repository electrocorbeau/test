"use client";

import { useMemo, useState } from "react";
import { Download, FileUp, RefreshCcw, Sparkles } from "lucide-react";
import { SetGenerationResponse, VibeFilter } from "@/lib/types";

const SAMPLE_TEXT = `Anyma - Pictures Of You
Mau P - Drugs From Amsterdam
ARTBAT - Horizon
Dom Dolla - Saving Up
Vintage Culture - Weak`;

export default function Home() {
  const [rawText, setRawText] = useState(SAMPLE_TEXT);
  const [vibe, setVibe] = useState<VibeFilter>("all");
  const [result, setResult] = useState<SetGenerationResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const stats = useMemo(() => {
    if (!result?.orderedSet.length) return null;
    const bpms = result.orderedSet.map((t) => t.bpm);
    const energies = result.orderedSet.map((t) => t.energy);
    return {
      bpmRange: `${Math.min(...bpms)}-${Math.max(...bpms)} BPM`,
      avgEnergy: Math.round(energies.reduce((a, b) => a + b, 0) / energies.length)
    };
  }, [result]);

  async function handleGenerate(seed = Date.now()) {
    setLoading(true);
    setError(null);

    const res = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rawText, vibe, seed })
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error ?? "Unexpected error");
      setResult(null);
      return;
    }

    setResult(data);
  }

  function importTxt(file: File) {
    const reader = new FileReader();
    reader.onload = () => setRawText(String(reader.result ?? ""));
    reader.readAsText(file);
  }

  function exportAs(format: "txt" | "json" | "m3u") {
    if (!result) return;
    const base = result.orderedSet.map((track, i) => `${i + 1}. ${track.artist} - ${track.title}`);

    let content = "";
    let fileName = "dj-set";
    let mime = "text/plain;charset=utf-8";

    if (format === "txt") {
      content = base.join("\n");
      fileName += ".txt";
    }

    if (format === "json") {
      content = JSON.stringify(result, null, 2);
      fileName += ".json";
      mime = "application/json;charset=utf-8";
    }

    if (format === "m3u") {
      content = `#EXTM3U\n${result.orderedSet.map((t) => `#EXTINF:-1,${t.artist} - ${t.title}\n${t.artist} - ${t.title}`).join("\n")}`;
      fileName += ".m3u";
    }

    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="mx-auto max-w-7xl space-y-5 px-4 py-6 md:px-8">
      <header className="panel">
        <p className="label">AI DJ Set Builder</p>
        <h1 className="mt-1 text-3xl font-bold">Auto-generate a professional DJ set from plain text.</h1>
        <p className="mt-2 max-w-3xl text-white/70">
          Paste a tracklist (`Artist - Title`), enrich metadata (BPM, key, mood, genre), and build a progression-ready set with harmonic
          transitions.
        </p>
      </header>

      <section className="grid gap-4 lg:grid-cols-[1.1fr_1fr]">
        <div className="panel space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">1) Input panel</h2>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/20 px-3 py-1.5 text-sm hover:bg-white/5">
              <FileUp className="h-4 w-4" /> Import .txt
              <input
                type="file"
                className="hidden"
                accept=".txt,text/plain"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) importTxt(file);
                }}
              />
            </label>
          </div>

          <textarea
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            className="h-64 w-full rounded-xl border border-white/20 bg-black/30 p-3 font-mono text-sm"
          />

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={vibe}
              onChange={(e) => setVibe(e.target.value as VibeFilter)}
              className="rounded-lg border border-white/20 bg-black/40 px-3 py-2 text-sm"
            >
              <option value="all">All vibes</option>
              <option value="dark">Dark</option>
              <option value="club">Club</option>
              <option value="chill">Chill</option>
            </select>

            <button onClick={() => handleGenerate()} disabled={loading} className="btn-primary">
              <Sparkles className="h-4 w-4" /> {loading ? "Generating..." : "Generate set"}
            </button>
            <button onClick={() => handleGenerate(Date.now() + 999)} disabled={loading} className="btn-secondary">
              <RefreshCcw className="h-4 w-4" /> Regenerate set
            </button>
          </div>

          {error && <p className="rounded-lg border border-red-400/50 bg-red-500/10 p-2 text-sm text-red-200">{error}</p>}
        </div>

        <div className="panel">
          <h2 className="mb-3 text-lg font-semibold">2) Track analysis table</h2>
          {!result && <p className="text-white/60">Run generation to analyze tracks.</p>}
          {result && (
            <div className="max-h-[400px] overflow-auto rounded-xl border border-white/10">
              <table className="w-full text-left text-sm">
                <thead className="sticky top-0 bg-black/80 text-white/70">
                  <tr>
                    <th className="px-3 py-2">Track</th>
                    <th className="px-3 py-2">BPM</th>
                    <th className="px-3 py-2">Key</th>
                    <th className="px-3 py-2">Energy</th>
                    <th className="px-3 py-2">Mood</th>
                    <th className="px-3 py-2">Genre</th>
                    <th className="px-3 py-2">Category</th>
                  </tr>
                </thead>
                <tbody>
                  {result.analyzedTracks.map((track) => (
                    <tr key={track.originalLine} className="border-t border-white/10">
                      <td className="px-3 py-2">{track.artist} - {track.title}</td>
                      <td className="px-3 py-2">{track.bpm}</td>
                      <td className="px-3 py-2">{track.musicalKey.camelot}</td>
                      <td className="px-3 py-2">{track.energy}</td>
                      <td className="px-3 py-2 capitalize">{track.mood}</td>
                      <td className="px-3 py-2">{track.genre}</td>
                      <td className="px-3 py-2 capitalize">{track.category}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      <section className="panel space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold">3) Generated set timeline</h2>
          <div className="flex gap-2">
            <button onClick={() => exportAs("txt")} className="btn-secondary" disabled={!result}><Download className="h-4 w-4" /> Export TXT</button>
            <button onClick={() => exportAs("json")} className="btn-secondary" disabled={!result}><Download className="h-4 w-4" /> Export JSON</button>
            <button onClick={() => exportAs("m3u")} className="btn-secondary" disabled={!result}><Download className="h-4 w-4" /> Export Playlist</button>
          </div>
        </div>

        {stats && (
          <div className="grid gap-3 sm:grid-cols-3">
            <Metric label="Tracks parsed" value={String(result?.parsedCount ?? 0)} />
            <Metric label="Tempo range" value={stats.bpmRange} />
            <Metric label="Average energy" value={`${stats.avgEnergy}/100`} />
          </div>
        )}

        {!result && <p className="text-white/60">Your optimized track order will appear here.</p>}

        {result && (
          <>
            <div className="grid gap-2">
              {result.orderedSet.map((track, i) => (
                <article key={`${track.originalLine}-${i}`} className="rounded-xl border border-white/10 bg-black/25 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-medium">#{i + 1} {track.artist} - {track.title}</p>
                    <p className="text-sm text-white/70">{track.bpm} BPM · {track.musicalKey.camelot} · Energy {track.energy}</p>
                  </div>
                  <p className="mt-1 text-xs uppercase tracking-wide text-cyan/80">{track.category}</p>
                  <p className="mt-2 text-sm text-white/75">Transition note: {track.transitionNote}</p>
                </article>
              ))}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <p className="label mb-2">Why this order</p>
                <ul className="space-y-1 text-sm text-white/80">
                  {result.explanation.map((item) => <li key={item}>• {item}</li>)}
                </ul>
              </div>
              <div>
                <p className="label mb-2">Suggestions for missing tracks</p>
                <ul className="space-y-1 text-sm text-white/80">
                  {result.missingTrackSuggestions.map((item) => <li key={item}>• {item}</li>)}
                </ul>
              </div>
            </div>
          </>
        )}
      </section>
    </main>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-black/20 p-3">
      <p className="label">{label}</p>
      <p className="mt-1 text-lg font-semibold">{value}</p>
    </div>
  );
}
