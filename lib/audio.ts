import { execFile } from "node:child_process";
import { promisify } from "node:util";
import path from "node:path";
import { AnalysisResult } from "./types";

const execFileAsync = promisify(execFile);

export async function analyzeAudioWithPython(filePath: string): Promise<AnalysisResult> {
  const scriptPath = path.join(process.cwd(), "scripts", "analyze_audio.py");

  const { stdout, stderr } = await execFileAsync("python3", [scriptPath, filePath], {
    maxBuffer: 1024 * 1024
  });

  if (stderr && stderr.trim()) {
    console.warn("Audio analysis stderr:", stderr);
  }

  const parsed = JSON.parse(stdout) as AnalysisResult;
  return parsed;
}
