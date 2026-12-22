import { computed, signal } from '@angular/core';
import { addressProblem, maskKey, settingsChanged, suggestAddress } from '@helloantek/ds-core';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsButton } from '../button/button';
import { DsField } from '../field/field';
import { DsInput } from '../input/input';
import { riSlackFillIcon } from '../internal/remix';
import { DsSelect } from '../select/select';
import { DsIcon } from '../slots/slots';
import { DsIntegrationSettings, DsIntegrationSettingsKey, DsIntegrationSettingsSection } from './integration-settings';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6736-12241';

const meta = {
  title: 'Patterns/Integration Settings',
  decorators: [moduleMetadata({ imports: [DsIntegrationSettings, DsIntegrationSettingsKey, DsIntegrationSettingsSection, DsButton, DsField, DsIcon, DsInput, DsSelect] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Integration Settings** ([open in Figma](${FIGMA_URL})) for Angular: \`<form dsIntegrationSettings>\` with the same markup and \`ds-integration-settings\` classes as the React IntegrationSettings. \`heading\`, \`badge\` and \`status\` name the service, an \`<svg dsIcon>\` is its logo; \`[paused]\` with \`(pausedChange)\` is the switch. A \`<div dsIntegrationSettingsSection>\` per setting holds a Field; \`<div dsIntegrationSettingsKey>\` puts a button next to a key. \`[changed]\` shows the save bar (\`(save)\`, \`(discard)\`), \`problem\` holds Save back.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// Figma's sample (Integration Settings, 6736:12241); the React stories' fixtures.
const DOMAIN = 'slack.com';
const ZONES = [
  { value: 'london', label: '(GMT +00:00) London' },
  { value: 'berlin', label: '(GMT +01:00) Berlin' },
  { value: 'helsinki', label: '(GMT +02:00) Helsinki' },
  { value: 'new-york', label: '(GMT −05:00) New York' },
];
const SAVED = { address: 'acme.slack.com', zone: 'berlin' };
/** Sample keys, not real ones. */
const KEY = 'xoxb-sample-key-3f9a';
const NEW_KEY = 'xoxb-sample-key-81c4';
const WHY = { empty: 'Enter the address.', spaces: 'An address has no spaces.', characters: 'Use only letters, numbers, dots and dashes.', domain: `The address ends in .${DOMAIN}.` };

/** The React stories' SlackSettings: one card that drives every state. */
class SlackSettings {
  readonly saved = signal(SAVED);
  readonly draft = signal(SAVED);
  readonly paused = signal(false);
  readonly key = signal(KEY);
  /** A new key shows in full, once. */
  readonly fresh = signal(false);
  readonly changed = computed(() => settingsChanged(this.saved(), this.draft()));
  readonly error = computed(() => {
    const problem = addressProblem(this.draft().address, DOMAIN);
    const suggestion = suggestAddress(this.draft().address, DOMAIN);
    return problem ? [WHY[problem], suggestion && `Try ${suggestion}.`].filter(Boolean).join(' ') : undefined;
  });
  readonly shownKey = computed(() => (this.fresh() ? this.key() : maskKey(this.key())));

  constructor(start: 'saved' | 'changed' | 'invalid' | 'paused' = 'saved') {
    if (start === 'changed') this.set({ zone: 'london' });
    if (start === 'invalid') this.set({ address: 'acme slack' });
    this.paused.set(start === 'paused');
  }

  set(part: Partial<typeof SAVED>) {
    this.draft.update((draft) => ({ ...draft, ...part }));
  }

  pause(paused: boolean) {
    this.paused.set(paused);
    this.fresh.set(false);
  }

  regenerate() {
    this.key.set(NEW_KEY);
    this.fresh.set(true);
  }
}

/** The card of the story's prop `s` (a SlackSettings). */
const card = (s: string) => `
  <form dsIntegrationSettings heading="Slack workspace" badge="128 channels"
    [status]="${s}.paused() ? 'Paused – nothing is sent to Slack' : 'Connected on March 4, 2026 at 09:12'"
    [paused]="${s}.paused()" (pausedChange)="${s}.pause($event)" [changed]="${s}.changed()" [problem]="${s}.error() ? 'Fix the address to save' : undefined"
    (save)="${s}.saved.set(${s}.draft())" (discard)="${s}.draft.set(${s}.saved())">
    ${riSlackFillIcon}
    <div dsIntegrationSettingsSection>
      <div dsField label="Bot token" [description]="${s}.fresh() ? 'Copy it now – you won’t see it in full again.' : 'Only shown in full once, when it is made.'" [disabled]="${s}.paused()">
        <div dsIntegrationSettingsKey>
          <ds-input readonly [value]="${s}.shownKey()" />
          <button type="button" dsButton variant="outline" [disabled]="${s}.paused()" (click)="${s}.regenerate()">Regenerate</button>
        </div>
      </div>
    </div>
    <div dsIntegrationSettingsSection>
      <div dsField label="Workspace address" [description]="${s}.error() ? undefined : 'From Slack › Settings › Workspace address'" [error]="${s}.error()" [disabled]="${s}.paused()">
        <ds-input prefix="https://" [value]="${s}.draft().address" (valueChange)="${s}.set({ address: $event })" />
      </div>
    </div>
    <div dsIntegrationSettingsSection>
      <div dsField label="Time zone" description="Daily digests go out at 9:00 in this zone." [disabled]="${s}.paused()">
        <ds-select [options]="ZONES" [value]="${s}.draft().zone" (valueChange)="${s}.set({ zone: $event })" />
      </div>
    </div>
  </form>`;
const story = (start?: 'saved' | 'changed' | 'invalid' | 'paused'): StoryObj => ({
  render: () => ({ props: { s: new SlackSettings(start), ZONES }, template: `<div style="width: 520px;">${card('s')}</div>` }),
});

/** Change a setting, save or discard it, make a new key, pause the service. */
export const Playground = story();

/** Figma's Saved: everything as it is. */
export const Saved = story();

/** Figma's Changed: a save bar with Discard and Save. */
export const Changed = story('changed');

/** Figma's Wrong value: why, and Save holds back. */
export const WrongValue = story('invalid');

/** Figma's Paused: the settings stay, greyed out. */
export const Paused = story('paused');

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { a: new SlackSettings('changed'), b: new SlackSettings('paused'), c: new SlackSettings('changed'), d: new SlackSettings('paused'), ZONES },
    template: `<div style="display: grid;">
      ${[['light', 'a', 'b'], ['dark', 'c', 'd']]
        .map(
          ([scheme, left, right]) => `<div data-ds-brand="theme-1" data-ds-scheme="${scheme}" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 520px); gap: 40px; align-items: start;">
        ${card(left)}
        ${card(right)}
      </div>`,
        )
        .join('')}
    </div>`,
  }),
};
