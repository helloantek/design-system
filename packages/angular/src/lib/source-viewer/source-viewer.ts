import { ChangeDetectionStrategy, Component, Directive, ElementRef, Injector, afterNextRender, afterRenderEffect, booleanAttribute, computed, inject, input, model, numberAttribute, output, signal, viewChild } from '@angular/core';
import { citedPage, pageInView, scrollToPassage, sourceRows, type SourceCitation, type SourcePage, type SourcePassage } from '@helloantek/ds-core';
import { DsButton } from '../button/button';
import { DsSpinner } from '../spinner/spinner';
import { DsToggle } from '../toggle/toggle';
import { DsIcon, DsTrailingIcon } from '../slots/slots';
import { riArrowLeftSLineIcon, riArrowRightSLineIcon, riCloseLineIcon, riErrorWarningLineHidden, riExternalLinkLineTrail, riFilePdf2Line } from '../internal/remix';
import { uniqueId } from '../internal/ids';

// Styles live in @helloantek/ds-css (classes ds-source-viewer*); this component renders ds-react's SourceViewer markup
// and behaviour. The document is yours: pass its pages as text, with the cited passages marked.

export type { SourceCitation, SourcePage, SourcePassage };

export interface SourceViewerLabels {
  citations: string;
  /** "Citation 2". */
  citation: (n: number) => string;
  previous: string;
  next: string;
  close: string;
  /** "p 3", and " of 12" after it where there is room. */
  page: (page: number) => string;
  of: (total: number) => string;
  /** Over a page: "Page 3". */
  pageName: (page: number) => string;
  /** Read out after a jump: "Citation 2, page 3". */
  jumped: (n: number, page: number) => string;
  /** "Pages 4–8". */
  gap: (from: number, to: number) => string;
  opening: (name: string) => string;
  missing: (n: number, page: number) => string;
  missingHint: string;
  openFile: string;
}

const LABELS: SourceViewerLabels = {
  citations: 'Citations',
  citation: (n) => `Citation ${n}`,
  previous: 'Previous citation',
  next: 'Next citation',
  close: 'Close',
  page: (page) => `p ${page}`,
  of: (total) => ` of ${total}`,
  pageName: (page) => `Page ${page}`,
  jumped: (n, page) => `Citation ${n}, page ${page}`,
  gap: (from, to) => (from === to ? `Page ${from}` : `Pages ${from}–${to}`),
  opening: (name) => `Opening ${name}`,
  missing: (n, page) => `Citation ${n} is no longer on page ${page}`,
  missingHint: 'The file changed after the answer was written.',
  openFile: 'Open the file',
};

/** The file's icon, 16 px (a PDF when left out): `<svg dsSourceViewerIcon …>`. */
@Directive({ selector: '[dsSourceViewerIcon]' })
export class DsSourceViewerIcon {}

/**
 * Figma pattern "Source Viewer" on a native `<section>`: opens the document behind a citation on the cited passage,
 * scrolls there and marks it. Numbered buttons, one per citation, and the arrows jump between passages
 * (`[(citation)]`); the header says which page is in view. Pages without a citation fold into a gap. When the passage
 * has left the document, it says so and offers the file (`openable`, `(openFile)`).
 *
 *     <section dsSourceViewer name="Q1-research.pdf" [pageCount]="12" [pages]="pages" [citations]="citations" [(citation)]="open"></section>
 */
@Component({
  selector: 'section[dsSourceViewer]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsButton, DsSpinner, DsToggle, DsIcon, DsTrailingIcon],
  host: {
    class: 'ds-source-viewer',
    '[attr.aria-labelledby]': 'id + "-name"',
    '[attr.name]': 'null',
    '[attr.meta]': 'null',
    '[attr.pageCount]': 'null',
    '[attr.pages]': 'null',
    '[attr.citations]': 'null',
    '[attr.citation]': 'null',
    '[attr.loading]': 'null',
    '[attr.height]': 'null',
    '[attr.closable]': 'null',
    '[attr.openable]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <div class="ds-source-viewer__header">
      <span class="ds-source-viewer__tile" aria-hidden="true"><ng-content select="[dsSourceViewerIcon]">${riFilePdf2Line}</ng-content></span>
      <div class="ds-source-viewer__title">
        <h2 [id]="id + '-name'" class="ds-source-viewer__name">{{ name() }}</h2>
        @if (meta() !== undefined) {
          <p class="ds-source-viewer__meta">{{ meta() }}</p>
        }
      </div>
      @if (!loading() && page(); as page) {
        <span class="ds-source-viewer__page">{{ t().page(page) }}<span class="ds-source-viewer__of">{{ t().of(pageCount()) }}</span></span>
      }
      <span class="ds-source-viewer__arrows">
        <button dsButton variant="ghost" size="xs" [attr.aria-label]="t().previous" class="ds-source-viewer__previous" [disabled]="index() === 0" (click)="step(-1)">${riArrowLeftSLineIcon}</button>
        <button dsButton variant="ghost" size="xs" [attr.aria-label]="t().next" class="ds-source-viewer__next" [disabled]="index() >= citations().length - 1" (click)="step(1)">${riArrowRightSLineIcon}</button>
      </span>
      @if (closable()) {
        <button dsButton variant="ghost" size="xs" [attr.aria-label]="t().close" (click)="close.emit()">${riCloseLineIcon}</button>
      }
    </div>
    <div class="ds-source-viewer__citations" role="group" [attr.aria-label]="t().citations">
      @for (c of citations(); track c.id; let i = $index) {
        <button dsToggle size="sm" #pick [attr.aria-label]="t().citation(i + 1)" [pressed]="i === index()" (pressedChange)="$event ? jump(i) : pick.pressed.set(true)">{{ i + 1 }}</button>
      }
    </div>
    <div class="ds-source-viewer__pane">
      <div #pane role="region" [attr.aria-label]="name()" [attr.aria-busy]="loading() || null" tabindex="0" class="ds-source-viewer__document" [class.ds-source-viewer__document--message]="loading() || missing()" [style.height.px]="height()" (scroll)="scrolled()">
        @if (loading()) {
          <p class="ds-source-viewer__loading"><span dsSpinner decorative></span>{{ t().opening(name()) }}</p>
        } @else if (missing()) {
          <p class="ds-source-viewer__missing">${riErrorWarningLineHidden}{{ missingText() }}</p>
          <p class="ds-source-viewer__hint">{{ t().missingHint }}</p>
          @if (openable()) {
            <button dsButton variant="outline" size="xs" (click)="openFile.emit()">{{ t().openFile }}${riExternalLinkLineTrail}</button>
          }
        } @else {
          @for (row of rows(); track row.type === 'gap' ? 'gap-' + row.from : row.page.page) {
            @if (row.type === 'gap') {
              <p class="ds-source-viewer__gap">{{ t().gap(row.from, row.to) }}</p>
            } @else {
              <div class="ds-source-viewer__sheet" [attr.data-page]="row.page.page">
                <h3 class="ds-source-viewer__sheet-name">{{ t().pageName(row.page.page) }}</h3>
                @for (p of row.page.passages; track $index) {
                  <p class="ds-source-viewer__text">@if (p.citation !== undefined) {<mark class="ds-source-viewer__passage" [class.ds-source-viewer__passage--open]="p.citation === current()?.id" [attr.data-citation]="p.citation">{{ p.text }}</mark>} @else {{{ p.text }}}</p>
                }
              </div>
            }
          }
        }
      </div>
    </div>
    <span class="ds-source-viewer__status" role="status">{{ status() }}</span>
  `,
})
export class DsSourceViewer {
  /** The document: "Q1-research.pdf". */
  readonly name = input.required<string>();
  /** Under its name: "Market research agent · 12 pages". */
  readonly meta = input<string>();
  /** How many pages it has, for "p 3 of 12". */
  readonly pageCount = input.required({ transform: numberAttribute });
  /** The pages as text. Those without a cited passage fold into a gap. Leave empty while `loading`. */
  readonly pages = input.required<SourcePage[]>();
  /** The answer's citations of this document, in their order: the first is number 1. */
  readonly citations = input.required<SourceCitation[]>();
  /** The open citation (the first by default). Two-way: `[(citation)]`. */
  readonly citation = model<string | undefined>(undefined);
  /** The document is still opening. */
  readonly loading = input(false, { transform: booleanAttribute });
  /** How tall the pane is, in px. */
  readonly height = input(300, { transform: numberAttribute });
  /** Offers Close, which emits `close`. */
  readonly closable = input(false, { transform: booleanAttribute });
  /** Offers "Open the file" when a passage is missing, which emits `openFile`. */
  readonly openable = input(false, { transform: booleanAttribute });
  readonly labels = input<Partial<SourceViewerLabels>>({});

  readonly close = output<void>();
  readonly openFile = output<void>();

  protected readonly id = uniqueId('ds-source-viewer');
  protected readonly t = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly index = computed(() => Math.max(0, this.citations().findIndex((c) => c.id === this.citation())));
  protected readonly current = computed<SourceCitation | undefined>(() => this.citations()[this.index()]);
  private readonly found = computed(() => citedPage(this.pages(), this.current()?.id));
  protected readonly missing = computed(() => !this.loading() && this.current() !== undefined && this.found() === null);
  private readonly home = computed(() => this.found() ?? this.current()?.page ?? null);
  private readonly inView = signal<number | null>(null);
  protected readonly page = computed(() => this.inView() ?? this.home());
  protected readonly rows = computed(() => sourceRows(this.pages(), this.citations()));
  protected readonly missingText = computed(() => this.t().missing(this.index() + 1, this.current()?.page ?? 0));
  protected readonly status = computed(() => {
    const home = this.home();
    return this.loading() ? this.t().opening(this.name()) : this.missing() ? this.missingText() : home !== null ? this.t().jumped(this.index() + 1, home) : '';
  });
  private readonly pane = viewChild.required<ElementRef<HTMLElement>>('pane');
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly injector = inject(Injector);

  constructor() {
    // Opens on the passage at once; later jumps glide there.
    let settled = false;
    afterRenderEffect(() => {
      this.current();
      this.loading();
      this.found();
      this.inView.set(null);
      const mark = this.passage();
      if (mark) scrollToPassage(this.pane().nativeElement, mark, settled);
      settled = mark !== null;
    });
  }

  private passage() {
    return this.pane().nativeElement.querySelector<HTMLElement>('.ds-source-viewer__passage--open');
  }

  protected scrolled() {
    this.inView.set(pageInView(this.pane().nativeElement, this.passage()));
  }

  protected jump(to: number) {
    if (to !== this.index()) this.citation.set(this.citations()[to].id);
  }

  // At either end the arrow goes off: focus moves to the other one.
  protected step(by: 1 | -1) {
    const to = this.index() + by;
    if (to === 0) this.refocus('.ds-source-viewer__next');
    if (to === this.citations().length - 1) this.refocus('.ds-source-viewer__previous');
    this.jump(to);
  }

  private refocus(selector: string) {
    afterNextRender(() => this.host.querySelector<HTMLElement>(selector)?.focus(), { injector: this.injector });
  }
}
