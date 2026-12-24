import type { Preferences } from '../game/preferences';
import { useVisibleText } from '../game/reading';

type Props = {
  text: string;
  speed: Preferences['textSpeed'];
  paused: boolean;
  finished: boolean;
  reveal: () => void;
};

/** App keys this component by visit, including when the same save is loaded again. */
export function DialogueText({ text, speed, paused, finished, reveal }: Props) {
  const visible = useVisibleText(text, speed, paused, finished, reveal);
  return <p className="dialogue-text" aria-label={text}><span aria-hidden="true">{visible}</span></p>;
}
