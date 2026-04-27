"use client";

import { useMemo, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Loader2, Sparkles, WandSparkles } from "lucide-react";
import { Waveform } from "@/components/Waveform";
import { AnalysisResult, GenerationInput, LyricsResult } from "@/lib/types";

const defaultDirection: GenerationInput = {
  themes: [],
  artists: [],
  technique: "technique",
  flowSpeed: "médium",
  flowStyle: "fluide"
};

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [lyrics, setLyrics] = useState<LyricsResult | null>(null);
  const [themesInput, setThemesInput] = useState("street life, ambition, vision");
  const [artistsInput, setArtistsInput] = useState("Gazo, La Fève, Ziak");
  const [direction, setDirection] = useState<GenerationInput>(defaultDirection);
  const [loadingAnalyze, setLoadingAnalyze] = useState(false);
  const [loadingGenerate, setLoadingGenerate] = useState(false);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    multiple: false,
    accept: { "audio/mpeg": [".mp3"], "audio/wav": [".wav"] },
    onDrop: (accepted) => {
      const selected = accepted[0] ?? null;
      setFile(selected);
      setAnalysis(null);
      setLyrics(null);
    }
  });

  const descriptor = useMemo(() => {
    if (!analysis) return "Aucune analyse encore.";
    return analysis.descriptor;
  }, [analysis]);

  const parseCsv = (value: string) =>
    value
      .split(",")
      .map((v) => v.trim())
      .filter(Boolean);

  async function runAnalyze() {
    if (!file) return;
    setLoadingAnalyze(true);

    const formData = new FormData();
    formData.append("audio", file);

    const res = await fetch("/api/analyze", { method: "POST", body: formData });
    const data = await res.json();

    setLoadingAnalyze(false);
    if (!res.ok) {
      const tips = Array.isArray(data.troubleshooting) ? `\n\nChecklist:\n- ${data.troubleshooting.join("\n- ")}` : "";
      const details = data.details ? `\n\nDétails techniques:\n${data.details}` : "";
      alert(`${data.error ?? "Erreur analyse"}${tips}${details}`);
      return;
    }

    setAnalysis(data.analysis);
    setFileUrl(data.fileUrl);
  }

  async function runGenerate(variant?: string) {
    if (!analysis) return;

    setLoadingGenerate(true);
    const payload = {
      analysis,
      direction: {
        ...direction,
        themes: parseCsv(themesInput),
        artists: parseCsv(artistsInput)
      },
      variant
    };

    const res = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const data = await res.json();
    setLoadingGenerate(false);

    if (!res.ok) {
      alert(data.error ?? "Erreur génération");
      return;
    }

    setLyrics(data.lyrics);
  }

  async function transformLyrics(type: "punchlines" | "simplify" | "variation") {
    if (!lyrics) return;

    const combined = `REFRAIN\n${lyrics.refrain}\n\nCOUPLET\n${lyrics.couplet}`;
    const res = await fetch("/api/transform", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, lyrics: combined })
    });
    const data = await res.json();

    if (!res.ok) {
      alert(data.error ?? "Erreur transformation");
      return;
    }

    setLyrics({ ...lyrics, couplet: data.text, refrain: lyrics.refrain });
  }

  return (
    <main className="mx-auto min-h-screen max-w-6xl space-y-4 px-4 py-6 md:px-8">
      <header className="panel">
        <h1 className="text-2xl font-bold md:text-3xl">Rap Lyric Lab</h1>
        <p className="mt-2 text-white/70">
          Analyse ton instru, capte l&apos;ambiance, puis génère des lyrics rap performants (refrain + couplet).
        </p>
      </header>

      <section className="panel">
        <h2 className="mb-3 text-lg font-semibold">1) Upload</h2>
        <div
          {...getRootProps()}
          className={`rounded-2xl border border-dashed p-8 text-center transition ${
            isDragActive ? "border-accent bg-accent/10" : "border-white/20 bg-black/20"
          }`}
        >
          <input {...getInputProps()} />
          <p>{file ? `Fichier: ${file.name}` : "Glisse un MP3/WAV ici ou clique pour charger"}</p>
        </div>

        <div className="mt-4 flex gap-3">
          <button
            onClick={runAnalyze}
            disabled={!file || loadingAnalyze}
            className="rounded-xl bg-accent px-4 py-2 font-medium disabled:opacity-50"
          >
            {loadingAnalyze ? <Loader2 className="inline animate-spin" /> : "Analyser"}
          </button>
        </div>

        <div className="mt-5">{fileUrl && <Waveform url={fileUrl} />}</div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="panel">
          <h2 className="mb-3 text-lg font-semibold">2) Analyse</h2>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <Card label="BPM" value={analysis ? String(analysis.bpm) : "-"} />
            <Card label="Tonalité" value={analysis ? `${analysis.key} ${analysis.scale}` : "-"} />
            <Card label="Mood" value={analysis?.mood ?? "-"} />
            <Card label="Énergie RMS" value={analysis ? analysis.rmsEnergy.toFixed(3) : "-"} />
          </div>
          <p className="mt-4 rounded-xl border border-white/10 bg-black/20 p-3 text-sm text-white/80">{descriptor}</p>
        </div>

        <div className="panel">
          <h2 className="mb-3 text-lg font-semibold">3) Direction artistique</h2>
          <Field label="Thèmes (virgules)">
            <input
              value={themesInput}
              onChange={(e) => setThemesInput(e.target.value)}
              className="w-full rounded-lg border border-white/20 bg-black/40 px-3 py-2"
            />
          </Field>
          <Field label="Artistes de référence">
            <input
              value={artistsInput}
              onChange={(e) => setArtistsInput(e.target.value)}
              className="w-full rounded-lg border border-white/20 bg-black/40 px-3 py-2"
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <SelectField
              label="Niveau technique"
              value={direction.technique}
              onChange={(v) => setDirection((d) => ({ ...d, technique: v as GenerationInput["technique"] }))}
              options={["simple", "technique", "expérimental"]}
            />
            <SelectField
              label="Vitesse flow"
              value={direction.flowSpeed}
              onChange={(v) => setDirection((d) => ({ ...d, flowSpeed: v as GenerationInput["flowSpeed"] }))}
              options={["lent", "médium", "rapide"]}
            />
            <SelectField
              label="Type flow"
              value={direction.flowStyle}
              onChange={(v) => setDirection((d) => ({ ...d, flowStyle: v as GenerationInput["flowStyle"] }))}
              options={["saccadé", "fluide", "répétitif"]}
            />
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <ActionButton onClick={() => runGenerate()} disabled={!analysis || loadingGenerate}>
              <Sparkles className="h-4 w-4" /> Générer
            </ActionButton>
            <ActionButton onClick={() => runGenerate("variation auto")}>Regénérer</ActionButton>
          </div>
        </div>
      </section>

      <section className="panel">
        <h2 className="mb-3 text-lg font-semibold">4) Résultat</h2>
        {loadingGenerate && <p className="text-white/60">Génération en cours...</p>}
        {!lyrics && !loadingGenerate && <p className="text-white/60">Aucun texte généré.</p>}

        {lyrics && (
          <div className="space-y-4">
            <div>
              <p className="label mb-2">Refrain</p>
              <pre className="whitespace-pre-wrap rounded-xl border border-cyan/30 bg-cyan/10 p-4 text-sm">{lyrics.refrain}</pre>
            </div>
            <div>
              <p className="label mb-2">Couplet</p>
              <pre className="whitespace-pre-wrap rounded-xl border border-accent/30 bg-accent/10 p-4 text-sm">{lyrics.couplet}</pre>
            </div>
            <div className="flex flex-wrap gap-2">
              <ActionButton onClick={() => transformLyrics("punchlines")}>
                <WandSparkles className="h-4 w-4" /> Améliorer punchlines
              </ActionButton>
              <ActionButton onClick={() => transformLyrics("simplify")}>Simplifier flow</ActionButton>
              <ActionButton onClick={() => transformLyrics("variation")}>Variation auto</ActionButton>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

function Card({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-black/20 p-3">
      <p className="label">{label}</p>
      <p className="mt-1 text-base font-semibold capitalize">{value}</p>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="mb-3 block">
      <span className="label mb-1 block">{label}</span>
      {children}
    </label>
  );
}

function SelectField({
  label,
  value,
  options,
  onChange
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <Field label={label}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-white/20 bg-black/40 px-3 py-2"
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </Field>
  );
}

function ActionButton({
  children,
  onClick,
  disabled
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-black/40 px-3 py-2 text-sm hover:bg-white/10 disabled:opacity-50"
    >
      {children}
    </button>
  );
}
