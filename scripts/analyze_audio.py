#!/usr/bin/env python3
import json
import sys
import numpy as np
import librosa


def classify_mood(bpm: float, rms: float, is_minor: bool):
    if bpm > 150 and rms > 0.08:
        return "agressif"
    if bpm > 125 and rms > 0.07:
        return "énergique"
    if is_minor and rms < 0.05:
        return "mélancolique"
    if is_minor:
        return "sombre"
    return "planant"


def key_to_text(y, sr):
    chroma = librosa.feature.chroma_stft(y=y, sr=sr)
    chroma_mean = chroma.mean(axis=1)
    pitch_classes = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]
    key_idx = int(np.argmax(chroma_mean))
    key = pitch_classes[key_idx]

    major_template = np.array([6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88])
    minor_template = np.array([6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17])

    major_score = np.correlate(np.roll(chroma_mean, -key_idx), major_template)[0]
    minor_score = np.correlate(np.roll(chroma_mean, -key_idx), minor_template)[0]

    scale = "major" if major_score >= minor_score else "minor"
    return key, scale


def detect_sections(y, sr):
    duration = librosa.get_duration(y=y, sr=sr)
    boundaries = [0.0, duration * 0.15, duration * 0.45, duration]
    labels = ["intro", "drop", "loop"]
    sections = []

    for i, label in enumerate(labels):
        sections.append(
            {
                "label": label,
                "start": float(boundaries[i]),
                "end": float(boundaries[i + 1]),
            }
        )
    return sections


def descriptor_from_features(bpm, scale, rms, mood):
    energy = "faible" if rms < 0.045 else "moyenne" if rms < 0.08 else "élevée"
    tonalite = "mineur" if scale == "minor" else "majeur"
    return f"{int(round(bpm))} BPM, {tonalite}, énergie {energy} -> ambiance {mood}, urbaine, taillée pour le rap."


def main():
    if len(sys.argv) != 2:
        raise SystemExit("Usage: analyze_audio.py <audio_file>")

    audio_path = sys.argv[1]
    y, sr = librosa.load(audio_path, sr=None, mono=True)

    tempo, _ = librosa.beat.beat_track(y=y, sr=sr)
    rms = float(np.mean(librosa.feature.rms(y=y)))
    key, scale = key_to_text(y, sr)
    mood = classify_mood(float(tempo), rms, scale == "minor")
    sections = detect_sections(y, sr)

    result = {
        "bpm": int(round(float(tempo))),
        "key": key,
        "scale": scale,
        "rmsEnergy": rms,
        "mood": mood,
        "sections": sections,
        "descriptor": descriptor_from_features(float(tempo), scale, rms, mood),
    }

    print(json.dumps(result))


if __name__ == "__main__":
    main()
