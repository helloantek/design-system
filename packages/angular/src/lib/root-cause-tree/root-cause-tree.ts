import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, Directive, TemplateRef, computed, contentChildren, inject, input, model, output } from '@angular/core';
import { causeHypotheses, causeLayout, causeState, causeTotals, type CauseStatus } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import {
  riArrowRightSLineHidden,
  riCheckLineHidden,
  riCloseLineHidden,
  riErrorWarningLineHidden,
  riFileTextLineIcon,
  riLockLineHidden,
  riNodeTreeHidden,
} from '../internal/remix';
import { DsIcon } from '../slots/slots';
import { DsSpinner } from '../spinner/spinner';

// Styles live in @helloantek/ds-css (classes ds-root-cause-tree*); this component renders ds-react's RootCauseTree markup.

export type { CauseStatus };

/** A fact the agent checked: done, being checked, not the cause (skip), or what it needs from a person. */
export interface CauseFact {
  text: string;
  status: 'done' | 'checking' | 'skip' | 'need';
}

/** The failure on top, or a hypothesis that could explain it. */
export interface CauseNode {
  id: string;
  title: string;
  /** Its icon: the name of an `<ng-template dsRootCauseTreeIcon>`. */
  icon?: string;
  /** The files it points at: the first is shown, the others counted. */
  files?: string[];
  status: CauseStatus;
  /** The failure's status line: "Failed · 4 of 12". */
  note?: string;
  /** When it was ruled out, or how long the investigation took: "2:57". */
  time?: string;
  /** How its children explain it: any of them (or), or all together (and). */
  gate?: 'or' | 'and';
  children?: CauseNode[];
  /** What the agent found, shown when the node is open. */
  evidence?: CauseFact[];
  /** What to do next, shown when the node is open: the first is the main action. */
  actions?: string[];
}

/** What the agent needs once every hypothesis is ruled out. */
export interface CauseNeeds {
  title: string;
  evidence: CauseFact[];
  actions?: string[];
}

export interface RootCauseTreeLabels {
  title: string;
  investigating: string;
  found: string;
  stuck: string;
  totals: (hypotheses: number, ruledOut: number) => string;
  checking: string;
  confirmed: string;
  cause: string;
  ruledOut: string;
  ruledOutAt: (time: string) => string;
  untested: string;
  failed: string;
  gate: (gate: 'or' | 'and') => string;
}

const LABELS: RootCauseTreeLabels = {
  title: 'Root cause',
  investigating: 'Investigating',
  found: 'Found',
  stuck: 'Needs you',
  totals: (hypotheses, ruledOut) => `${hypotheses} hypotheses · ${ruledOut} ruled out`,
  checking: 'Checking',
  confirmed: 'Confirmed',
  cause: 'Root cause',
  ruledOut: 'Ruled out',
  ruledOutAt: (time) => `Ruled out at ${time}`,
  untested: 'Not checked yet',
  failed: 'Failed',
  gate: (gate) => gate.toUpperCase(),
};

const walk = (node: CauseNode): CauseNode[] => [node, ...(node.children ?? []).flatMap(walk)];

/** An icon, in `currentColor`: `<ng-template dsRootCauseTreeIcon="terminal"><svg …></svg></ng-template>`. */
@Directive({ selector: 'ng-template[dsRootCauseTreeIcon]' })
export class DsRootCauseTreeIcon {
  /** The name nodes give as `icon`. */
  readonly name = input.required<string>({ alias: 'dsRootCauseTreeIcon' });
  readonly template = inject(TemplateRef);
}

/**
 * Figma pattern "Root Cause Tree" (`<section dsRootCauseTree>`): an agent working out why something failed. The
 * failure sits on top; the hypotheses that could explain it hang under AND / OR gates, each with the files it points
 * at and where its check stands. The way down to the hypotheses still in play is lit, blue while checking and red once
 * the cause is found; ruled-out ones fade. Click a node to open its evidence below the tree, with what to do next;
 * when every hypothesis is ruled out, the agent says what it needs. Icons are named templates.
 *
 *     <section dsRootCauseTree [failure]="failure" [needs]="needs" (action)="act($event)">
 *       <ng-template dsRootCauseTreeIcon="terminal"><svg …></svg></ng-template>
 *     </section>
 */
@Component({
  selector: 'section[dsRootCauseTree]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, DsBadge, DsButton, DsIcon, DsSpinner],
  host: {
    '[class]': "'ds-root-cause-tree ds-root-cause-tree--' + state()",
    '[attr.aria-labelledby]': 'id + "-title " + id + "-failure"',
    '[attr.failure]': 'null',
    '[attr.open]': 'null',
    '[attr.needs]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <ng-template #factTemplate let-item>
      <li class="ds-root-cause-tree__fact">
        @if (item.status === 'checking') {
          <span dsSpinner size="sm" decorative></span>
        } @else {
          <span [class]="'ds-root-cause-tree__mark ds-root-cause-tree__mark--' + item.status" aria-hidden="true">
            @if (item.status === 'done') {
              ${riCheckLineHidden}
            } @else if (item.status === 'skip') {
              ${riArrowRightSLineHidden}
            }
          </span>
        }
        <span>{{ item.text }}</span>
      </li>
    </ng-template>
    <ng-template #actionsTemplate let-list let-node="node">
      @if (list?.length) {
        <div class="ds-root-cause-tree__actions">
          @for (label of list; track label; let i = $index) {
            <button dsButton [variant]="i === 0 ? 'default' : 'outline'" size="sm" (click)="action.emit({ node: node, action: label })">{{ label }}</button>
          }
        </div>
      }
    </ng-template>
    <header class="ds-root-cause-tree__header">
      ${riNodeTreeHidden}
      <h3 class="ds-root-cause-tree__title" [id]="id + '-title'">{{ t().title }}</h3>
      <span dsBadge variant="tint" [color]="state() === 'found' ? 'red' : state() === 'stuck' ? 'amber' : 'blue'" class="ds-root-cause-tree__state">{{
        state() === 'found' ? t().found : state() === 'stuck' ? t().stuck : t().investigating
      }}</span>
      <span class="ds-root-cause-tree__totals">{{ t().totals(totals().hypotheses, totals().ruledOut) }}</span>
    </header>
    <div class="ds-root-cause-tree__body">
      <div class="ds-root-cause-tree__tree">
        <div class="ds-root-cause-tree__board" [style.height.px]="layout().height">
          <svg class="ds-root-cause-tree__links" aria-hidden="true">
            <path class="ds-root-cause-tree__link" [attr.d]="layout().links" />
            @for (link of layout().lit; track link.id) {
              <path class="ds-root-cause-tree__lit" [attr.d]="link.d" />
            }
          </svg>
          @for (node of nodes(); track node.id) {
            <button
              type="button"
              [class]="nodeClass(node)"
              [style.left.px]="layout().places[node.id].x"
              [style.top.px]="layout().places[node.id].y"
              [style.width.px]="layout().places[node.id].w"
              [attr.aria-pressed]="open() === node.id"
              [attr.data-node]="node.id"
              (click)="toggle(node.id)"
            >
              <span class="ds-root-cause-tree__node-title">
                <span class="ds-root-cause-tree__icon" aria-hidden="true"><ng-container [ngTemplateOutlet]="icons().get(node.icon ?? '') ?? null" /></span>
                <span class="ds-root-cause-tree__name" [attr.id]="node === failure() ? id + '-failure' : null">{{ node.title }}</span>
              </span>
              <span class="ds-root-cause-tree__files">
                @if (node.files?.[0]; as first) {
                  <span dsBadge class="ds-root-cause-tree__file">${riFileTextLineIcon}{{ first }}</span>
                }
                @if ((node.files?.length ?? 0) > 1) {
                  <span class="ds-root-cause-tree__more">+{{ node.files!.length - 1 }}</span>
                }
              </span>
              <span class="ds-root-cause-tree__status">
                @switch (node.status) {
                  @case ('checking') {
                    <span dsSpinner size="sm" decorative></span>
                  }
                  @case ('ruled-out') {
                    ${riCloseLineHidden}
                  }
                  @case ('untested') {}
                  @default {
                    ${riErrorWarningLineHidden}
                  }
                }
                <span>{{ statusText(node) }}</span>
                @if (node.time && (node.status === 'ruled-out' || node.status === 'failed')) {
                  <span class="ds-root-cause-tree__time">{{ node.time }}</span>
                }
              </span>
            </button>
          }
          @for (gate of layout().gates; track gate.id) {
            <span dsBadge border class="ds-root-cause-tree__gate" [style.left.px]="gate.x" [style.top.px]="gate.y - 12">{{ t().gate(gateOf(gate.id)) }}</span>
          }
        </div>
      </div>
      @if (focus(); as f) {
        <div [class]="f.status === 'cause' || f.status === 'confirmed' ? 'ds-root-cause-tree__focus ds-root-cause-tree__focus--cause' : 'ds-root-cause-tree__focus'" [attr.data-node]="f.id">
          <div class="ds-root-cause-tree__focus-head">
            <span class="ds-root-cause-tree__icon" aria-hidden="true"><ng-container [ngTemplateOutlet]="icons().get(f.icon ?? '') ?? null" /></span>
            <h4 class="ds-root-cause-tree__focus-title">{{ f.title }}</h4>
            <span [class]="'ds-root-cause-tree__focus-status ds-root-cause-tree__focus-status--' + f.status" role="status">{{
              f.status === 'ruled-out' && f.time ? t().ruledOutAt(f.time) : statusText(f)
            }}</span>
          </div>
          @if (f.evidence?.length) {
            <ul class="ds-root-cause-tree__evidence">
              @for (item of f.evidence; track $index) {
                <ng-container [ngTemplateOutlet]="factTemplate" [ngTemplateOutletContext]="{ $implicit: item }" />
              }
            </ul>
          }
          <ng-container [ngTemplateOutlet]="actionsTemplate" [ngTemplateOutletContext]="{ $implicit: f.actions, node: f.id }" />
        </div>
      } @else if (state() === 'stuck' && needs(); as n) {
        <div class="ds-root-cause-tree__focus ds-root-cause-tree__focus--stuck">
          <div class="ds-root-cause-tree__focus-head">
            <span class="ds-root-cause-tree__icon" aria-hidden="true">${riLockLineHidden}</span>
            <h4 class="ds-root-cause-tree__focus-title">{{ n.title }}</h4>
            <span class="ds-root-cause-tree__focus-status ds-root-cause-tree__focus-status--stuck" role="status">{{ t().stuck }}</span>
          </div>
          <ul class="ds-root-cause-tree__evidence">
            @for (item of n.evidence; track $index) {
              <ng-container [ngTemplateOutlet]="factTemplate" [ngTemplateOutletContext]="{ $implicit: item }" />
            }
          </ul>
          <ng-container [ngTemplateOutlet]="actionsTemplate" [ngTemplateOutletContext]="{ $implicit: n.actions, node: null }" />
        </div>
      }
    </div>
  `,
})
export class DsRootCauseTree {
  /** The failure on top, with the hypotheses under it. */
  readonly failure = input.required<CauseNode>();
  /** The node open below the tree (its id); null shows the cause, the first one being checked, or what the agent needs. */
  readonly open = model<string | null>(null);
  /** What the agent needs once every hypothesis is ruled out. */
  readonly needs = input<CauseNeeds>();
  readonly labels = input<Partial<RootCauseTreeLabels>>({});

  /** An action of the open panel: the node's id (null for the needs panel) and the action's label. */
  readonly action = output<{ node: string | null; action: string }>();

  protected readonly id = uniqueId('ds-root-cause-tree');
  private readonly iconTemplates = contentChildren(DsRootCauseTreeIcon);
  protected readonly icons = computed(() => new Map(this.iconTemplates().map((icon) => [icon.name(), icon.template])));
  protected readonly t = computed<RootCauseTreeLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly state = computed(() => causeState(this.failure()));
  protected readonly totals = computed(() => causeTotals(this.failure()));
  protected readonly layout = computed(() => causeLayout(this.failure()));
  protected readonly nodes = computed(() => walk(this.failure()));
  protected readonly focus = computed(() => {
    const selected = this.open();
    const hypotheses = causeHypotheses(this.failure());
    const state = this.state();
    const fallback = state === 'found' ? hypotheses.find((n) => n.status === 'cause') : state === 'investigating' ? hypotheses.find((n) => n.status === 'checking') : undefined;
    return this.nodes().find((n) => n.id === selected) ?? fallback ?? null;
  });

  protected nodeClass(node: CauseNode) {
    return ['ds-root-cause-tree__node', `ds-root-cause-tree__node--${node.status}`, this.open() === node.id && 'ds-root-cause-tree__node--open'].filter(Boolean).join(' ');
  }

  protected statusText(node: CauseNode) {
    const t = this.t();
    switch (node.status) {
      case 'failed':
        return node.note ?? t.failed;
      case 'checking':
        return t.checking;
      case 'confirmed':
        return t.confirmed;
      case 'cause':
        return t.cause;
      case 'ruled-out':
        return t.ruledOut;
      default:
        return t.untested;
    }
  }

  protected gateOf(id: string) {
    return this.nodes().find((n) => n.id === id)?.gate ?? 'or';
  }

  protected toggle(id: string) {
    this.open.set(this.open() === id ? null : id);
  }
}
