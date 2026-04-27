import OpenAI from "openai";
import { NextResponse } from "next/server";
import { buildRapPrompt } from "@/lib/prompt";
import { AnalysisResult, GenerationInput, LyricsResult } from "@/lib/types";

function parseJsonSafe(content: string): LyricsResult {
  try {
    const data = JSON.parse(content);
    return {
      refrain: data.refrain ?? "",
      couplet: data.couplet ?? "",
      adlibs: data.adlibs ?? [],
      tips: data.tips ?? []
    };
  } catch {
    return { refrain: content, couplet: "", adlibs: [], tips: [] };
  }
}

export async function POST(request: Request) {
  try {
    const { analysis, direction, variant } = (await request.json()) as {
      analysis: AnalysisResult;
      direction: GenerationInput;
      variant?: string;
    };

    if (!analysis || !direction) {
      return NextResponse.json({ error: "Payload incomplet." }, { status: 400 });
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({ error: "OPENAI_API_KEY manquante." }, { status: 500 });
    }

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const prompt = buildRapPrompt(analysis, direction, variant);

    const response = await client.responses.create({
      model: "gpt-4.1-mini",
      input: prompt,
      temperature: 0.95
    });

    const content = response.output_text ?? "";
    const lyrics = parseJsonSafe(content);

    return NextResponse.json({ lyrics, raw: content });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Échec de génération des lyrics." }, { status: 500 });
  }
}
