import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, Directive, TemplateRef, computed, contentChildren, inject, input, model, output } from '@angular/core';
import { agentDone, findingProgressStep, findingsOrder, findingTotals } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import {
  riArrowRightLineTrail,
  riCheckLine,
  riProgress1Line,
  riProgress2Line,
  riProgress3Line,
  riProgress4Line,
  riProgress5Line,
  riProgress6Line,
  riProgress7Line,
  riShieldCheckLineHidden,
} from '../internal/remix';
import { DsTrailingIcon } from '../slots/slots';

// Styles live in @helloantek/ds-css (classes ds-agent-findings*); this component renders ds-react's AgentFindings
// markup.

/** An agent of the swarm. */
export interface FindingAgent {
  id: string;
  name: string;
  /** Its 16 px logo: the name of an `<ng-template dsAgentFindingsIcon>`. */
  icon?: string;
  /** What it checks now ("Checking access control on mint"), or how long it took ("Done in 6m 10s"). */
  task: string;
  /** Checks done and in all ("11/24"); it is done when all ran. */
  checked: number;
  checks: number;
  /** Critical issues and warnings it found so far. */
  critical?: number;
  warnings?: number;
}

export type FindingSeverity = 'critical' | 'warning' | 'note';

/** Something an agent found. */
export interface Finding {
  id: string;
  severity: FindingSeverity;
  title: string;
  /** The agent's id. */
  agent: string;
  /** Where: "Token.sol:204". */
  place: string;
  /** When, already formatted: "now", "5s". */
  time: string;
  /** The detail it opens to. */
  text?: string;
}

export interface AgentFindingsLabels {
  title: string;
  checks: (checked: number, checks: number) => string;
  critical: (n: number) => string;
  warnings: (n: number) => string;
  clean: string;
  agents: string;
  /** After an agent's "11/24". */
  checksSuffix: string;
  criticalSuffix: string;
  warningsSuffix: (n: number) => string;
  latest: string;
  all: string;
  severity: Record<FindingSeverity, string>;
  open: string;
  dismiss: string;
  /** The feed is empty while the agents check. */
  none: string;
  /** The feed is empty and all checks ran. */
  passed: (checks: number) => string;
}

const LABELS: AgentFindingsLabels = {
  title: 'Verification',
  checks: (checked, checks) => `${checked} of ${checks} checks`,
  critical: (n) => `${n} critical`,
  warnings: (n) => (n === 1 ? '1 warning' : `${n} warnings`),
  clean: 'No findings',
  agents: 'Agents',
  checksSuffix: ' checks',
  criticalSuffix: ' critical',
  warningsSuffix: (n) => (n === 1 ? ' warning' : ' warnings'),
  latest: 'Latest findings',
  all: 'All findings',
  severity: { critical: 'Critical', warning: 'Warning', note: 'Note' },
  open: 'Open in editor',
  dismiss: 'Dismiss',
  none: 'No findings yet.',
  passed: (checks) => `No findings. All ${checks} checks passed.`,
};

const BADGE = { critical: 'red', warning: 'amber', note: 'blue' } as const;

/** A logo, in `currentColor`: `<ng-template dsAgentFindingsIcon="claude"><svg …></svg></ng-template>`. */
@Directive({ selector: 'ng-template[dsAgentFindingsIcon]' })
export class DsAgentFindingsIcon {
  /** The name agents give as `icon`. */
  readonly name = input.required<string>({ alias: 'dsAgentFindingsIcon' });
  readonly template = inject(TemplateRef);
}

/**
 * Figma pattern "Agent Findings" (`<section dsAgentFindings>`): a swarm of agents checking something at once. One calm
 * row per agent with what it checks, its progress and how many critical issues and warnings it found; below, the
 * findings arrive in a short feed, newest on top (most severe first once all are done). A finding opens to its detail
 * with Open in editor and Dismiss. Logos are named templates.
 *
 *     <section dsAgentFindings [agents]="agents" [findings]="findings" [(openFinding)]="open" (dismiss)="dismiss($event)">
 *       <ng-template dsAgentFindingsIcon="claude"><svg …></svg></ng-template>
 *     </section>
 */
@Component({
  selector: 'section[dsAgentFindings]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, DsBadge, DsButton, DsTrailingIcon],
  host: {
    class: 'ds-agent-findings',
    '[attr.aria-label]': 't().title',
    '[attr.agents]': 'null',
    '[attr.findings]': 'null',
    '[attr.openFinding]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <div class="ds-agent-findings__header">
      ${riShieldCheckLineHidden}
      <span class="ds-agent-findings__title">{{ t().title }}</span>
      <span class="ds-agent-findings__checks">{{ t().checks(totals().checked, totals().checks) }}</span>
      <span class="ds-agent-findings__totals">
        @if (totals().critical + totals().warnings === 0) {
          <span class="ds-agent-findings__clean">{{ t().clean }}</span>
        } @else {
          <span class="ds-agent-findings__critical">{{ t().critical(totals().critical) }}</span>
          <span class="ds-agent-findings__warnings">{{ t().warnings(totals().warnings) }}</span>
        }
      </span>
    </div>
    <ul class="ds-agent-findings__agents" [attr.aria-label]="t().agents">
      @for (row of rows(); track row.agent.id) {
        <li [class]="'ds-agent-findings__agent' + (row.done ? ' ds-agent-findings__agent--done' : '')" [attr.data-agent]="row.agent.id">
          <span class="ds-agent-findings__tile" aria-hidden="true"><ng-container [ngTemplateOutlet]="icons().get(row.agent.icon ?? '') ?? null" /></span>
          <span class="ds-agent-findings__name">
            <span class="ds-agent-findings__agent-name">{{ row.agent.name }}</span>
            <span class="ds-agent-findings__task">{{ row.agent.task }}</span>
          </span>
          @if (row.done) {
            <span class="ds-agent-findings__status" aria-hidden="true">${riCheckLine}</span>
          } @else {
            <span class="ds-agent-findings__progress" aria-hidden="true">
              @switch (row.step) {
                @case (1) {
                  ${riProgress1Line}
                }
                @case (2) {
                  ${riProgress2Line}
                }
                @case (3) {
                  ${riProgress3Line}
                }
                @case (4) {
                  ${riProgress4Line}
                }
                @case (5) {
                  ${riProgress5Line}
                }
                @case (6) {
                  ${riProgress6Line}
                }
                @default {
                  ${riProgress7Line}
                }
              }
            </span>
          }
          <span class="ds-agent-findings__count">{{ row.agent.checked }}/{{ row.agent.checks }}<span class="ds-agent-findings__sr">{{ t().checksSuffix }}</span></span>
          <span [class]="'ds-agent-findings__tally ds-agent-findings__tally--critical' + (row.critical ? '' : ' ds-agent-findings__tally--zero')"
            ><span class="ds-agent-findings__dot" aria-hidden="true"></span>{{ row.critical }}<span class="ds-agent-findings__sr">{{ t().criticalSuffix }}</span></span
          >
          <span [class]="'ds-agent-findings__tally ds-agent-findings__tally--warning' + (row.warnings ? '' : ' ds-agent-findings__tally--zero')"
            ><span class="ds-agent-findings__dot" aria-hidden="true"></span>{{ row.warnings }}<span class="ds-agent-findings__sr">{{ t().warningsSuffix(row.warnings) }}</span></span
          >
        </li>
      }
    </ul>
    <div class="ds-agent-findings__findings">
      <p class="ds-agent-findings__findings-title" [attr.aria-hidden]="feed().length > 0 ? 'true' : null">{{ feedTitle() }}</p>
      @if (feed().length > 0) {
        <ol class="ds-agent-findings__feed" [attr.aria-label]="feedTitle()">
          @for (finding of feed(); track finding.id) {
            @let isOpen = finding.id === openFinding() && finding.text !== undefined;
            <li [class]="'ds-agent-findings__finding' + (isOpen ? ' ds-agent-findings__finding--open' : '')" [attr.data-finding]="finding.id">
              <button
                type="button"
                class="ds-agent-findings__toggle"
                [attr.aria-expanded]="finding.text !== undefined ? isOpen : null"
                [attr.aria-controls]="isOpen ? id + '-detail-' + finding.id : null"
                (click)="openFinding.set(isOpen ? null : finding.id)"
              >
                <span class="ds-agent-findings__top">
                  <span dsBadge variant="tint" [color]="badge[finding.severity]">{{ t().severity[finding.severity] }}</span>
                  <span class="ds-agent-findings__finding-title">{{ finding.title }}</span>
                  <span class="ds-agent-findings__time">{{ finding.time }}</span>
                </span>
                <span class="ds-agent-findings__where">
                  <span>{{ nameOf(finding.agent) }}</span>
                  <span aria-hidden="true">·</span>
                  <code class="ds-agent-findings__place">{{ finding.place }}</code>
                </span>
              </button>
              @if (isOpen) {
                <div class="ds-agent-findings__detail" [id]="id + '-detail-' + finding.id">
                  <p class="ds-agent-findings__text">{{ finding.text }}</p>
                  <div class="ds-agent-findings__actions">
                    <button dsButton variant="outline" size="sm" (click)="opened.emit(finding.id)">{{ t().open }}${riArrowRightLineTrail}</button>
                    <button dsButton variant="ghost" size="sm" (click)="dismiss.emit(finding.id)">{{ t().dismiss }}</button>
                  </div>
                </div>
              }
            </li>
          }
        </ol>
      } @else {
        <p class="ds-agent-findings__empty">
          @if (totals().done) {
            <span class="ds-agent-findings__status" aria-hidden="true">${riCheckLine}</span>
          }
          {{ totals().done ? t().passed(totals().checks) : t().none }}
        </p>
      }
    </div>
  `,
})
export class DsAgentFindings {
  /** The agents checking, one row each. */
  readonly agents = input<FindingAgent[]>([]);
  /** What they found, newest first. Once every agent is done the list shows most severe first. */
  readonly findings = input<Finding[]>([]);
  /** The finding opened to its detail (an id), or null. Two-way: `[(openFinding)]`. */
  readonly openFinding = model<string | null>(null);
  readonly labels = input<Partial<AgentFindingsLabels>>({});

  /** Open in editor, with the finding's id. */
  readonly opened = output<string>({ alias: 'open' });
  /** Dismiss, with the finding's id; the app removes it from `findings`. */
  readonly dismiss = output<string>();

  protected readonly id = uniqueId('ds-agent-findings');
  protected readonly badge = BADGE;
  private readonly iconTemplates = contentChildren(DsAgentFindingsIcon);
  protected readonly icons = computed(() => new Map(this.iconTemplates().map((icon) => [icon.name(), icon.template])));

  protected readonly t = computed<AgentFindingsLabels>(() => {
    const labels = this.labels();
    return { ...LABELS, ...labels, severity: { ...LABELS.severity, ...labels.severity } };
  });
  protected readonly totals = computed(() => findingTotals(this.agents()));
  protected readonly feed = computed(() => findingsOrder(this.findings(), this.totals().done));
  protected readonly feedTitle = computed(() => (this.totals().done && this.feed().length > 0 ? this.t().all : this.t().latest));
  protected readonly rows = computed(() =>
    this.agents().map((agent) => ({ agent, done: agentDone(agent), step: findingProgressStep(agent), critical: agent.critical ?? 0, warnings: agent.warnings ?? 0 })),
  );

  protected nameOf(agent: string) {
    return this.agents().find((a) => a.id === agent)?.name ?? agent;
  }
}
