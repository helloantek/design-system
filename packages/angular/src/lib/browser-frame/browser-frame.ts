import { afterRenderEffect, ChangeDetectionStrategy, Component, computed, DestroyRef, ElementRef, inject, input, output, signal, viewChild } from '@angular/core';
import { browserFrameBadge, browserFrameInert, pointerAt, type BrowserFrameStatus } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { riArrowLeftLineIcon, riArrowRightLineIcon, riCloseLineHidden, riCursorFill, riErrorWarningLineHidden, riLockLineHidden, riPlayLineLead, riRefreshLineIcon, riRefreshLineLead, riUserLineLead } from '../internal/remix';
import { DsIcon, DsLeadingIcon } from '../slots/slots';
import { DsSpinner } from '../spinner/spinner';

// Styles live in @helloantek/ds-css (classes ds-browser-frame*); this component renders ds-react's BrowserFrame.
// Driving the page is yours: pass the status, the address and where the agent points as they change.

export type { BrowserFrameStatus };

export interface BrowserFrameLabels {
  label: string;
  live: string;
  you: string;
  takeOver: string;
  handBack: string;
  retry: string;
  back: string;
  forward: string;
  reload: string;
  controlTitle: string;
  errorTitle: string;
  pointer: string;
  loading: string;
}

const LABELS: BrowserFrameLabels = {
  label: 'Browser',
  live: 'Live',
  you: 'You',
  takeOver: 'Take over',
  handBack: 'Hand back',
  retry: 'Retry',
  back: 'Back',
  forward: 'Forward',
  reload: 'Reload',
  controlTitle: 'You’re in control',
  errorTitle: 'The page didn’t load',
  pointer: 'Assist',
  loading: 'Loading',
};

/**
 * Figma pattern "Browser Frame" on a native `<section>`: a small browser window showing a page an agent works in, so
 * people can watch and step in. While the agent drives, blue rings pulse round the frame, Live sits in the address bar,
 * the page takes no input and the agent pointer moves to what it clicks; loading shows a progress line over a skeleton;
 * Take over pauses the agent and the page becomes yours, Hand back returns it; a page that did not load offers Take
 * over and Retry. The page is the content.
 *
 *     <section dsBrowserFrame url="trade.northwind.com/order/2291/review" status="live" statusText="Agent is placing the order"
 *       pointerTarget="[data-step=place]" (takeOver)="…">…the page…</section>
 */
@Component({
  selector: 'section[dsBrowserFrame]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsBadge, DsButton, DsIcon, DsLeadingIcon, DsSpinner],
  host: {
    '[class]': '"ds-browser-frame ds-browser-frame--" + status()',
    '[attr.aria-label]': 't().label',
    '[attr.aria-busy]': 'status() === "loading" || null',
    '[attr.url]': 'null',
    '[attr.status]': 'null',
    '[attr.statusText]': 'null',
    '[attr.progress]': 'null',
    '[attr.tab]': 'null',
    '[attr.control]': 'null',
    '[attr.error]': 'null',
    '[attr.pointerTarget]': 'null',
    '[attr.pointer]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    @if (paused()) {
      <div class="ds-browser-frame__tabs">
        <span class="ds-browser-frame__dots" aria-hidden="true"><span></span><span></span><span></span></span>
        <div class="ds-browser-frame__tab">
          <span class="ds-browser-frame__favicon" aria-hidden="true"></span>
          <span class="ds-browser-frame__tab-title">{{ tab()?.title }}</span>
          ${riCloseLineHidden}
        </div>
      </div>
    }
    <div class="ds-browser-frame__chrome">
      @if (paused()) {
        <button dsButton variant="ghost" size="sm" [attr.aria-label]="t().back" (click)="back.emit()">${riArrowLeftLineIcon}</button>
        <button dsButton variant="ghost" size="sm" [attr.aria-label]="t().forward" (click)="forward.emit()">${riArrowRightLineIcon}</button>
        <button dsButton variant="ghost" size="sm" [attr.aria-label]="t().reload" (click)="reload.emit()">${riRefreshLineIcon}</button>
      } @else {
        <span class="ds-browser-frame__dots" aria-hidden="true"><span></span><span></span><span></span></span>
      }
      <div class="ds-browser-frame__address">
        ${riLockLineHidden}
        <span class="ds-browser-frame__url">{{ url() }}</span>
        @if (badge(); as b) {
          <span dsBadge variant="tint" [color]="b === 'live' ? 'blue' : 'amber'">{{ b === 'live' ? t().live : t().you }}</span>
        }
      </div>
    </div>
    @if (status() === 'loading') {
      <div class="ds-browser-frame__progress" role="progressbar" [attr.aria-label]="t().loading" aria-valuemin="0" aria-valuemax="100" [attr.aria-valuenow]="percent()">
        <span class="ds-browser-frame__progress-fill" [style.width.%]="share() * 100"></span>
      </div>
    }
    @if (paused()) {
      <div class="ds-browser-frame__control" role="status">
        <div class="ds-browser-frame__control-text">
          <span class="ds-browser-frame__control-title">{{ t().controlTitle }}</span>
          @if (control() !== undefined) {
            <span>{{ control() }}</span>
          }
        </div>
        <button dsButton size="sm" (click)="handBack.emit()">${riPlayLineLead}{{ t().handBack }}</button>
      </div>
    }
    <div #page class="ds-browser-frame__page" [attr.inert]="inert() ? '' : null">
      @if (status() === 'loading') {
        <div class="ds-browser-frame__skeleton" aria-hidden="true">
          <span class="ds-browser-frame__bar ds-browser-frame__bar--title"></span>
          <span class="ds-browser-frame__bar"></span>
          <div class="ds-browser-frame__block">
            <span class="ds-browser-frame__bar"></span>
            <span class="ds-browser-frame__bar"></span>
            <span class="ds-browser-frame__bar"></span>
          </div>
          <span class="ds-browser-frame__bar ds-browser-frame__bar--button"></span>
        </div>
      } @else if (status() === 'failed') {
        <div class="ds-browser-frame__error" role="alert">
          ${riErrorWarningLineHidden}
          <span class="ds-browser-frame__error-title">{{ t().errorTitle }}</span>
          @if (error() !== undefined) {
            <span>{{ error() }}</span>
          }
        </div>
      } @else {
        <ng-content />
      }
      @if (shownPointer(); as p) {
        <span class="ds-browser-frame__pointer" aria-hidden="true" [style.left.px]="p.x" [style.top.px]="p.y">
          ${riCursorFill}
          <span class="ds-browser-frame__pointer-tag">{{ t().pointer }}</span>
        </span>
      }
    </div>
    @if (!paused()) {
      <div class="ds-browser-frame__footer">
        @if (status() !== 'failed') {
          <span dsSpinner decorative></span>
        }
        <span class="ds-browser-frame__status">{{ statusText() }}</span>
        <button dsButton [variant]="status() === 'failed' ? 'ghost' : 'outline'" size="sm" (click)="takeOver.emit()">${riUserLineLead}{{ t().takeOver }}</button>
        @if (status() === 'failed') {
          <button dsButton variant="outline" size="sm" (click)="retry.emit()">${riRefreshLineLead}{{ t().retry }}</button>
        }
      </div>
    }
  `,
})
export class DsBrowserFrame {
  /** The page's address: "trade.northwind.com/order/2291/review". */
  readonly url = input.required<string>();
  /** Who has the page: the agent drives it (`live`), it loads, you took over (`paused`), or it did not load. */
  readonly status = input<BrowserFrameStatus>('live');
  /** The footer's line: "Agent is placing the order". */
  readonly statusText = input<string>();
  /** While it loads: how far (0–1). */
  readonly progress = input(0);
  /** Once you took over: the page's tab. */
  readonly tab = input<{ title: string }>();
  /** Once you took over: what the agent left for you. */
  readonly control = input<string>();
  /** When it failed: why. */
  readonly error = input<string>();
  /** While the agent drives: what it points at, a selector inside the page. */
  readonly pointerTarget = input<string | null>();
  /** Or where the pointer sits, in px from the page's top left corner. */
  readonly pointer = input<{ x: number; y: number } | null>();
  readonly labels = input<Partial<BrowserFrameLabels>>({});

  readonly takeOver = output<void>();
  readonly handBack = output<void>();
  readonly retry = output<void>();
  readonly back = output<void>();
  readonly forward = output<void>();
  readonly reload = output<void>();

  protected readonly t = computed<BrowserFrameLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly badge = computed(() => browserFrameBadge(this.status()));
  protected readonly inert = computed(() => browserFrameInert(this.status()));
  protected readonly paused = computed(() => this.status() === 'paused');
  protected readonly share = computed(() => Math.min(Math.max(this.progress(), 0), 1));
  protected readonly percent = computed(() => Math.round(this.progress() * 100));

  private readonly page = viewChild.required<ElementRef<HTMLElement>>('page');
  private readonly measured = signal<{ x: number; y: number } | null>(null);
  private run = 0;
  protected readonly shownPointer = computed(() => (this.status() === 'live' ? (this.pointer() ?? this.measured()) : null));

  constructor() {
    let observer: ResizeObserver | null = null;
    inject(DestroyRef).onDestroy(() => {
      this.run++;
      observer?.disconnect();
    });
    // The pointer goes to its target: measured in the page after each render, again when the page changes size.
    afterRenderEffect(() => {
      const page = this.page().nativeElement;
      const target = this.status() === 'live' ? this.pointerTarget() : null;
      observer?.disconnect();
      observer = null;
      if (!target) return this.measured.set(null);
      const measure = () => {
        const el = page.querySelector(target);
        if (!el) return this.measured.set(null);
        const next = pointerAt(page.getBoundingClientRect(), el.getBoundingClientRect());
        const prev = this.measured();
        if (!prev || prev.x !== next.x || prev.y !== next.y) this.measured.set(next);
      };
      measure();
      // Web fonts that load later move the target (the page keeps its size): measure again once they are in.
      const run = ++this.run;
      document.fonts?.ready.then(() => run === this.run && measure());
      if (typeof ResizeObserver !== 'undefined') {
        observer = new ResizeObserver(measure);
        observer.observe(page);
      }
    });
  }
}
