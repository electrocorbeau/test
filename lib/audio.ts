import { execFile } from "node:child_process";
import { promisify } from "node:util";
import path from "node:path";
import fs from "node:fs";
import { AnalysisResult } from "./types";

const execFileAsync = promisify(execFile);

export class AudioAnalysisError extends Error {
  constructor(
    message: string,
    public readonly details: string,
    public readonly attemptedBinaries: string[]
  ) {
    super(message);
    this.name = "AudioAnalysisError";
  }
}

function getPythonCandidates() {
  const inVenv = path.join(process.cwd(), ".venv", "bin", "python");
  const candidates = [process.env.PYTHON_BIN, inVenv, "python3", "python"].filter(Boolean) as string[];

  return candidates.filter((candidate, idx) => {
    if (idx === 0 && process.env.PYTHON_BIN) return true;
    if (candidate === inVenv) return fs.existsSync(inVenv);
    return true;
  });
}

export async function analyzeAudioWithPython(filePath: string): Promise<AnalysisResult> {
  const scriptPath = path.join(process.cwd(), "scripts", "analyze_audio.py");
  const pythonBinaries = getPythonCandidates();
  const errors: string[] = [];

  for (const pythonBin of pythonBinaries) {
    try {
      const { stdout, stderr } = await execFileAsync(pythonBin, [scriptPath, filePath], {
        maxBuffer: 1024 * 1024
      });

      if (stderr?.trim()) {
        console.warn(`Audio analysis stderr (${pythonBin}):`, stderr);
      }

      return JSON.parse(stdout) as AnalysisResult;
    } catch (error) {
      const err = error as { message?: string; stderr?: string; code?: number | string };
      const line = `[${pythonBin}] code=${err.code ?? "unknown"} message=${err.message ?? "unknown"} stderr=${err.stderr ?? ""}`;
      errors.push(line);
    }
  }

  throw new AudioAnalysisError(
    "Python audio analysis failed.",
    errors.join("\n"),
    pythonBinaries
  );
}
