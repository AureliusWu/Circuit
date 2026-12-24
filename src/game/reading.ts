import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Preferences } from './preferences';

/** Only the completion of a visit affects keyboard navigation and auto-read. */
export function useReading(visit: number, preferences: Preferences) {
  const [completed, setCompleted] = useState<number | null>(null);
  const immediate = preferences.textSpeed === 'instant' || preferences.reducedMotion;
  const reveal = useCallback(() => setCompleted(visit), [visit]);
  // Switching back to gradual text must not hide words that were already shown.
  useEffect(() => { if (immediate) reveal(); }, [immediate, reveal]);
  const finished = immediate || completed === visit;
  return useMemo(() => ({ finished, reveal }), [finished, reveal]);
}

export function useVisibleText(
  text: string, speed: Preferences['textSpeed'], paused: boolean, finished: boolean, reveal: () => void
) {
  const characters = useMemo(() => Array.from(text), [text]);
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (finished || paused) return;
    if (count >= characters.length) {
      reveal();
      return;
    }
    const delay = speed === 'slow' ? 55 : speed === 'fast' ? 10 : 24;
    const timer = window.setTimeout(() => {
      if (count + 1 === characters.length) reveal();
      else setCount(count + 1);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [count, characters.length, finished, paused, speed, reveal]);
  return finished ? text : characters.slice(0, count).join('');
}
