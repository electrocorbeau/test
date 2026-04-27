export type VibeFilter = "all" | "dark" | "club" | "chill";

export type TrackInput = {
  artist: string;
  title: string;
  originalLine: string;
};

export type CamelotKey = {
  key: string;
  camelot: string;
};

export type TrackEnrichment = {
  bpm: number;
  musicalKey: CamelotKey;
  energy: number;
  mood: "dark" | "melodic" | "aggressive" | "chill";
  genre: string;
  category: "warm-up" | "build-up" | "peak time" | "cooldown";
};

export type AnalyzedTrack = TrackInput & TrackEnrichment;

export type SetTrack = AnalyzedTrack & {
  transitionNote: string;
};

export type SetGenerationResponse = {
  parsedCount: number;
  skippedLines: string[];
  analyzedTracks: AnalyzedTrack[];
  orderedSet: SetTrack[];
  explanation: string[];
  missingTrackSuggestions: string[];
  vibe: VibeFilter;
};
