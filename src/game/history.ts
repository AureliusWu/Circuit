/** Search a supplied, already-read record set. Never look up the story graph here. */
export type ReplayEntry = { speaker?: string | null; text: string; context?: string };

export function normalizeHistoryText(value: string): string {
  return value.normalize('NFKC').toLowerCase().replace(/\s+/gu, ' ').trim();
}

export function historySpeakers(entries: readonly ReplayEntry[]): string[] {
  return Array.from(new Set(entries.map(entry => entry.speaker || '旁白')));
}

type HistoryRow<T> = { entry: T; index: number; who: string; normalized: string };

export function prepareHistory<T extends ReplayEntry>(entries: readonly T[]): HistoryRow<T>[] {
  return entries.map((entry, index) => {
    const who = entry.speaker || '旁白';
    const normalized = normalizeHistoryText(`${who} ${entry.text} ${entry.context || ''}`);
    return { entry, index, who, normalized };
  });
}

/** Preserve order, repeated visits and original record identities for voice replay. */
export function searchHistory<T>(rows: readonly HistoryRow<T>[], query = '', speaker = '') {
  const terms = normalizeHistoryText(query).split(' ').filter(Boolean);
  return rows.filter(row => (!speaker || row.who === speaker)
    && terms.every(term => row.normalized.includes(term)));
}

export function filterHistory<T extends ReplayEntry>(entries: readonly T[], query = '', speaker = ''): T[] {
  return searchHistory(prepareHistory(entries), query, speaker).map(row => row.entry);
}
