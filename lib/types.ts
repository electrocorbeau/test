export type Mood = "sombre" | "agressif" | "mélancolique" | "planant" | "énergique";

export type AnalysisResult = {
  bpm: number;
  key: string;
  scale: "major" | "minor";
  rmsEnergy: number;
  mood: Mood;
  sections: { label: string; start: number; end: number }[];
  descriptor: string;
};

export type GenerationInput = {
  themes: string[];
  artists: string[];
  technique: "simple" | "technique" | "expérimental";
  flowSpeed: "lent" | "médium" | "rapide";
  flowStyle: "saccadé" | "fluide" | "répétitif";
};

export type LyricsResult = {
  refrain: string;
  couplet: string;
  adlibs?: string[];
  tips?: string[];
};
