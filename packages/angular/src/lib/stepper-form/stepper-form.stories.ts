import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { filledInvites, freeSlug, inviteNames, seatPrice, slugify, slugProblem } from '@helloantek/ds-core';
import { DsButton } from '../button/button';
import { DsField } from '../field/field';
import { DsInput } from '../input/input';
import { riAddLineLead, riCloseLineIcon } from '../internal/remix';
import { DsRadio, DsRadioGroup } from '../radio/radio';
import { DsIcon, DsLeadingIcon } from '../slots/slots';
import { DsSelect } from '../select/select';
import { DsStepperForm, DsStepperFormResult, DsStepperFormReview, DsStepperFormStep } from './stepper-form';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6702-10018';

// Figma's Stepper Form sample (6702:10018), the React stories' fixtures: setting up a workspace in four steps.
const TAKEN = ['northwind'];
const SUGGESTIONS: Record<string, string> = { northwind: 'northwind-studio' };
const ROLES = [
  { value: 'Admin', label: 'Admin' },
  { value: 'Member', label: 'Member' },
];
const PLANS = [
  { value: 'free', label: 'Free', caption: 'Up to 3 people, 2 projects', perSeat: 0 },
  { value: 'team', label: 'Team', caption: '€12 per person a month, unlimited projects', perSeat: 12 },
  { value: 'enterprise', label: 'Enterprise', caption: 'SSO, audit log and a contract – talk to sales', perSeat: 0 },
];
const INVITES = [
  { email: 'ana@northwind.co', role: 'Admin' },
  { email: 'jonas@northwind.co', role: 'Member' },
  { email: '', role: 'Member' },
];

@Component({
  selector: 'ds-workspace-setup-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsButton, DsIcon, DsLeadingIcon, DsField, DsInput, DsRadio, DsRadioGroup, DsSelect, DsStepperForm, DsStepperFormResult, DsStepperFormReview, DsStepperFormStep],
  host: { style: 'display: contents' },
  template: `
    @if (done()) {
      <section dsStepperFormResult [title]="name() + ' is ready'" [description]="people().length + ' invites sent · ' + chosen().label + ' plan, 14 days free'">
        <button type="button" dsButton size="sm">Open workspace</button>
      </section>
    } @else {
      <form dsStepperForm [(step)]="step" [canContinue]="canContinue" (created)="done.set(true)">
        <ng-template dsStepperFormStep label="Workspace" title="Name your workspace" description="This is where your team’s projects live.">
          <div class="ds-stepper-form__fields">
            <div dsField label="Workspace name"><ds-input [value]="name()" (valueChange)="name.set($event)" /></div>
            <div dsField label="Workspace URL" [description]="slugError() === undefined ? 'Lowercase letters, numbers and dashes' : undefined" [error]="slugError()">
              <ds-input prefix="affect.app/" [value]="slug()" (valueChange)="slug.set($event); checked.set(false)" />
            </div>
          </div>
        </ng-template>
        <ng-template #skip><button type="button" dsButton variant="ghost" size="sm" (click)="step.set(2)">Skip for now</button></ng-template>
        <ng-template dsStepperFormStep label="Team" title="Invite your team" [description]="'They get an email with a link to join ' + name() + '.'" [extra]="skip">
          <ul class="ds-stepper-form__list" aria-label="Invites">
            @for (invite of invites(); track $index) {
              <li class="ds-stepper-form__line">
                <ds-input type="email" [aria-label]="'Email ' + ($index + 1)" placeholder="name@company.com" [value]="invite.email" (valueChange)="setInvite($index, { email: $event })" />
                <ds-select [aria-label]="'Role ' + ($index + 1)" [options]="roles" [value]="invite.role" (valueChange)="setInvite($index, { role: $any($event) })" />
                <button type="button" dsButton variant="ghost" size="sm" [attr.aria-label]="'Remove invite ' + ($index + 1)" (click)="removeInvite($index)">${riCloseLineIcon}</button>
              </li>
            }
          </ul>
          <button type="button" dsButton variant="ghost" size="sm" (click)="addInvite()">${riAddLineLead}Add another</button>
        </ng-template>
        <ng-template dsStepperFormStep label="Plan" title="Pick a plan" description="You can change it any time. Team starts with a 14-day trial.">
          <fieldset dsRadioGroup label="Plan" class="ds-stepper-form__choices" [(value)]="plan">
            @for (p of plans; track p.value) {
              <ds-radio card [value]="p.value" [label]="p.label" [caption]="p.caption" />
            }
          </fieldset>
        </ng-template>
        <ng-template dsStepperFormStep label="Review" title="Review and create" description="Nothing is created until you confirm." continueLabel="Create workspace">
          <dl dsStepperFormReview [rows]="rows()" (edit)="step.set($event)"></dl>
        </ng-template>
      </form>
    }
  `,
})
class WorkspaceSetupDemo {
  /** Where it starts (0–3), or `done`. */
  readonly start = input<number | 'done'>(0);
  /** The name typed on step 1. */
  readonly startName = input('Northwind Studio');

  protected readonly roles = ROLES;
  protected readonly plans = PLANS;
  protected readonly step = signal(0);
  protected readonly done = signal(false);
  protected readonly name = signal('');
  protected readonly slug = signal('');
  protected readonly checked = signal(false);
  protected readonly invites = signal(INVITES);
  protected readonly plan = signal<string | null>('team');

  ngOnInit() {
    const start = this.start();
    this.step.set(start === 'done' ? 3 : start);
    this.done.set(start === 'done');
    this.name.set(this.startName());
    this.slug.set(slugify(this.startName()));
    this.checked.set(this.startName() !== 'Northwind Studio');
  }

  protected readonly problem = computed(() => slugProblem(this.slug(), TAKEN));
  protected readonly slugError = computed(() => {
    const problem = this.problem();
    if (!this.checked() || problem === null) return undefined;
    if (problem === 'taken') return `This address is taken. Try ${SUGGESTIONS[this.slug()] ?? freeSlug(this.slug(), TAKEN)}.`;
    return problem === 'empty' ? 'Choose an address.' : 'Use lowercase letters, numbers and dashes.';
  });
  protected readonly chosen = computed(() => PLANS.find((p) => p.value === this.plan()) ?? PLANS[1]);
  protected readonly people = computed(() => filledInvites(this.invites()));
  protected readonly rows = computed(() => {
    const chosen = this.chosen();
    const people = this.people();
    return [
      { label: 'Workspace', value: `${this.name()} · affect.app/${this.slug()}` },
      { label: 'Team', value: people.length ? `${people.length} invites: ${inviteNames(this.invites(), 'Member').join(', ')}` : 'Nobody yet' },
      { label: 'Plan', value: chosen.perSeat ? `${chosen.label} · 14-day trial, then €${seatPrice(chosen.perSeat, this.invites())} a month` : chosen.label },
    ];
  });

  protected readonly canContinue = (at: number) => {
    if (at !== 0) return true;
    this.checked.set(true);
    return this.problem() === null;
  };

  protected setInvite(index: number, patch: Partial<(typeof INVITES)[number]>) {
    this.invites.update((all) => all.map((x, i) => (i === index ? { ...x, ...patch } : x)));
  }

  protected removeInvite(index: number) {
    this.invites.update((all) => all.filter((_, i) => i !== index));
  }

  protected addInvite() {
    this.invites.update((all) => [...all, { email: '', role: 'Member' }]);
  }
}

const meta = {
  title: 'Patterns/Stepper Form',
  decorators: [moduleMetadata({ imports: [WorkspaceSetupDemo] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Stepper Form** ([open in Figma](${FIGMA_URL})) for Angular: \`<form dsStepperForm>\` with the same markup and \`ds-stepper-form\` classes as the React StepperForm. Each step is an \`<ng-template dsStepperFormStep>\` (\`label\`, \`title\`, \`description\`, \`continueLabel\`, \`extra\`); \`[(step)]\` is the step shown, \`[canContinue]\` keeps it when a field is wrong, \`(created)\` fires on the last step. \`<dl dsStepperFormReview>\` lists the review with Edit, and \`<section dsStepperFormResult>\` is what the card becomes.`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (attrs: string) => `<div style="width: 480px"><ds-workspace-setup-demo ${attrs} /></div>`;
const story = (template: string, name?: string): StoryObj => ({ ...(name ? { name } : {}), render: () => ({ template }) });

/** The whole flow: fix the address, invite, pick a plan, review and create. */
export const Playground = story(box(`startName="Northwind"`));

/** Figma's Step 1: one question, checked in place. */
export const Step1 = story(box(''), 'Step 1');

/** Figma's Invalid: the problem and a way out, under the field. */
export const Invalid = story(box(`startName="Northwind"`));

/** Figma's Step 2: the first step done, Back keeps it. */
export const Step2 = story(box(`[start]="1"`), 'Step 2');

/** Figma's Step 3: a choice of a few, one picked. */
export const Step3 = story(box(`[start]="2"`), 'Step 3');

/** Figma's Step 4: review, Edit goes back to that step. */
export const Review = story(box(`[start]="3"`));

/** Figma's Done: the card becomes the result. */
export const Done = story(box(`start="done"`));

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    template: `
      <div style="display: grid">
        @for (scheme of ['light', 'dark']; track scheme) {
          <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 480px); gap: 40px; align-items: start">
            <ds-workspace-setup-demo startName="Northwind" />
            <ds-workspace-setup-demo [start]="2" />
          </div>
        }
      </div>
    `,
  }),
};
