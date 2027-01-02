import { artifactBlocks, artifactChanges, artifactLines, followScrolled, followText, saveTextFile, type ArtifactKind, type ArtifactLine } from '@helloantek/ds-core';
import { RiCheckLine, RiCloseLine, RiDownload2Line, RiFileCodeLine, RiFileCopyLine, RiFileTextLine } from '@remixicon/react';
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { Spinner } from '../Spinner';
import { Toggle } from '../Toggle';
import { useControlled } from '../internal/useControlled';

// Styles live in @helloantek/ds-css (classes ds-artifact-panel* and ds-artifact-card*); these components render a file
// the AI wrote and its versions. The versions are yours: add one (and pass `writing`) while it streams in.

export type { ArtifactKind };

export interface ArtifactVersion {
  /** The whole file in this version: a little Markdown for a document (headings, bullets, paragraphs), or code. */
  text: string;
  /** When it was written: "2 min ago", "now". */
  time?: ReactNode;
  /** Why it changed: "A friendlier intro, the date added"; for the first version, when it was made: "1:58 PM". */
  note?: ReactNode;
}

export interface ArtifactPanelLabels {
  kinds: Record<ArtifactKind, string>;
  /** "v3". */
  version: (n: number) => string;
  versions: string;
  copy: string;
  copied: string;
  download: string;
  close: string;
  writing: string;
  /** "Writing v4 · 5 lines so far". */
  writingNote: (n: number, lines: number) => string;
  first: string;
  /** "4 lines changed from v2"; `removed` counts the lines that went without one in their place. */
  changed: (n: number, removed: number, from: number) => string;
  /** Read out before a changed line. */
  changedLine: string;
}

const lineCount = (n: number) => (n === 1 ? '1 line' : `${n} lines`);

const LABELS: ArtifactPanelLabels = {
  kinds: { document: 'Document', code: 'Code' },
  version: (n) => `v${n}`,
  versions: 'Versions',
  copy: 'Copy',
  copied: 'Copied',
  download: 'Download',
  close: 'Close',
  writing: 'Writing',
  writingNote: (n, lines) => `Writing v${n} · ${lineCount(lines)} so far`,
  first: 'First version',
  changed: (n, removed, from) => (n ? `${lineCount(n)} changed from v${from}` : removed ? `${lineCount(removed)} removed from v${from}` : `No lines changed from v${from}`),
  changedLine: 'Changed: ',
};

export interface ArtifactPanelProps {
  /** The file's name, which Download saves it under: "release-notes.md". */
  name: string;
  /** A document (default) or code: monospace, with line numbers. */
  kind?: ArtifactKind;
  /** Every version, oldest first. */
  versions: ArtifactVersion[];
  /** The newest version is still being written: its text ends in a caret, Copy and Download wait. */
  writing?: boolean;
  /** The version in view, from 1; leave out for uncontrolled (the newest, also when one is added). */
  version?: number;
  defaultVersion?: number;
  onVersionChange?: (version: number) => void;
  /** Close is offered when this is given. */
  onClose?: () => void;
  /** After the version in view went to the clipboard. */
  onCopy?: (version: number) => void;
  /** After the version in view was saved as a file. */
  onDownload?: (version: number) => void;
  /** Starts with Copy confirming (Figma's Copied). */
  defaultCopied?: boolean;
  labels?: Partial<ArtifactPanelLabels>;
  className?: string;
}

const TAGS = { title: 'h3', heading: 'h4', item: 'li', text: 'p', code: 'div' } as const;

/**
 * Figma pattern "Artifact Panel": a document or a file of code the AI wrote, open beside the chat. v1 v2 v3 step
 * through its versions (the newest by default); the lines that changed from the version before are marked, and the
 * footer says how many and why. Copy and Download take the version in view. While a version is written the panel
 * follows its text, until you scroll up.
 */
export function ArtifactPanel({ name, kind = 'document', versions, writing = false, version: versionProp, defaultVersion, onVersionChange, onClose, onCopy, onDownload, defaultCopied = false, labels, className }: ArtifactPanelProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const [version, setVersion] = useControlled(versionProp, defaultVersion ?? versions.length, onVersionChange);
  /** The version Copy last took, while it confirms. */
  const [copiedAt, setCopiedAt] = useState(defaultCopied ? version : 0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const body = useRef<HTMLDivElement>(null);
  const follow = useRef({ on: true, top: 0 });
  const count = useRef(versions.length);
  useEffect(() => () => clearTimeout(timer.current), []);

  // A new version is shown as it arrives.
  useEffect(() => {
    if (versions.length > count.current) setVersion(versions.length);
    count.current = versions.length;
  }, [versions.length, setVersion]);

  const at = Math.min(Math.max(version, 1), versions.length);
  const shown = versions[at - 1];
  const before = versions[at - 2];
  const live = writing && at === versions.length;
  const copied = copiedAt === at;
  const lines = useMemo(() => artifactLines(shown?.text ?? '', kind), [shown?.text, kind]);
  const changes = useMemo(() => artifactChanges(lines, before && !live ? artifactLines(before.text, kind) : undefined), [lines, before, live, kind]);

  // Each version starts at its top; the one being written is followed to its end.
  useLayoutEffect(() => {
    follow.current = { on: true, top: 0 };
    if (body.current) body.current.scrollTop = 0;
  }, [at]);
  useLayoutEffect(() => {
    if (live && body.current) followText(body.current, follow.current);
  }, [live, lines]);

  const copy = () => {
    navigator.clipboard?.writeText(shown.text).catch(() => {});
    setCopiedAt(at);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopiedAt(0), 2000);
    onCopy?.(at);
  };

  const line = (l: ArtifactLine, index: number) => {
    const Tag = TAGS[l.type];
    const changed = changes.changed[index];
    const text = (
      <>
        {changed && <span className="ds-artifact-panel__hidden">{t.changedLine}</span>}
        {l.text}
        {live && index === lines.length - 1 && <span className="ds-artifact-panel__caret" aria-hidden="true" />}
      </>
    );
    return (
      <Tag key={index} className={['ds-artifact-panel__line', l.type !== 'text' && `ds-artifact-panel__line--${l.type}`, changed && 'ds-artifact-panel__line--changed'].filter(Boolean).join(' ')}>
        {l.type === 'item' ? (
          <>
            <span className="ds-artifact-panel__bullet" aria-hidden="true">
              •
            </span>
            <span className="ds-artifact-panel__text">{text}</span>
          </>
        ) : l.type === 'code' ? (
          <>
            <span className="ds-artifact-panel__number" aria-hidden="true">
              {l.number}
            </span>
            <code className="ds-artifact-panel__text">{text}</code>
          </>
        ) : (
          text
        )}
      </Tag>
    );
  };

  const note = live ? t.writingNote(at, lines.length) : at === 1 ? t.first : t.changed(changes.count, changes.removed, at - 1);

  return (
    <section aria-labelledby={`${id}-name`} className={['ds-artifact-panel', className].filter(Boolean).join(' ')}>
      <div className="ds-artifact-panel__header">
        <span className="ds-artifact-panel__icon" aria-hidden="true">
          {kind === 'code' ? <RiFileCodeLine /> : <RiFileTextLine />}
        </span>
        <h2 id={`${id}-name`} className="ds-artifact-panel__name">
          {name}
        </h2>
        <Badge variant="tint" className="ds-artifact-panel__kind">
          {t.kinds[kind]}
        </Badge>
        {writing && (
          <Badge variant="tint" color="blue">
            {t.writing}
          </Badge>
        )}
        <span className="ds-artifact-panel__actions">
          <Button variant="ghost" size="xs" leadingIcon={copied ? <RiCheckLine /> : <RiFileCopyLine />} disabled={live} onClick={copy}>
            {copied ? t.copied : t.copy}
          </Button>
          <Button
            variant="ghost"
            size="xs"
            icon={<RiDownload2Line />}
            aria-label={t.download}
            disabled={live}
            onClick={() => {
              saveTextFile(name, shown.text);
              onDownload?.(at);
            }}
          />
          {onClose && <Button variant="ghost" size="xs" icon={<RiCloseLine />} aria-label={t.close} onClick={onClose} />}
        </span>
      </div>
      <div className="ds-artifact-panel__versions">
        <span className="ds-artifact-panel__picks" role="group" aria-label={t.versions}>
          {versions.map((_, i) => (
            <Toggle key={i} size="sm" pressed={i + 1 === at} onPressedChange={() => setVersion(i + 1)}>
              {t.version(i + 1)}
            </Toggle>
          ))}
        </span>
        {shown?.time !== undefined && <span className="ds-artifact-panel__time">{shown.time}</span>}
      </div>
      <div
        ref={body}
        role="region"
        aria-label={`${name}, ${t.version(at)}`}
        aria-busy={live || undefined}
        tabIndex={0}
        className={['ds-artifact-panel__body', kind === 'code' && 'ds-artifact-panel__body--code'].filter(Boolean).join(' ')}
        onScroll={(event) => followScrolled(event.currentTarget, follow.current)}
      >
        {artifactBlocks(lines).map((block) =>
          block.list ? (
            <ul key={block.lines[0].index} className="ds-artifact-panel__list">
              {block.lines.map((l) => line(l.line, l.index))}
            </ul>
          ) : (
            line(block.lines[0].line, block.lines[0].index)
          ),
        )}
      </div>
      <div className="ds-artifact-panel__footer">
        {live && <Spinner decorative />}
        <span className="ds-artifact-panel__note">
          {note}
          {!live && shown?.note !== undefined && <> · {shown.note}</>}
        </span>
      </div>
      <span className="ds-artifact-panel__status" role="status">
        {copied ? t.copied : ''}
      </span>
    </section>
  );
}

export interface ArtifactCardProps {
  /** The file's name: "release-notes.md". */
  name: string;
  kind?: ArtifactKind;
  /** Under the name: "Document · v3 · 10 lines". */
  meta?: ReactNode;
  onOpen?: () => void;
  /** The button (default "Open"); its name also says which file. */
  openLabel?: string;
  className?: string;
}

/** The artifact inside an answer: its name, what it is, and Open, which shows it in an Artifact Panel. */
export function ArtifactCard({ name, kind = 'document', meta, onOpen, openLabel = 'Open', className }: ArtifactCardProps) {
  return (
    <div className={['ds-artifact-card', className].filter(Boolean).join(' ')}>
      <span className="ds-artifact-card__tile" aria-hidden="true">
        {kind === 'code' ? <RiFileCodeLine /> : <RiFileTextLine />}
      </span>
      <span className="ds-artifact-card__text">
        <span className="ds-artifact-card__name">{name}</span>
        {meta !== undefined && <span className="ds-artifact-card__meta">{meta}</span>}
      </span>
      <Button variant="outline" size="xs" aria-label={`${openLabel} ${name}`} onClick={onOpen}>
        {openLabel}
      </Button>
    </div>
  );
}
