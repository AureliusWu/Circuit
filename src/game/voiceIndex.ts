import type { VoiceClip } from './mediaCatalog';

type Take = VoiceClip & { start: number };
type Replay = { clipId: string; chapter: string; node: string };

const lineKey = (clip: VoiceClip) => `${clip.character}:${clip.text.replace(/[^\p{L}\p{N}]/gu, '')}`;
const sceneKey = (chapter: string, node: string) => JSON.stringify([chapter, node]);

function firstMatch<T>(rows: readonly T[], key: (row: T) => string) {
  const result = new Map<string, T>();
  for (const row of rows) {
    const id = key(row);
    if (!result.has(id)) result.set(id, row);
  }
  return result;
}

function add<T>(index: Map<string, T[]>, key: string, value: T) {
  const existing = index.get(key);
  if (existing) existing.push(value);
  else index.set(key, [value]);
}

function groupByScene<T extends VoiceClip>(clips: readonly T[]) {
  const groups = new Map<string, T[]>();
  for (const clip of clips) {
    // A repeated binding in a single take is still just one recording.
    const keys = new Set(clip.bindings.map(binding => sceneKey(binding.chapter, binding.node)));
    for (const key of keys) add(groups, key, clip);
  }
  return groups;
}

/** Resolve authored order once, without loading media or changing replay IDs. */
export function createVoiceIndex(takes: readonly Take[], originals: readonly VoiceClip[], replays: readonly Replay[]) {
  const firstTake = firstMatch(takes, lineKey);
  const legacy = originals.map(original => {
    const take = firstTake.get(lineKey(original));
    return take ? { ...original, src: take.src } : original;
  });
  const originalByLine = firstMatch(legacy, lineKey);
  const byId = firstMatch<VoiceClip>([...legacy, ...takes], clip => clip.id);
  const scenes = groupByScene(legacy);
  for (const replay of replays) {
    const clip = byId.get(replay.clipId);
    if (clip) add(scenes, sceneKey(replay.chapter, replay.node), clip);
  }
  for (const [key, group] of groupByScene(takes)) {
    const ordered = group.sort((a, b) => a.start - b.start)
      .map(take => originalByLine.get(lineKey(take)) ?? take);
    // Historical evidence plays first, unless the scene already includes it.
    const present = new Set(ordered.map(clip => clip.id));
    const cues = (scenes.get(key) ?? []).filter(clip => !present.has(clip.id));
    scenes.set(key, [...cues, ...ordered]);
  }
  return {
    getVoiceClip: (id: string) => byId.get(id),
    // A player can consume its own queue without changing a later replay.
    voicesFor: (chapter: string, node: string) => scenes.get(sceneKey(chapter, node))?.slice() ?? [],
  };
}
