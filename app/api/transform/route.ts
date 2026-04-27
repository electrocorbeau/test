import OpenAI from "openai";
import { NextResponse } from "next/server";

const TRANSFORM_PRESETS: Record<string, string> = {
  punchlines:
    "Renforce les punchlines avec plus d'impact, comparaison inventive, fin de ligne qui claque. Garde la structure.",
  simplify:
    "Simplifie le flow: lignes plus directes, diction claire, respirations régulières. Garde le sens global.",
  variation:
    "Crée une variation crédible du texte, même thème mais formulations et schémas de rime alternatifs."
};

export async function POST(request: Request) {
  try {
    const { type, lyrics } = (await request.json()) as { type: string; lyrics: string };

    if (!TRANSFORM_PRESETS[type]) {
      return NextResponse.json({ error: "Type de transformation invalide." }, { status: 400 });
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({ error: "OPENAI_API_KEY manquante." }, { status: 500 });
    }

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const prompt = `Tu es topliner rap francophone.\n${TRANSFORM_PRESETS[type]}\n\nTexte source:\n${lyrics}\n\nRends uniquement le texte modifié.`;

    const response = await client.responses.create({
      model: "gpt-4.1-mini",
      input: prompt,
      temperature: 0.9
    });

    return NextResponse.json({ text: response.output_text ?? lyrics });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Transformation impossible." }, { status: 500 });
  }
}
