import { Fragment, useMemo, useRef, useState, type ReactNode } from 'react';
import { historySpeakers, prepareHistory, searchHistory, type ReplayEntry } from '../game/history';
import '../history-search.css';

type Props<T extends ReplayEntry> = {
  entries: readonly T[];
  renderEntry: (entry: T, originalIndex: number) => ReactNode;
  queryLabel?: string;
  showSpeakers?: boolean;
  emptyText?: string;
  ordered?: boolean;
  listClassName?: string;
  chapterFor?: (entry: T) => { id: string; title: string } | undefined;
};

export function RecordSearch<T extends ReplayEntry>({
  entries, renderEntry, queryLabel = '搜索已读文字', showSpeakers = true,
  emptyText = '还没有读过的文字。', ordered = false, listClassName = 'history-list',
  chapterFor,
}: Props<T>) {
  const [query, setQuery] = useState('');
  const searchInput = useRef<HTMLInputElement>(null);
  const [speaker, setSpeaker] = useState('');
  const [chapter, setChapter] = useState('');
  const indexed = useMemo(() => prepareHistory(entries), [entries]);
  const speakers = useMemo(() => historySpeakers(entries), [entries]);
  // Derive options from actual read records, so future chapters stay hidden.
  const sections = useMemo(() => entries.map(entry => chapterFor?.(entry)), [entries, chapterFor]);
  const chapters = useMemo(() => [...new Map(sections.flatMap(section =>
    section ? [[section.id, section] as const] : [])).values()], [sections]);
  const rendered = useMemo(() => entries.map(renderEntry), [entries, renderEntry]);
  const visible = searchHistory(indexed, query, speaker).filter(row => !chapter || sections[row.index]?.id === chapter);
  const List = ordered ? 'ol' : 'div';
  return <section className="record-search">
    <div className="record-search-controls">
      <label><span>{queryLabel}</span><input ref={searchInput} type="search" maxLength={80} value={query}
        onKeyDown={event => {
          if (event.key !== 'Escape' || (!query && !event.nativeEvent.isComposing)) return;
          // Leave the first Escape to the IME or search box, not the notebook.
          event.stopPropagation();
          if (!event.nativeEvent.isComposing) {
            event.preventDefault();
            setQuery('');
          }
        }}
        placeholder="输入关键词" onChange={event => setQuery(event.target.value)} /></label>
      {showSpeakers && <label><span>说话人</span><select aria-label="说话人" value={speaker} onChange={event => setSpeaker(event.target.value)}>
        <option value="">全部人物</option>
        {speakers.map(who => <option key={who} value={who}>{who}</option>)}
      </select></label>}
      {chapterFor && <label><span>章节</span><select aria-label="章节" value={chapter} onChange={event => setChapter(event.target.value)}>
        <option value="">全部已读章节</option>
        {chapters.map(section => <option key={section.id} value={section.id}>{section.title}</option>)}
      </select></label>}
      <button type="button" className="record-search-reset" disabled={!query && !speaker && !chapter}
        onClick={() => {
          setQuery(''); setSpeaker(''); setChapter('');
          searchInput.current?.focus();
        }}>清除筛选</button>
    </div>
    <p className="record-search-count" role="status" aria-live="polite">显示 {visible.length} / {entries.length} 条记录</p>
    {!entries.length ? <p className="record-search-empty">{emptyText}</p>
      : !visible.length ? <p className="record-search-empty">没有找到这条记录，可以换个关键词。</p>
      : <List className={listClassName} data-history-results>{visible.map(row =>
        <Fragment key={row.index}>{rendered[row.index]}</Fragment>)}</List>}
  </section>;
}
