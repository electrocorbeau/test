import { NextResponse } from "next/server";
import { buildDjSet } from "@/lib/dj";
import { VibeFilter } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const { rawText, vibe = "all", seed } = (await request.json()) as {
      rawText?: string;
      vibe?: VibeFilter;
      seed?: number;
    };

    if (!rawText || !rawText.trim()) {
      return NextResponse.json({ error: "Tracklist vide. Colle une liste 'Artist - Title'." }, { status: 400 });
    }

    const allowedVibes: VibeFilter[] = ["all", "dark", "club", "chill"];
    const selectedVibe = allowedVibes.includes(vibe) ? vibe : "all";

    const result = buildDjSet(rawText, selectedVibe, seed);

    if (!result.parsedCount) {
      return NextResponse.json(
        {
          error: "Aucune ligne valide détectée. Format attendu: Artist - Title",
          skippedLines: result.skippedLines
        },
        { status: 400 }
      );
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Impossible de générer le set DJ." }, { status: 500 });
  }
}
