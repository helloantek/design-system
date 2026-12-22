import { addressProblem, maskKey, settingsChanged, suggestAddress } from '@helloantek/ds-core';
import { RiSlackFill } from '@remixicon/react';
import { useState } from 'react';
import { Button } from '../Button/Button';
import { Field } from '../Field/Field';
import { Input } from '../Input/Input';
import { Select } from '../Select/Select';
import { IntegrationSettings, IntegrationSettingsKey, IntegrationSettingsSection } from './IntegrationSettings';

// Figma's Integration Settings sample (6736:12241): a Slack workspace. One component drives every state, so the
// stories, the visual check and the Angular build show the same card.

export const DOMAIN = 'slack.com';
export const ZONES = [
  { value: 'london', label: '(GMT +00:00) London' },
  { value: 'berlin', label: '(GMT +01:00) Berlin' },
  { value: 'helsinki', label: '(GMT +02:00) Helsinki' },
  { value: 'new-york', label: '(GMT −05:00) New York' },
];
export const SAVED = { address: 'acme.slack.com', zone: 'berlin' };
/** Sample keys, not real ones. */
export const KEY = 'xoxb-sample-key-3f9a';
export const NEW_KEY = 'xoxb-sample-key-81c4';

export interface SlackSettingsProps {
  /** Figma's state: nothing touched, the time zone changed, a space in the address, or switched off. */
  start?: 'saved' | 'changed' | 'invalid' | 'paused';
}

export function SlackSettings({ start = 'saved' }: SlackSettingsProps) {
  const [saved, setSaved] = useState(SAVED);
  const [draft, setDraft] = useState(start === 'changed' ? { ...SAVED, zone: 'london' } : start === 'invalid' ? { ...SAVED, address: 'acme slack' } : SAVED);
  const [paused, setPaused] = useState(start === 'paused');
  const [key, setKey] = useState(KEY);
  /** A new key shows in full, once. */
  const [fresh, setFresh] = useState(false);

  const problem = addressProblem(draft.address, DOMAIN);
  const suggestion = suggestAddress(draft.address, DOMAIN);
  const why = { empty: 'Enter the address.', spaces: 'An address has no spaces.', characters: 'Use only letters, numbers, dots and dashes.', domain: `The address ends in .${DOMAIN}.` };
  const error = problem ? [why[problem], suggestion && `Try ${suggestion}.`].filter(Boolean).join(' ') : undefined;

  return (
    <IntegrationSettings
      icon={<RiSlackFill />}
      title="Slack workspace"
      badge="128 channels"
      status={paused ? 'Paused – nothing is sent to Slack' : 'Connected on March 4, 2026 at 09:12'}
      paused={paused}
      onPausedChange={(next) => {
        setPaused(next);
        setFresh(false);
      }}
      changed={settingsChanged(saved, draft)}
      problem={problem ? 'Fix the address to save' : undefined}
      onSave={() => setSaved(draft)}
      onDiscard={() => setDraft(saved)}
    >
      <IntegrationSettingsSection>
        <Field label="Bot token" description={fresh ? 'Copy it now – you won’t see it in full again.' : 'Only shown in full once, when it is made.'} disabled={paused}>
          <IntegrationSettingsKey>
            <Input readOnly value={fresh ? key : maskKey(key)} />
            <Button
              type="button"
              variant="outline"
              disabled={paused}
              onClick={() => {
                setKey(NEW_KEY);
                setFresh(true);
              }}
            >
              Regenerate
            </Button>
          </IntegrationSettingsKey>
        </Field>
      </IntegrationSettingsSection>
      <IntegrationSettingsSection>
        <Field label="Workspace address" description={error === undefined ? 'From Slack › Settings › Workspace address' : undefined} error={error} disabled={paused}>
          <Input
            prefix="https://"
            value={draft.address}
            onChange={(e) => {
              const address = e.currentTarget.value;
              setDraft((d) => ({ ...d, address }));
            }}
          />
        </Field>
      </IntegrationSettingsSection>
      <IntegrationSettingsSection>
        <Field label="Time zone" description="Daily digests go out at 9:00 in this zone." disabled={paused}>
          <Select options={ZONES} value={draft.zone} onValueChange={(zone) => setDraft((d) => ({ ...d, zone }))} />
        </Field>
      </IntegrationSettingsSection>
    </IntegrationSettings>
  );
}
