import { AnalysisResult, GenerationInput } from "./types";

export function buildRapPrompt(analysis: AnalysisResult, direction: GenerationInput, variant?: string) {
  const themes = direction.themes.join(", ") || "ambition, survie, vision";
  const artists = direction.artists.join(", ") || "Aucun artiste mentionné";

  return `Tu es auteur rap francophone moderne (drill/trap/new wave), pas chanteur pop.

Contexte instru:
- BPM: ${analysis.bpm}
- Tonalité: ${analysis.key} ${analysis.scale}
- Énergie RMS: ${analysis.rmsEnergy.toFixed(3)}
- Mood: ${analysis.mood}
- Description vibe: ${analysis.descriptor}
- Sections: ${analysis.sections.map((s) => `${s.label} (${s.start.toFixed(1)}s-${s.end.toFixed(1)}s)`).join(" / ")}

Direction artistique:
- Thèmes: ${themes}
- Artistes de référence: ${artists}
- Niveau technique: ${direction.technique}
- Vitesse de flow: ${direction.flowSpeed}
- Type de flow: ${direction.flowStyle}
- Variante demandée: ${variant ?? "standard"}

Contraintes RAP strictes:
1) Écrire en français rap crédible, actuel, naturel.
2) Phrases courtes/moyennes (faciles à rapper), respiration claire.
3) Ajouter répétitions stratégiques, assonances, rimes internes.
4) Inclure des punchlines marquantes sans clichés IA.
5) Pas de registre chant/pop.
6) Générer exactement:
   - Refrain: 6 à 8 lignes, simple, mémorisable, répétitif.
   - Couplet: 16 lignes, calibré flow et débit.
7) Utiliser une mise en forme propre avec sauts de ligne.

Réponds strictement en JSON:
{
  "refrain": "...",
  "couplet": "...",
  "adlibs": ["..."],
  "tips": ["..."]
}`;
}
