import { NextResponse } from "next/server";
import path from "node:path";
import fs from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { analyzeAudioWithPython, AudioAnalysisError } from "@/lib/audio";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("audio") as File | null;

    if (!file) {
      return NextResponse.json({ error: "Fichier audio manquant." }, { status: 400 });
    }

    const ext = file.name.split(".").pop()?.toLowerCase();
    if (!ext || !["mp3", "wav"].includes(ext)) {
      return NextResponse.json({ error: "Format non supporté. Utilise MP3 ou WAV." }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const fileName = `${randomUUID()}.${ext}`;
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(uploadDir, { recursive: true });
    const fullPath = path.join(uploadDir, fileName);
    await fs.writeFile(fullPath, buffer);

    const analysis = await analyzeAudioWithPython(fullPath);
    return NextResponse.json({ analysis, fileUrl: `/uploads/${fileName}` });
  } catch (error) {
    console.error(error);

    if (error instanceof AudioAnalysisError) {
      return NextResponse.json(
        {
          error: "Échec analyse audio Python. Active le venv et installe les dépendances.",
          troubleshooting: [
            "python3 -m venv .venv",
            "source .venv/bin/activate",
            "pip install -r requirements.txt",
            "npm run dev"
          ],
          details: error.details,
          pythonCandidates: error.attemptedBinaries
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: "Échec analyse audio inattendu." },
      { status: 500 }
    );
  }
}
