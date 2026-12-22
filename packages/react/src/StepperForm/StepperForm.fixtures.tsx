import { filledInvites, freeSlug, inviteNames, seatPrice, slugify, slugProblem } from '@helloantek/ds-core';
import { RiAddLine, RiCloseLine } from '@remixicon/react';
import { useState } from 'react';
import { Button } from '../Button/Button';
import { Field } from '../Field/Field';
import { Input } from '../Input/Input';
import { Radio, RadioGroup } from '../Radio/Radio';
import { Select } from '../Select/Select';
import { StepperForm, StepperFormResult, StepperFormReview, StepperFormStep } from './StepperForm';

// Figma's Stepper Form sample (6702:10018): setting up a workspace in four steps. One component drives every state,
// so the stories, the visual check and the Angular build show the same flow.

export const TAKEN = ['northwind'];
/** A free address to offer for a taken one (otherwise the next numbered one). */
export const SUGGESTIONS: Record<string, string> = { northwind: 'northwind-studio' };
export const ROLES = [
  { value: 'Admin', label: 'Admin' },
  { value: 'Member', label: 'Member' },
];
export const PLANS = [
  { value: 'free', label: 'Free', caption: 'Up to 3 people, 2 projects', perSeat: 0 },
  { value: 'team', label: 'Team', caption: '€12 per person a month, unlimited projects', perSeat: 12 },
  { value: 'enterprise', label: 'Enterprise', caption: 'SSO, audit log and a contract – talk to sales', perSeat: 0 },
];
export const INVITES = [
  { email: 'ana@northwind.co', role: 'Admin' },
  { email: 'jonas@northwind.co', role: 'Member' },
  { email: '', role: 'Member' },
];

export interface WorkspaceSetupProps {
  /** Where it starts (0–3), or `done` for the result. */
  start?: number | 'done';
  /** The name typed on step 1 ("Northwind" with the address taken shows Invalid). */
  name?: string;
}

/** The sample flow: workspace, team, plan, review, then the result. */
export function WorkspaceSetup({ start = 0, name: startName = 'Northwind Studio' }: WorkspaceSetupProps) {
  const [step, setStep] = useState(start === 'done' ? 3 : start);
  const [done, setDone] = useState(start === 'done');
  const [name, setName] = useState(startName);
  const [slug, setSlug] = useState(slugify(startName));
  const [checked, setChecked] = useState(startName !== 'Northwind Studio');
  const [invites, setInvites] = useState(INVITES);
  const [plan, setPlan] = useState('team');

  const problem = slugProblem(slug, TAKEN);
  const slugError = !checked || problem === null ? undefined : problem === 'taken' ? `This address is taken. Try ${SUGGESTIONS[slug] ?? freeSlug(slug, TAKEN)}.` : problem === 'empty' ? 'Choose an address.' : 'Use lowercase letters, numbers and dashes.';
  const chosen = PLANS.find((p) => p.value === plan) ?? PLANS[1];
  const people = filledInvites(invites);
  const price = seatPrice(chosen.perSeat, invites);

  if (done) {
    return (
      <StepperForm
        result={
          <StepperFormResult
            title={`${name} is ready`}
            description={`${people.length} invites sent · ${chosen.label} plan, 14 days free`}
            action={<Button size="sm">Open workspace</Button>}
          />
        }
      >
        {null}
      </StepperForm>
    );
  }

  return (
    <StepperForm
      step={step}
      onStepChange={setStep}
      onContinue={(at) => {
        if (at === 0) {
          setChecked(true);
          return problem === null;
        }
        if (at === 3) setDone(true);
      }}
    >
      <StepperFormStep label="Workspace" title="Name your workspace" description="This is where your team’s projects live.">
        <div className="ds-stepper-form__fields">
          <Field label="Workspace name">
            <Input value={name} onChange={(e) => setName(e.currentTarget.value)} />
          </Field>
          <Field label="Workspace URL" description={slugError === undefined ? 'Lowercase letters, numbers and dashes' : undefined} error={slugError}>
            <Input
              prefix="affect.app/"
              value={slug}
              onChange={(e) => {
                setSlug(e.currentTarget.value);
                setChecked(false);
              }}
            />
          </Field>
        </div>
      </StepperFormStep>
      <StepperFormStep label="Team" title="Invite your team" description={`They get an email with a link to join ${name}.`} extraAction={<Button type="button" variant="ghost" size="sm" onClick={() => setStep(2)}>Skip for now</Button>}>
        <ul className="ds-stepper-form__list" aria-label="Invites">
          {invites.map((invite, i) => (
            <li key={i} className="ds-stepper-form__line">
              <Input
                type="email"
                aria-label={`Email ${i + 1}`}
                placeholder="name@company.com"
                value={invite.email}
                onChange={(e) => {
                  const email = e.currentTarget.value;
                  setInvites((all) => all.map((x, j) => (j === i ? { ...x, email } : x)));
                }}
              />
              <Select aria-label={`Role ${i + 1}`} options={ROLES} value={invite.role} onValueChange={(role) => setInvites((all) => all.map((x, j) => (j === i ? { ...x, role } : x)))} />
              <Button type="button" variant="ghost" size="sm" icon={<RiCloseLine />} aria-label={`Remove invite ${i + 1}`} onClick={() => setInvites((all) => all.filter((_, j) => j !== i))} />
            </li>
          ))}
        </ul>
        <Button type="button" variant="ghost" size="sm" leadingIcon={<RiAddLine />} onClick={() => setInvites((all) => [...all, { email: '', role: 'Member' }])}>
          Add another
        </Button>
      </StepperFormStep>
      <StepperFormStep label="Plan" title="Pick a plan" description="You can change it any time. Team starts with a 14-day trial.">
        <RadioGroup label="Plan" className="ds-stepper-form__choices" value={plan} onValueChange={setPlan}>
          {PLANS.map((p) => (
            <Radio key={p.value} card value={p.value} label={p.label} caption={p.caption} />
          ))}
        </RadioGroup>
      </StepperFormStep>
      <StepperFormStep label="Review" title="Review and create" description="Nothing is created until you confirm." continueLabel="Create workspace">
        <StepperFormReview
          rows={[
            { label: 'Workspace', value: `${name} · affect.app/${slug}`, onEdit: () => setStep(0) },
            { label: 'Team', value: people.length ? `${people.length} invites: ${inviteNames(invites, 'Member').join(', ')}` : 'Nobody yet', onEdit: () => setStep(1) },
            { label: 'Plan', value: chosen.perSeat ? `${chosen.label} · 14-day trial, then €${price} a month` : chosen.label, onEdit: () => setStep(2) },
          ]}
        />
      </StepperFormStep>
    </StepperForm>
  );
}
