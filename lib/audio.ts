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

function getPythonCandidates(): string[] {
  const projectRoot = process.cwd();

  const windowsVenvPython = path.resolve(projectRoot, ".venv", "Scripts", "python.exe");
  const unixVenvPython = path.resolve(projectRoot, ".venv", "bin", "python");

  const rawCandidates = [
    process.env.PYTHON_BIN,
    windowsVenvPython,
    unixVenvPython,
    "python3",
    "python"
  ].filter(Boolean) as string[];

  const resolved: string[] = [];
  for (const candidate of rawCandidates) {
    const isCommand = candidate === "python" || candidate === "python3";
    if (isCommand) {
      resolved.push(candidate);
      continue;
    }

    // Candidate may already be absolute or relative; normalize for cross-platform safety.
    const abs = path.isAbsolute(candidate) ? candidate : path.resolve(projectRoot, candidate);
    if (fs.existsSync(abs)) {
      resolved.push(abs);
    }
  }

  // De-duplicate while preserving order.
  return Array.from(new Set(resolved));
}

export async function analyzeAudioWithPython(filePath: string): Promise<AnalysisResult> {
  const scriptPath = path.resolve(process.cwd(), "scripts", "analyze_audio.py");
  const absoluteAudioPath = path.resolve(filePath);
  const pythonBinaries = getPythonCandidates();
  const errors: string[] = [];

  if (pythonBinaries.length === 0) {
    throw new AudioAnalysisError(
      "No Python interpreter found.",
      "Aucun binaire Python détecté (.venv/Scripts/python.exe, .venv/bin/python, python3, python).",
      []
    );
  }

  console.info("[audio] Starting analysis", {
    scriptPath,
    absoluteAudioPath,
    pythonBinaries
  });

  for (const pythonBin of pythonBinaries) {
    try {
      console.info(`[audio] Trying Python interpreter: ${pythonBin}`);

      const { stdout, stderr } = await execFileAsync(pythonBin, [scriptPath, absoluteAudioPath], {
        windowsHide: true,
        maxBuffer: 2 * 1024 * 1024
      });

      if (stderr?.trim()) {
        console.warn(`[audio] Python stderr (${pythonBin}): ${stderr}`);
      }

      const parsed = JSON.parse(stdout) as AnalysisResult;
      console.info(`[audio] Analysis success with ${pythonBin}`);
      return parsed;
    } catch (error) {
      const err = error as {
        message?: string;
        stderr?: string;
        stdout?: string;
        code?: number | string;
        errno?: number;
      };

      const logLine = [
        `[${pythonBin}]`,
        `code=${err.code ?? "unknown"}`,
        `errno=${err.errno ?? "unknown"}`,
        `message=${err.message ?? "unknown"}`,
        `stderr=${(err.stderr ?? "").trim()}`,
        `stdout=${(err.stdout ?? "").trim()}`
      ].join(" ");

      console.error(`[audio] Analysis failed with ${pythonBin}:`, logLine);
      errors.push(logLine);
    }
  }

  throw new AudioAnalysisError("Python audio analysis failed.", errors.join("\n"), pythonBinaries);
}
