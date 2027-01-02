import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterRenderEffect, booleanAttribute, computed, effect, inject, input, linkedSignal, model, output, untracked, viewChild } from '@angular/core';
import { artifactBlocks, artifactChanges, artifactLines, followScrolled, followText, saveTextFile, type ArtifactKind } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { DsSpinner } from '../spinner/spinner';
import { DsToggle } from '../toggle/toggle';
import { DsIcon, DsLeadingIcon } from '../slots/slots';
import { riCheckLineLead, riCloseLineIcon, riDownload2LineIcon, riFileCodeLine, riFileCopyLineLead, riFileTextLine } from '../internal/remix';
import { uniqueId } from '../internal/ids';

// Styles live in @helloantek/ds-css (classes ds-artifact-panel* and ds-artifact-card*); these components render
// ds-react's ArtifactPanel and ArtifactCard markup and behaviour. The versions are yours: add one (and set `writing`)
// while it streams in.

export type { ArtifactKind };

export interface ArtifactVersion {
  /** The whole file in this version: a little Markdown for a document (headings, bullets, paragraphs), or code. */
  text: string;
  /** When it was written: "2 min ago", "now". */
  time?: string;
  /** Why it changed: "A friendlier intro, the date added"; for the first version, when it was made: "1:58 PM". */
  note?: string;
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

const LINE = '[class.ds-artifact-panel__line--changed]="changes().changed[l.index]"';
const TEXT = '<ng-container [ngTemplateOutlet]="text" [ngTemplateOutletContext]="{ $implicit: l }" />';

/**
 * Figma pattern "Artifact Panel" on a native `<section>`: a document or a file of code the AI wrote, open beside the
 * chat. v1 v2 v3 step through its versions (the newest by default, `[(version)]`); the lines that changed from the
 * version before are marked, and the footer says how many and why. Copy and Download take the version in view. While a
 * version is written the panel follows its text, until you scroll up.
 *
 *     <section dsArtifactPanel name="release-notes.md" [versions]="versions" [writing]="writing" closable (close)="open = false"></section>
 */
@Component({
  selector: 'section[dsArtifactPanel]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsBadge, DsButton, DsSpinner, DsToggle, DsIcon, DsLeadingIcon, NgTemplateOutlet],
  host: {
    class: 'ds-artifact-panel',
    '[attr.aria-labelledby]': 'id + "-name"',
    '[attr.name]': 'null',
    '[attr.kind]': 'null',
    '[attr.versions]': 'null',
    '[attr.writing]': 'null',
    '[attr.version]': 'null',
    '[attr.closable]': 'null',
    '[attr.defaultCopied]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <ng-template #text let-l>@if (changes().changed[l.index]) {<span class="ds-artifact-panel__hidden">{{ t().changedLine }}</span>}{{ l.line.text }}@if (live() && l.index === lines().length - 1) {<span class="ds-artifact-panel__caret" aria-hidden="true"></span>}</ng-template>
    <div class="ds-artifact-panel__header">
      <span class="ds-artifact-panel__icon" aria-hidden="true">
        @if (kind() === 'code') {
          ${riFileCodeLine}
        } @else {
          ${riFileTextLine}
        }
      </span>
      <h2 [id]="id + '-name'" class="ds-artifact-panel__name">{{ name() }}</h2>
      <span dsBadge variant="tint" class="ds-artifact-panel__kind">{{ t().kinds[kind()] }}</span>
      @if (writing()) {
        <span dsBadge variant="tint" color="blue">{{ t().writing }}</span>
      }
      <span class="ds-artifact-panel__actions">
        <button dsButton variant="ghost" size="xs" [disabled]="live()" (click)="copy()">
          @if (copied()) {
            ${riCheckLineLead}
          } @else {
            ${riFileCopyLineLead}
          }
          {{ copied() ? t().copied : t().copy }}
        </button>
        <button dsButton variant="ghost" size="xs" [attr.aria-label]="t().download" [disabled]="live()" (click)="save()">${riDownload2LineIcon}</button>
        @if (closable()) {
          <button dsButton variant="ghost" size="xs" [attr.aria-label]="t().close" (click)="close.emit()">${riCloseLineIcon}</button>
        }
      </span>
    </div>
    <div class="ds-artifact-panel__versions">
      <span class="ds-artifact-panel__picks" role="group" [attr.aria-label]="t().versions">
        @for (v of versions(); track $index; let i = $index) {
          <button dsToggle size="sm" #pick [pressed]="i + 1 === at()" (pressedChange)="$event ? version.set(i + 1) : pick.pressed.set(true)">{{ t().version(i + 1) }}</button>
        }
      </span>
      @if (shown()?.time !== undefined) {
        <span class="ds-artifact-panel__time">{{ shown()?.time }}</span>
      }
    </div>
    <div #body role="region" [attr.aria-label]="name() + ', ' + t().version(at())" [attr.aria-busy]="live() || null" tabindex="0" class="ds-artifact-panel__body" [class.ds-artifact-panel__body--code]="kind() === 'code'" (scroll)="scrolled()">
      @for (block of blocks(); track block.lines[0].index) {
        @if (block.list) {
          <ul class="ds-artifact-panel__list">
            @for (l of block.lines; track l.index) {
              <li class="ds-artifact-panel__line ds-artifact-panel__line--item" ${LINE}><span class="ds-artifact-panel__bullet" aria-hidden="true">•</span><span class="ds-artifact-panel__text">${TEXT}</span></li>
            }
          </ul>
        } @else {
          @for (l of block.lines; track l.index) {
            @switch (l.line.type) {
              @case ('title') {
                <h3 class="ds-artifact-panel__line ds-artifact-panel__line--title" ${LINE}>${TEXT}</h3>
              }
              @case ('heading') {
                <h4 class="ds-artifact-panel__line ds-artifact-panel__line--heading" ${LINE}>${TEXT}</h4>
              }
              @case ('code') {
                <div class="ds-artifact-panel__line ds-artifact-panel__line--code" ${LINE}><span class="ds-artifact-panel__number" aria-hidden="true">{{ l.line.number }}</span><code class="ds-artifact-panel__text">${TEXT}</code></div>
              }
              @default {
                <p class="ds-artifact-panel__line" ${LINE}>${TEXT}</p>
              }
            }
          }
        }
      }
    </div>
    <div class="ds-artifact-panel__footer">
      @if (live()) {
        <span dsSpinner decorative></span>
      }
      <span class="ds-artifact-panel__note">{{ note() }}</span>
    </div>
    <span class="ds-artifact-panel__status" role="status">{{ copied() ? t().copied : '' }}</span>
  `,
})
export class DsArtifactPanel {
  /** The file's name, which Download saves it under: "release-notes.md". */
  readonly name = input.required<string>();
  /** A document (default) or code: monospace, with line numbers. */
  readonly kind = input<ArtifactKind>('document');
  /** Every version, oldest first. */
  readonly versions = input.required<ArtifactVersion[]>();
  /** The newest version is still being written: its text ends in a caret, Copy and Download wait. */
  readonly writing = input(false, { transform: booleanAttribute });
  /** The version in view, from 1; the newest by default, also when one is added. Two-way: `[(version)]`. */
  readonly version = model<number | undefined>(undefined);
  /** Offers Close, which emits `close`. */
  readonly closable = input(false, { transform: booleanAttribute });
  /** Starts with Copy confirming (Figma's Copied). */
  readonly defaultCopied = input(false, { transform: booleanAttribute });
  readonly labels = input<Partial<ArtifactPanelLabels>>({});

  readonly close = output<void>();
  /** After the version in view went to the clipboard (`copy` itself is the browser's event). */
  readonly copyVersion = output<number>();
  /** After the version in view was saved as a file. */
  readonly download = output<number>();

  protected readonly id = uniqueId('ds-artifact-panel');
  protected readonly t = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly at = computed(() => Math.min(Math.max(this.version() ?? this.versions().length, 1), this.versions().length));
  protected readonly shown = computed<ArtifactVersion | undefined>(() => this.versions()[this.at() - 1]);
  protected readonly live = computed(() => this.writing() && this.at() === this.versions().length);
  protected readonly lines = computed(() => artifactLines(this.shown()?.text ?? '', this.kind()));
  protected readonly blocks = computed(() => artifactBlocks(this.lines()));
  protected readonly changes = computed(() => {
    const before = this.versions()[this.at() - 2];
    return artifactChanges(this.lines(), before && !this.live() ? artifactLines(before.text, this.kind()) : undefined);
  });
  protected readonly note = computed(() => {
    const [t, at, changes, note] = [this.t(), this.at(), this.changes(), this.shown()?.note];
    if (this.live()) return t.writingNote(at, this.lines().length);
    const what = at === 1 ? t.first : t.changed(changes.count, changes.removed, at - 1);
    return note === undefined ? what : `${what} · ${note}`;
  });
  /** The version Copy last took, while it confirms. */
  private readonly copiedAt = linkedSignal(() => (this.defaultCopied() ? untracked(() => this.at()) : 0));
  protected readonly copied = computed(() => this.copiedAt() === this.at());
  private readonly body = viewChild.required<ElementRef<HTMLElement>>('body');
  private follow = { on: true, top: 0 };
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
    // A new version is shown as it arrives.
    let count: number | undefined;
    effect(() => {
      const n = this.versions().length;
      if (count !== undefined && n > count) untracked(() => this.version.set(n));
      count = n;
    });
    // Each version starts at its top; the one being written is followed to its end.
    let last: number | undefined;
    afterRenderEffect(() => {
      const el = this.body().nativeElement;
      const at = this.at();
      this.lines();
      if (at !== last) {
        this.follow = { on: true, top: 0 };
        el.scrollTop = 0;
      }
      last = at;
      if (this.live()) followText(el, this.follow);
    });
  }

  protected scrolled() {
    followScrolled(this.body().nativeElement, this.follow);
  }

  protected copy() {
    navigator.clipboard?.writeText(this.shown()?.text ?? '').catch(() => {});
    this.copiedAt.set(this.at());
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.copiedAt.set(0), 2000);
    this.copyVersion.emit(this.at());
  }

  protected save() {
    saveTextFile(this.name(), this.shown()?.text ?? '');
    this.download.emit(this.at());
  }
}

/**
 * The artifact inside an answer: its name, what it is, and Open, which shows it in an Artifact Panel.
 *
 *     <div dsArtifactCard name="release-notes.md" meta="Document · v3 · 10 lines" (open)="…"></div>
 */
@Component({
  selector: 'div[dsArtifactCard]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsButton],
  host: {
    class: 'ds-artifact-card',
    '[attr.name]': 'null',
    '[attr.kind]': 'null',
    '[attr.meta]': 'null',
    '[attr.openLabel]': 'null',
  },
  template: `
    <span class="ds-artifact-card__tile" aria-hidden="true">
      @if (kind() === 'code') {
        ${riFileCodeLine}
      } @else {
        ${riFileTextLine}
      }
    </span>
    <span class="ds-artifact-card__text">
      <span class="ds-artifact-card__name">{{ name() }}</span>
      @if (meta() !== undefined) {
        <span class="ds-artifact-card__meta">{{ meta() }}</span>
      }
    </span>
    <button dsButton variant="outline" size="xs" [attr.aria-label]="openLabel() + ' ' + name()" (click)="open.emit()">{{ openLabel() }}</button>
  `,
})
export class DsArtifactCard {
  /** The file's name: "release-notes.md". */
  readonly name = input.required<string>();
  readonly kind = input<ArtifactKind>('document');
  /** Under the name: "Document · v3 · 10 lines". */
  readonly meta = input<string>();
  /** The button (default "Open"); its name also says which file. */
  readonly openLabel = input('Open');
  readonly open = output<void>();
}
