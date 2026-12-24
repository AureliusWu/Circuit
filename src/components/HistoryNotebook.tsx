import { useMemo } from 'react';
import type { Chapter } from '../story/types';
import { voicesFor, type VoiceClip } from '../game/mediaCatalog';
import { RecordSearch } from './RecordSearch';

type Props = {
  chapter: Chapter;
  history: readonly string[];
  replayEnabled: boolean;
  onReplay: (clips: VoiceClip[]) => void;
};

export function HistoryNotebook({ chapter, history, replayEnabled, onReplay }: Props) {
  const entries = useMemo(() => history.map(id => {
    const { location, time, text, speaker } = chapter.nodes[id];
    return { id, location, time, text, speaker, context: `${location} ${time}` };
  }), [chapter, history]);

  return <>
    <p className="history-intro">按实际经过保留本章最近 {history.length} 条叙事。</p>
    <RecordSearch entries={entries} ordered renderEntry={entry => {
      const clips = voicesFor(chapter.id, entry.id);
      return <li className="history-entry">
        <div className="history-meta"><span>{entry.time}</span><span>{entry.location}</span></div>
        {entry.speaker && <strong className="history-speaker">{entry.speaker}</strong>}
        <p>{entry.text}</p>
        {!!clips.length && <button disabled={!replayEnabled} onClick={() => onReplay(clips)}>重听这条语音</button>}
      </li>;
    }} />
  </>;
}
