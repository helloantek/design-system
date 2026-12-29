import { createContext, useContext, type ButtonHTMLAttributes, type CSSProperties, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { RiExpandVerticalLine } from '@remixicon/react';
import { withRef } from '../internal/withRef';

// Styles live in @helloantek/ds-css (classes ds-diff*); these components render the markup of a file's changes:
// a card with the file's header, then lines with their numbers, signs and code. `diffLines` turns two versions of a
// text into those lines.

const cx = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(' ');

/** Figma "Type" of a line with code (Folded and Actions are DiffFold and DiffActions). */
export type DiffLineType = 'context' | 'added' | 'removed' | 'empty' | 'hunk';
/** Figma "Numbers": an old and a new number, or one. */
export type DiffNumbers = 'both' | 'single';

const NumbersContext = createContext<DiffNumbers>('both');

export interface DiffProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  ref?: Ref<HTMLElement>;
  /** Figma "Title": the file's path. */
  title: ReactNode;
  /** Figma "Icon": the file's icon, 16 px, `currentColor`. */
  icon?: ReactNode;
  /** Figma "Added" and "Removed": the counts in the header. */
  added?: number;
  removed?: number;
  /** Figma "Numbers" of its lines (default `both`; DiffSplit's sides are always `single`). */
  numbers?: DiffNumbers;
  /** Figma "content": DiffLine, DiffFold, DiffActions, or one DiffSplit. */
  children: ReactNode;
}

/** Figma "Diff": a file's changes in a card. */
export const Diff = withRef(function Diff({ title, icon, added, removed, numbers = 'both', children, className, ...rest }: DiffProps) {
  const split = Array.isArray(children) ? false : (children as { type?: unknown } | null)?.type === DiffSplit;
  return (
    <figure {...rest} className={cx('ds-diff', className)}>
      <figcaption className="ds-diff__header">
        {icon != null && (
          <span className="ds-diff__icon" aria-hidden>
            {icon}
          </span>
        )}
        <span className="ds-diff__title">{title}</span>
        {(added != null || removed != null) && (
          <span className="ds-diff__stats">
            {added != null && (
              <span className="ds-diff__added" aria-label={`${added} added`}>
                +{added}
              </span>
            )}
            {removed != null && (
              <span className="ds-diff__removed" aria-label={`${removed} removed`}>
                −{removed}
              </span>
            )}
          </span>
        )}
      </figcaption>
      <NumbersContext.Provider value={numbers}>
        {split ? (
          children
        ) : (
          // Focusable so the keyboard can scroll long lines sideways.
          <div className="ds-diff__content" tabIndex={0}>
            <div className="ds-diff__lines">{children}</div>
          </div>
        )}
      </NumbersContext.Provider>
    </figure>
  );
});

export interface DiffSplitProps extends HTMLAttributes<HTMLDivElement> {
  /** The old file's lines (left). */
  before: ReactNode;
  /** The new file's lines (right). */
  after: ReactNode;
}

/** The split view: old lines and new lines side by side, each with one number. */
export const DiffSplit = withRef(function DiffSplit({ before, after, className, ...rest }: DiffSplitProps) {
  return (
    <div {...rest} className={cx('ds-diff__content', 'ds-diff__split', className)}>
      <NumbersContext.Provider value="single">
        <div className="ds-diff__side" tabIndex={0}>
          <div className="ds-diff__lines">{before}</div>
        </div>
        <div className="ds-diff__side" tabIndex={0}>
          <div className="ds-diff__lines">{after}</div>
        </div>
      </NumbersContext.Provider>
    </div>
  );
});

function Gutter({ numbers, oldNumber, newNumber, number, rule }: { numbers: DiffNumbers; oldNumber?: ReactNode; newNumber?: ReactNode; number?: ReactNode; rule?: boolean }) {
  return (
    <span className="ds-diff-line__gutter">
      {numbers === 'both' ? (
        <>
          <span className="ds-diff-line__number ds-diff-line__number--old">{oldNumber}</span>
          <span className="ds-diff-line__number ds-diff-line__number--new">{newNumber}</span>
        </>
      ) : (
        <span className="ds-diff-line__number">{number ?? newNumber ?? oldNumber}</span>
      )}
      {rule && <span className="ds-diff-line__rule" aria-hidden />}
    </span>
  );
}

const SIGNS: Partial<Record<DiffLineType, string>> = { context: ' ', added: '+', removed: '-' };
const STATUS: Partial<Record<DiffLineType, string>> = { added: 'Added: ', removed: 'Removed: ' };

export interface DiffLineProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>;
  /** Figma "Type" (default `context`). */
  type?: DiffLineType;
  /** Figma "Old" and "New": the line's numbers (Numbers=Both). A hunk's old number defaults to "⋯". */
  oldNumber?: ReactNode;
  newNumber?: ReactNode;
  /** Figma "Number" (Numbers=Single). */
  number?: ReactNode;
  /** Overrides the Diff's `numbers`. */
  numbers?: DiffNumbers;
  /** Leading spaces that get indent guides; by default counted from a string `children`. 0 draws none. */
  indent?: number;
  /** Figma "content": the code, plain or with DiffToken and DiffWord inside. */
  children?: ReactNode;
}

/** Figma "Diff Line": one line of a diff. */
export const DiffLine = withRef(function DiffLine({ type = 'context', oldNumber, newNumber, number, numbers: numbersProp, indent, children, className, style, ...rest }: DiffLineProps) {
  const inherited = useContext(NumbersContext);
  const numbers = numbersProp ?? inherited;
  const spaces = indent ?? (typeof children === 'string' ? children.length - children.trimStart().length : 0);
  const sign = SIGNS[type];
  return (
    <div {...rest} className={cx('ds-diff-line', `ds-diff-line--${type}`, className)} style={style}>
      <Gutter numbers={numbers} oldNumber={type === 'hunk' ? (oldNumber ?? '⋯') : oldNumber} newNumber={newNumber} number={type === 'hunk' ? (number ?? '⋯') : number} rule={type === 'added' || type === 'removed'} />
      <span className="ds-diff-line__body">
        {sign != null && (
          <span className="ds-diff-line__sign" aria-hidden>
            {sign}
          </span>
        )}
        <code className="ds-diff-line__code" style={spaces ? ({ '--diff-indent': spaces } as CSSProperties) : undefined}>
          {STATUS[type] && <span className="ds-diff-line__status">{STATUS[type]}</span>}
          {type !== 'empty' && children}
        </code>
      </span>
    </div>
  );
});

export interface DiffFoldProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  ref?: Ref<HTMLButtonElement>;
  /** Figma "Label" (e.g. "Show 5 unchanged lines"). */
  label: ReactNode;
  numbers?: DiffNumbers;
  /** The unfold icon (default Remix's expand-vertical). */
  icon?: ReactNode;
}

/** Figma "Diff Line" Type=Folded: unchanged lines, folded; a button that shows them. */
export const DiffFold = withRef(function DiffFold({ label, numbers: numbersProp, icon, className, ...rest }: DiffFoldProps) {
  const inherited = useContext(NumbersContext);
  const numbers = numbersProp ?? inherited;
  const iconEl = (
    <span className="ds-diff-line__icon" aria-hidden>
      {icon ?? <RiExpandVerticalLine />}
    </span>
  );
  return (
    <button type="button" {...rest} className={cx('ds-diff-line', 'ds-diff-line--folded', className)}>
      <Gutter numbers={numbers} oldNumber={iconEl} number={iconEl} />
      <span className="ds-diff-line__body">
        <span className="ds-diff-line__label">{label}</span>
      </span>
    </button>
  );
});

export interface DiffActionsProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>;
  numbers?: DiffNumbers;
  /** Figma "actions": xs buttons, e.g. Accept (Default) and Reject (Outline). */
  children: ReactNode;
}

/** Figma "Diff Line" Type=Actions: buttons under a change. */
export const DiffActions = withRef(function DiffActions({ numbers: numbersProp, children, className, ...rest }: DiffActionsProps) {
  const inherited = useContext(NumbersContext);
  const numbers = numbersProp ?? inherited;
  return (
    <div {...rest} className={cx('ds-diff-line', 'ds-diff-line--actions', className)}>
      <Gutter numbers={numbers} />
      <span className="ds-diff-line__body">
        <span className="ds-diff-line__actions">{children}</span>
      </span>
    </div>
  );
});

/** A changed word inside a line (tinted again, in the line's colour). */
export const DiffWord = withRef(function DiffWord({ className, ...rest }: HTMLAttributes<HTMLElement>) {
  return <mark {...rest} className={cx('ds-diff-word', className)} />;
});

/** Figma "syntax" colours. */
export type DiffTokenKind = 'keyword' | 'string' | 'constant' | 'function' | 'variable' | 'tag' | 'comment';

/** A highlighted piece of code. */
export const DiffToken = withRef(function DiffToken({ kind, className, ...rest }: HTMLAttributes<HTMLSpanElement> & { kind: DiffTokenKind }) {
  return <span {...rest} className={cx('ds-diff-token', `ds-diff-token--${kind}`, className)} />;
});

export { diffLines, diffWords } from '@helloantek/ds-core';
export type { DiffRow } from '@helloantek/ds-core';
