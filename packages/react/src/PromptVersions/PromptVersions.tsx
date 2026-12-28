import { RiCheckLine, RiGitCommitLine } from '@remixicon/react';
import { promptDiff, promptPicks, promptScoreBars, promptScoreChange } from '@helloantek/ds-core';
import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { Checkbox } from '../Checkbox';
import { useControlled } from '../internal/useControlled';

// Styles live in @helloantek/ds-css (classes ds-prompt-versions*); this component renders the markup, keeps the picks
// and works out the word diff. Which version is live is yours to store.

export interface PromptVersion {
  id: string;
  /** "v14". */
  label: string;
  /** What changed: "Ask one question at a time". */
  note: string;
  /** "Dec 24". */
  date: string;
  /** "Ola". */
  author?: string;
  /** Its eval score, in percent. */
  score?: number;
  /** The prompt itself, for the comparison. */
  text: string;
}

export interface PromptVersionsLabels {
  title: string;
  trend: (scores: number) => string;
  live: string;
  /** A checkbox's name for screen readers. */
  pick: (label: string, note: string) => string;
  /** The footer while none, one or two are picked. */
  hint: string;
  picked: (label: string) => string;
  pickedTwo: (before: string, after: string) => string;
  clear: string;
  compare: string;
  /** "v12 → v14". */
  versus: (before: string, after: string) => string;
  added: (words: number) => string;
  removed: (words: number) => string;
  /** The compared region's name for screen readers. */
  changes: (before: string, after: string) => string;
  same: string;
  back: string;
  restore: (label: string) => string;
  restored: (label: string) => string;
  restoredBy: string;
  undo: string;
}

const words = (count: number) => `${count} ${count === 1 ? 'word' : 'words'}`;
const LABELS: PromptVersionsLabels = {
  title: 'Prompt versions',
  trend: (scores) => `scores of the last ${scores}`,
  live: 'Live',
  pick: (label, note) => `Compare ${label}: ${note}`,
  hint: 'Tick two versions to compare',
  picked: (label) => `${label} picked, tick one more`,
  pickedTwo: (before, after) => `${before} and ${after} picked`,
  clear: 'Clear',
  compare: 'Compare',
  versus: (before, after) => `${before} → ${after}`,
  added: (count) => `+${words(count)}`,
  removed: (count) => `−${words(count)}`,
  changes: (before, after) => `Changes from ${before} to ${after}`,
  same: 'The same words',
  back: 'Back',
  restore: (label) => `Restore ${label}`,
  restored: (label) => `${label} is live again. Replies use it from now on.`,
  restoredBy: 'Restored by you, just now',
  undo: 'Undo',
};

export interface PromptVersionsProps {
  /** The prompt's name: "support-reply". */
  prompt?: string;
  /** Newest first. */
  versions: PromptVersion[];
  /** The live version's id. */
  live?: string;
  /** The newest one by default. */
  defaultLive?: string;
  /** Restore, or its Undo: another version is to go live. */
  onLiveChange?: (id: string) => void;
  /** Starts right after a Restore: the id of the version that was live before it, which Undo brings back. */
  defaultRestoredFrom?: string;
  /** The ids ticked to compare, two at most, the oldest pick first. */
  picked?: string[];
  defaultPicked?: string[];
  onPickedChange?: (ids: string[]) => void;
  /** Compares the two picks at first. */
  defaultComparing?: boolean;
  /** The last scores for the header's bars, the oldest first; by default those of `versions`. */
  scores?: number[];
  labels?: Partial<PromptVersionsLabels>;
  className?: string;
}

const signed = (change: number) => `${change > 0 ? '+' : change < 0 ? '−' : ''}${Math.abs(change)}%`;

/**
 * Figma pattern "Prompt Versions": every saved version of one prompt, newest first, with its eval score and the change
 * against the one before. Ticking two compares them word by word; a third tick drops the oldest pick. Restore makes an
 * older version live again and moves the Live mark to it, with Undo.
 */
export function PromptVersions({ prompt, versions, live: liveProp, defaultLive, onLiveChange, defaultRestoredFrom, picked: pickedProp, defaultPicked = [], onPickedChange, defaultComparing = false, scores: scoresProp, labels, className }: PromptVersionsProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const [live, setLive] = useControlled(liveProp, defaultLive ?? versions[0]?.id, onLiveChange);
  const [picked, setPicked] = useControlled(pickedProp, defaultPicked, onPickedChange);
  const [comparing, setComparing] = useState(defaultComparing);
  // The version that was live before the last Restore, for Undo.
  const [previous, setPrevious] = useState<string | null>(defaultRestoredFrom ?? null);
  const rootRef = useRef<HTMLElement>(null);
  const focus = useRef<string | null>(null);
  const scores = scoresProp ?? versions.flatMap((v) => (v.score === undefined ? [] : [v.score])).reverse();
  const pair = versions.filter((v) => picked.includes(v.id));
  const compared = comparing && pair.length === 2;
  // Restore offers the older of the two, or the newer one when the older is live already.
  const other = pair[1]?.id === live ? pair[0] : pair[1];
  const restored = previous !== null && !compared;

  // The buttons go away with their view: focus moves to what took their place.
  useEffect(() => {
    if (focus.current === null) return;
    rootRef.current?.querySelector<HTMLElement>(focus.current)?.focus();
    focus.current = null;
  });

  const tick = (version: string) => {
    setPrevious(null);
    setPicked(promptPicks(picked, version));
  };
  const compare = () => {
    focus.current = '.ds-prompt-versions__diff';
    setComparing(true);
  };
  const back = () => {
    focus.current = '.ds-prompt-versions__footer .ds-button:last-child';
    setComparing(false);
  };
  const restore = (version: string) => {
    focus.current = '.ds-prompt-versions__restored';
    setPrevious(live);
    setLive(version);
    setPicked([]);
    setComparing(false);
  };
  const undo = () => {
    focus.current = '.ds-checkbox__input';
    if (previous !== null) setLive(previous);
    setPrevious(null);
  };

  return (
    <section ref={rootRef} aria-labelledby={`${id}-title`} className={['ds-prompt-versions', className].filter(Boolean).join(' ')}>
      <div className="ds-prompt-versions__header">
        <RiGitCommitLine aria-hidden />
        <h3 id={`${id}-title`} className="ds-prompt-versions__title">
          {t.title}
        </h3>
        {prompt !== undefined && <span className="ds-prompt-versions__prompt">{prompt}</span>}
        {scores.length > 1 && (
          <span className="ds-prompt-versions__trend">
            <span aria-hidden className="ds-prompt-versions__bars">
              {promptScoreBars(scores).map((bar, i) => (
                <span key={i} style={{ '--bar': bar } as CSSProperties} />
              ))}
            </span>
            {t.trend(scores.length)}
            <span className="ds-prompt-versions__hidden">{`: ${scores.map((s) => `${s}%`).join(', ')}`}</span>
          </span>
        )}
      </div>
      {compared ? (
        <Compared before={pair[1]} after={pair[0]} t={t} />
      ) : (
        <div className="ds-prompt-versions__body">
          {restored && (
            <p tabIndex={-1} className="ds-prompt-versions__restored">
              <RiCheckLine aria-hidden />
              {t.restored(versions.find((v) => v.id === live)?.label ?? '')}
            </p>
          )}
          <ul className="ds-prompt-versions__list">
            {versions.map((v, i) => {
              const change = promptScoreChange(versions, i);
              const on = picked.includes(v.id);
              return (
                <li key={v.id}>
                  <label className={on ? 'ds-prompt-versions__version ds-prompt-versions__version--picked' : 'ds-prompt-versions__version'}>
                    <Checkbox aria-label={t.pick(v.label, v.note)} checked={on} onCheckedChange={() => tick(v.id)} />
                    <span className="ds-prompt-versions__label">{v.label}</span>
                    <span className="ds-prompt-versions__about">
                      <span className="ds-prompt-versions__name">
                        <span>{v.note}</span>
                        {v.id === live && (
                          <Badge variant="tint" color="green">
                            {t.live}
                          </Badge>
                        )}
                      </span>
                      <span className="ds-prompt-versions__by">{v.author === undefined ? v.date : `${v.date} · ${v.author}`}</span>
                    </span>
                    <span className="ds-prompt-versions__score">{v.score === undefined ? '' : `${v.score}%`}</span>
                    <span className="ds-prompt-versions__change">
                      {change === undefined ? (
                        '—'
                      ) : (
                        <Badge variant="tint" color={change > 0 ? 'green' : change < 0 ? 'red' : 'neutral'}>
                          {signed(change)}
                        </Badge>
                      )}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </div>
      )}
      <div className="ds-prompt-versions__footer">
        <span role="status" className="ds-prompt-versions__note">
          {compared ? '' : restored ? t.restoredBy : pair.length === 2 ? t.pickedTwo(pair[1].label, pair[0].label) : pair.length === 1 ? t.picked(pair[0].label) : t.hint}
        </span>
        {compared ? (
          <>
            <Button variant="ghost" size="sm" onClick={back}>
              {t.back}
            </Button>
            <Button variant="outline" size="sm" onClick={() => restore(other.id)}>
              {t.restore(other.label)}
            </Button>
          </>
        ) : restored ? (
          <Button variant="ghost" size="sm" onClick={undo}>
            {t.undo}
          </Button>
        ) : (
          <>
            {pair.length === 2 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  focus.current = '.ds-checkbox__input';
                  setPicked([]);
                }}
              >
                {t.clear}
              </Button>
            )}
            <Button variant={pair.length === 2 ? 'default' : 'outline'} size="sm" disabled={pair.length < 2} onClick={compare}>
              {t.compare}
            </Button>
          </>
        )}
      </div>
    </section>
  );
}

function Compared({ before, after, t }: { before: PromptVersion; after: PromptVersion; t: PromptVersionsLabels }) {
  const { parts, added, removed } = promptDiff(before.text, after.text);
  return (
    <div role="region" tabIndex={-1} aria-label={t.changes(before.label, after.label)} className="ds-prompt-versions__diff">
      <p className="ds-prompt-versions__diff-title">
        <strong>{t.versus(before.label, after.label)}</strong>
        {added > 0 && <span className="ds-prompt-versions__added">{t.added(added)}</span>}
        {removed > 0 && <span className="ds-prompt-versions__removed">{t.removed(removed)}</span>}
        {added + removed === 0 && <span>{t.same}</span>}
        {before.score !== undefined && after.score !== undefined && <span className="ds-prompt-versions__scores">{t.versus(`${before.score}%`, `${after.score}%`)}</span>}
      </p>
      <p className="ds-prompt-versions__text">{parts.map((part, i) => (part.type === 'added' ? <ins key={i}>{part.text}</ins> : part.type === 'removed' ? <del key={i}>{part.text}</del> : <span key={i}>{part.text}</span>))}</p>
    </div>
  );
}
