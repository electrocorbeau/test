"use client";

import { useEffect, useRef } from "react";
import WaveSurfer from "wavesurfer.js";

type Props = {
  url: string | null;
};

export function Waveform({ url }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!containerRef.current || !url) return;

    const wave = WaveSurfer.create({
      container: containerRef.current,
      waveColor: "#2a2f3a",
      progressColor: "#7c3aed",
      cursorColor: "#22d3ee",
      height: 90,
      barWidth: 2,
      barGap: 2,
      barRadius: 4
    });

    wave.load(url);
    return () => wave.destroy();
  }, [url]);

  return (
    <div>
      <div className="label mb-2">Waveform</div>
      <div ref={containerRef} className="rounded-xl border border-white/10 bg-black/30 p-2" />
    </div>
  );
}
