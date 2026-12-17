import { useEffect, useRef, useState } from 'react';

// Drives a playhead timestamp across [minTime, maxTime] over `durationMs` of
// wall-clock time (at speed=1x), via requestAnimationFrame so it stays smooth
// regardless of how far apart the real event timestamps are (hours or days).
export function useReplayClock(minTime: number, maxTime: number, durationMs = 40_000) {
  const rangeKey = `${minTime}:${maxTime}`;
  const [clock, setClock] = useState({ rangeKey, currentTime: minTime, playing: false });
  const currentTime = clock.rangeKey === rangeKey ? clock.currentTime : minTime;
  const playing = clock.rangeKey === rangeKey && clock.playing;
  const [speed, setSpeed] = useState(1);
  const rafRef = useRef<number | undefined>(undefined);
  const lastFrameRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!playing) {
      lastFrameRef.current = undefined;
      return;
    }
    const range = Math.max(1, maxTime - minTime);

    const step = (ts: number) => {
      if (lastFrameRef.current == null) lastFrameRef.current = ts;
      const dt = ts - lastFrameRef.current;
      lastFrameRef.current = ts;
      setClock((prev) => {
        const cur = prev.rangeKey === rangeKey ? prev.currentTime : minTime;
        const next = cur + (dt / durationMs) * range * speed;
        if (next >= maxTime) {
          return { rangeKey, currentTime: maxTime, playing: false };
        }
        return { rangeKey, currentTime: next, playing: true };
      });
      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current !== undefined) cancelAnimationFrame(rafRef.current);
    };
  }, [playing, minTime, maxTime, rangeKey, speed, durationMs]);

  const toggle = () => {
    setClock((prev) => {
      const cur = prev.rangeKey === rangeKey ? prev.currentTime : minTime;
      const wasPlaying = prev.rangeKey === rangeKey && prev.playing;
      const nextTime = !wasPlaying && cur >= maxTime ? minTime : cur;
      return { rangeKey, currentTime: nextTime, playing: !wasPlaying };
    });
  };

  const seek = (t: number) => {
    setClock({
      rangeKey,
      currentTime: Math.min(maxTime, Math.max(minTime, t)),
      playing: false,
    });
  };

  const reset = () => {
    setClock({ rangeKey, currentTime: minTime, playing: false });
  };

  return { currentTime, playing, speed, setSpeed, toggle, seek, reset };
}
