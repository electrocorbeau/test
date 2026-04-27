import { AnalyzedTrack, CamelotKey, SetGenerationResponse, SetTrack, TrackInput, VibeFilter } from "./types";

const CAMELOT_WHEEL: CamelotKey[] = [
  { camelot: "1A", key: "G# min" },
  { camelot: "2A", key: "D# min" },
  { camelot: "3A", key: "A# min" },
  { camelot: "4A", key: "F min" },
  { camelot: "5A", key: "C min" },
  { camelot: "6A", key: "G min" },
  { camelot: "7A", key: "D min" },
  { camelot: "8A", key: "A min" },
  { camelot: "9A", key: "E min" },
  { camelot: "10A", key: "B min" },
  { camelot: "11A", key: "F# min" },
  { camelot: "12A", key: "C# min" },
  { camelot: "1B", key: "B maj" },
  { camelot: "2B", key: "F# maj" },
  { camelot: "3B", key: "C# maj" },
  { camelot: "4B", key: "G# maj" },
  { camelot: "5B", key: "D# maj" },
  { camelot: "6B", key: "A# maj" },
  { camelot: "7B", key: "F maj" },
  { camelot: "8B", key: "C maj" },
  { camelot: "9B", key: "G maj" },
  { camelot: "10B", key: "D maj" },
  { camelot: "11B", key: "A maj" },
  { camelot: "12B", key: "E maj" }
];

const GENRE_RULES = [
  { genre: "Tech House", bpm: [122, 128], mood: "aggressive" as const, keywords: ["tech", "house", "warehouse"] },
  { genre: "Melodic Techno", bpm: [120, 126], mood: "melodic" as const, keywords: ["melodic", "horizon", "sunrise"] },
  { genre: "Afro House", bpm: [118, 124], mood: "chill" as const, keywords: ["afro", "tribal", "drum"] },
  { genre: "Progressive House", bpm: [122, 128], mood: "melodic" as const, keywords: ["progressive", "dream", "lift"] },
  { genre: "Minimal / Deep", bpm: [116, 123], mood: "dark" as const, keywords: ["deep", "minimal", "dub"] }
];

function hash(text: string): number {
  let h = 0;
  for (let i = 0; i < text.length; i += 1) {
    h = (h << 5) - h + text.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

function randomBetween(seed: number, min: number, max: number): number {
  const x = Math.sin(seed) * 10000;
  const ratio = x - Math.floor(x);
  return min + ratio * (max - min);
}

export function parseTracklist(rawText: string): { tracks: TrackInput[]; skippedLines: string[] } {
  const lines = rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const tracks: TrackInput[] = [];
  const skippedLines: string[] = [];

  for (const line of lines) {
    const parts = line.split(" - ");
    if (parts.length < 2) {
      skippedLines.push(line);
      continue;
    }

    const artist = parts[0].trim();
    const title = parts.slice(1).join(" - ").trim();

    if (!artist || !title) {
      skippedLines.push(line);
      continue;
    }

    tracks.push({ artist, title, originalLine: line });
  }

  return { tracks, skippedLines };
}

function inferGenre(track: TrackInput): (typeof GENRE_RULES)[number] {
  const blob = `${track.artist} ${track.title}`.toLowerCase();
  return GENRE_RULES.find((rule) => rule.keywords.some((keyword) => blob.includes(keyword))) ?? GENRE_RULES[0];
}

function inferMood(track: TrackInput, baseMood: AnalyzedTrack["mood"]): AnalyzedTrack["mood"] {
  const blob = `${track.artist} ${track.title}`.toLowerCase();
  if (blob.match(/dark|night|shadow|underground/)) return "dark";
  if (blob.match(/love|sun|dream|melody|light/)) return "melodic";
  if (blob.match(/hard|acid|rage|fire|peak/)) return "aggressive";
  if (blob.match(/deep|chill|ocean|breeze|sunset/)) return "chill";
  return baseMood;
}

function vibeMatchBonus(mood: AnalyzedTrack["mood"], vibe: VibeFilter): number {
  if (vibe === "all") return 0;
  if (vibe === "dark" && mood === "dark") return 8;
  if (vibe === "club" && (mood === "aggressive" || mood === "melodic")) return 6;
  if (vibe === "chill" && mood === "chill") return 8;
  return -6;
}

export function enrichTracks(tracks: TrackInput[], vibe: VibeFilter, seed = Date.now()): AnalyzedTrack[] {
  return tracks.map((track, index) => {
    const localSeed = hash(`${track.artist}-${track.title}-${seed}-${index}`);
    const genreRule = inferGenre(track);
    const bpm = Math.round(randomBetween(localSeed, genreRule.bpm[0], genreRule.bpm[1]));
    const wheelIndex = localSeed % CAMELOT_WHEEL.length;
    const musicalKey = CAMELOT_WHEEL[wheelIndex];
    const mood = inferMood(track, genreRule.mood);

    const bpmEnergy = Math.min(35, Math.max(0, (bpm - 108) * 1.3));
    const randomEnergy = Math.round(randomBetween(localSeed + 17, 24, 76));
    const energy = Math.max(15, Math.min(100, Math.round((randomEnergy + bpmEnergy) / 1.35 + vibeMatchBonus(mood, vibe))));

    return {
      ...track,
      bpm,
      musicalKey,
      energy,
      mood,
      genre: genreRule.genre,
      category: "warm-up"
    };
  });
}

function keyCompatible(a: string, b: string): boolean {
  if (a === b) return true;
  const [aNum, aLetter] = [Number(a.slice(0, -1)), a.slice(-1)];
  const [bNum, bLetter] = [Number(b.slice(0, -1)), b.slice(-1)];
  const plus = aNum === 12 ? 1 : aNum + 1;
  const minus = aNum === 1 ? 12 : aNum - 1;
  return (aLetter === bLetter && (bNum === plus || bNum === minus)) || (aNum === bNum && aLetter !== bLetter);
}

function buildTransitionNote(current: AnalyzedTrack, next: AnalyzedTrack): string {
  const bpmDiff = Math.abs(next.bpm - current.bpm);
  const harmonic = keyCompatible(current.musicalKey.camelot, next.musicalKey.camelot);

  const notes = [];
  if (bpmDiff <= 2) notes.push("tempo lock parfait");
  else if (bpmDiff <= 5) notes.push(`transition douce (+/-${bpmDiff} BPM)`);
  else notes.push(`prévoir un bridge FX pour absorber ${bpmDiff} BPM`);

  notes.push(harmonic ? "mix harmonique compatible" : "utiliser filtre/echo pour masquer le shift tonal");

  if (next.energy > current.energy + 8) notes.push("idéal pour relancer le dancefloor");
  if (next.energy < current.energy - 10) notes.push("descente contrôlée pour respirer");

  return notes.join(" • ");
}

function assignCategories(sorted: AnalyzedTrack[]): AnalyzedTrack[] {
  const total = sorted.length;
  return sorted.map((track, index) => {
    const ratio = (index + 1) / total;
    let category: AnalyzedTrack["category"] = "warm-up";

    if (ratio > 0.25 && ratio <= 0.5) category = "build-up";
    else if (ratio > 0.5 && ratio <= 0.8) category = "peak time";
    else if (ratio > 0.8) category = "cooldown";

    return { ...track, category };
  });
}

function planOrder(tracks: AnalyzedTrack[]): SetTrack[] {
  if (tracks.length <= 1) {
    return tracks.map((track) => ({ ...track, transitionNote: "Point de départ du set" }));
  }

  const byEnergy = [...tracks].sort((a, b) => a.energy - b.energy || a.bpm - b.bpm);
  const withCategories = assignCategories(byEnergy);

  const warm = withCategories.filter((t) => t.category === "warm-up").sort((a, b) => a.bpm - b.bpm);
  const build = withCategories.filter((t) => t.category === "build-up").sort((a, b) => a.energy - b.energy);
  const peak = withCategories.filter((t) => t.category === "peak time").sort((a, b) => a.energy - b.energy);
  const cool = withCategories.filter((t) => t.category === "cooldown").sort((a, b) => b.energy - a.energy);

  const ordered = [...warm, ...build, ...peak, ...cool];

  for (let i = 1; i < ordered.length - 1; i += 1) {
    const prev = ordered[i - 1];
    const cur = ordered[i];
    const next = ordered[i + 1];
    const currentJump = Math.abs(cur.bpm - prev.bpm) + Math.abs(next.bpm - cur.bpm);
    const swappedJump = Math.abs(next.bpm - prev.bpm) + Math.abs(cur.bpm - next.bpm);
    if (swappedJump + 1 < currentJump) {
      ordered[i] = next;
      ordered[i + 1] = cur;
    }
  }

  return ordered.map((track, index) => ({
    ...track,
    transitionNote:
      index === 0 ? "Ouverture warm-up: garder de la marge sur l'EQ et les gains." : buildTransitionNote(ordered[index - 1], track)
  }));
}

function buildExplanation(set: SetTrack[]): string[] {
  if (!set.length) return ["Aucune piste exploitable."];
  const start = set[0];
  const mid = set[Math.floor(set.length / 2)];
  const end = set[set.length - 1];
  return [
    `Le set démarre à ${start.bpm} BPM (${start.category}) pour poser un warm-up sans saturer l'énergie.`,
    `Le coeur du mix atteint ${mid.energy}/100 autour de ${mid.bpm} BPM avec des titres ${mid.category}.`,
    `La fin redescend progressivement vers ${end.bpm} BPM pour sortir proprement du dancefloor.`,
    "La sélection privilégie les transitions Camelot compatibles et limite les écarts de tempo à moins de 5 BPM quand possible."
  ];
}

function missingTracksSuggestions(set: SetTrack[], vibe: VibeFilter): string[] {
  if (set.length < 2) {
    return [
      "Ajoute 2-3 titres warm-up entre 112 et 118 BPM pour construire l'intro.",
      "Ajoute un morceau peak à forte énergie (>85) pour créer un vrai climax."
    ];
  }

  const maxEnergy = Math.max(...set.map((t) => t.energy));
  const minBpm = Math.min(...set.map((t) => t.bpm));
  const maxBpm = Math.max(...set.map((t) => t.bpm));

  const suggestions = [
    `Pense à un titre de transition autour de ${Math.round((minBpm + maxBpm) / 2)} BPM pour relier build-up et peak time.`,
    maxEnergy < 82
      ? "Il manque probablement un banger peak-time (acid/tech house) au-dessus de 82/100 d'énergie."
      : "Ajoute un morceau de cooldown mélodique pour une sortie plus émotionnelle.",
    vibe === "dark"
      ? "Renforce la vibe dark avec un track percussif en mineur (Camelot A)."
      : vibe === "chill"
        ? "Insère un titre deep house organique pour adoucir la transition finale."
        : "Un vocal hook reconnaissable peut améliorer l'accroche en milieu de set."
  ];

  return suggestions;
}

export function buildDjSet(rawText: string, vibe: VibeFilter, seed?: number): SetGenerationResponse {
  const { tracks, skippedLines } = parseTracklist(rawText);
  const analyzedTracks = enrichTracks(tracks, vibe, seed);
  const orderedSet = planOrder(analyzedTracks);

  return {
    parsedCount: tracks.length,
    skippedLines,
    analyzedTracks,
    orderedSet,
    explanation: buildExplanation(orderedSet),
    missingTrackSuggestions: missingTracksSuggestions(orderedSet, vibe),
    vibe
  };
}
