/// <reference types="vite/client" />
import { useEffect, useId, useRef, useState } from 'react';
import { RiArrowRightSLine, RiRefreshLine } from '@remixicon/react';
import {
  Alert, AlertDialog, AlertDialogAction, AlertDialogCancel, Button, Card, CardContent, CardFooter, CardHeader,
  Checkbox, Field, Input, Spinner, StepperForm, StepperFormResult, StepperFormReview, StepperFormStep, Switch, Textarea,
} from '@helloantek/ds-react';
import { AddressFields, CompanyFields, ContactFields, type Fields } from './Fields';
import { blank, issues, sample, sections, type Draft, type Kind } from './model';
import './forms.css';

const stepNames = ['Company', 'Contact', 'Review'];
const stepFields = [sections.company, sections.contact, sections.review];
const categories = [
  {
    title: 'Company', keys: [...sections.company, 'reference'],
    render: (fields: Fields) => <>
      <CompanyFields {...fields} />
      <Field label="Client reference" helper="(optional)">
        <Input value={fields.data.reference} onChange={event => fields.update('reference', event.target.value)} />
      </Field>
    </>,
  },
  { title: 'Registered address', keys: sections.address, render: (fields: Fields) => <AddressFields {...fields} /> },
  { title: 'Primary contact', keys: sections.contact, render: (fields: Fields) => <ContactFields {...fields} /> },
  {
    title: 'Preferences', keys: ['updates', 'notes'],
    render: ({ data, update }: Fields) => <>
      <Switch label="Monthly email summary" caption="Send a monthly account summary to the primary contact."
        checked={data.updates} onCheckedChange={value => update('updates', value)} />
      <Field label="Internal notes" helper="(optional)">
        <Textarea rows={3} value={data.notes} onChange={event => update('notes', event.target.value)} />
      </Field>
    </>,
  },
] as const;
const profileFields = categories.flatMap(category => [...category.keys]);
const titles = { short: 'Contact added', long: 'Profile saved', steps: 'Verification submitted' };

export function FormExample({ kind }: { kind: Kind }) {
  const long = kind === 'long';
  const stepped = kind === 'steps';
  const root = useRef<HTMLDivElement>(null);
  const initial = long ? sample : blank;
  const [saved, setSaved] = useState(initial);
  const [data, setData] = useState(initial);
  const [touched, setTouched] = useState<(keyof Draft)[]>([]);
  const [category, setCategory] = useState(0);
  const [step, setStep] = useState(0);
  const [editing, setEditing] = useState(false);
  const [fail, setFail] = useState(false);
  const [phase, setPhase] = useState<'idle' | 'saving' | 'failed' | 'done'>('idle');
  const [discard, setDiscard] = useState(false);
  const footer = useRef<HTMLDivElement>(null);
  const timer = useRef<number | null>(null);
  const saving = phase === 'saving';
  const changed = (key: keyof Draft) => data[key] !== saved[key];
  const changedCategories = categories.filter(group => group.keys.some(changed)).length;
  const dirty = long ? changedCategories > 0 : (Object.keys(data) as (keyof Draft)[]).some(changed);
  const fields: readonly (keyof Draft)[] = stepped ? stepFields[step] : long ? profileFields : ['name', 'email'];

  useEffect(() => () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
  }, []);

  function focus(selector: string) {
    requestAnimationFrame(() => root.current?.querySelector<HTMLElement>(selector)?.focus());
  }

  function reveal(target: HTMLElement) {
    // The browser can consider an input visible while it is behind the sticky action bar.
    if (!footer.current || footer.current.contains(target)) return;
    requestAnimationFrame(() => {
      if (!footer.current || document.activeElement !== target) return;
      const field = target.closest('.ds-field') ?? target;
      const box = field.getBoundingClientRect();
      if (box.bottom > footer.current.getBoundingClientRect().top || box.top < 0) {
        field.scrollIntoView({ block: 'center', behavior: 'instant' });
      }
    });
  }

  function reset(values: Draft, nextCategory = category) {
    setCategory(nextCategory);
    setSaved(values);
    setData(values);
    setStep(0);
    setEditing(false);
    setPhase('idle');
    setTouched([]);
    setFail(false);
    focus('form input');
  }

  function changeStep(next: number, fromReview = false) {
    setEditing(fromReview);
    setStep(next);
    setTouched([]);
    setPhase('idle');
    focus(next === 2 ? '.ds-stepper-form__edit button' : 'form input');
  }

  const props: Fields = {
    data,
    errors: issues(data, touched.filter(key => fields.includes(key))),
    update(key, value) {
      setPhase('idle');
      setData(previous => ({ ...previous, confirmed: false, [key]: value }));
    },
    touch(key) {
      if (data[key] !== saved[key]) setTouched(previous => previous.includes(key) ? previous : [...previous, key]);
    },
  };

  function submit() {
    if (timer.current !== null || (long && !dirty)) return false;
    setTouched([...fields]);
    const errors = issues(data, fields);
    if (Object.keys(errors).length) {
      // Only the active category is mounted. Reveal the first invalid field before focusing it.
      if (long) setCategory(categories.findIndex(group => group.keys.some(key => errors[key])));
      focus('form input[aria-invalid="true"]');
      return false;
    }
    if (stepped && step < 2) {
      changeStep(editing ? 2 : step + 1);
      return false;
    }

    // Only the final action simulates a request. No data leaves this example.
    setPhase('saving');
    timer.current = window.setTimeout(() => {
      timer.current = null;
      if (fail) {
        setFail(false);
        setPhase('failed');
        focus('[role="alert"]');
      } else {
        setSaved(data);
        setPhase('done');
        focus('.forms-result');
      }
    }, 750);
    return false;
  }

  const failure = phase === 'failed' && (
    <Alert variant="destructive" title="We couldn’t save your changes" tabIndex={-1}
      description="Your entries are still here. Try again." />
  );
  const cancel = () => dirty ? setDiscard(true) : reset(saved);
  const action = saving ? 'Saving…' : long ? 'Save changes' : 'Add contact';

  return (
    <div className="sb-unstyled forms-example" ref={root}>
      <div className="forms-tools" aria-label="Example controls" role="group">
        <Switch label="Fail next save" size="sm" checked={fail} onCheckedChange={setFail} disabled={saving || phase === 'done'} />
        <div className="forms-actions">
          {!long && phase !== 'done' && step !== 2 && (
            <Button size="sm" variant="outline" disabled={saving} onClick={() => {
              const keys = stepped ? stepFields[step] : fields;
              const next = { ...data, confirmed: false };
              for (const key of keys) Object.assign(next, { [key]: sample[key] });
              setData(next);
              setPhase('idle');
              setTouched([]);
              focus('form input');
            }}>Fill example</Button>
          )}
          <Button size="sm" variant="ghost" leadingIcon={<RiRefreshLine />} disabled={saving} onClick={() => reset(initial, 0)}>Reset</Button>
        </div>
      </div>
      <div className={'forms-stage forms-' + kind}>
        <div inert={saving} aria-busy={saving}>
          {phase === 'done' ? (
            <div className="forms-result ds-stepper-form ds-stepper-form--done" tabIndex={-1}>
              <StepperFormResult title={titles[kind]} description={kind === 'short' ? data.name + ' · ' + data.email : data.company}
                action={<Button onClick={() => reset(long ? saved : blank)}>{long ? 'Edit profile' : 'Start again'}</Button>} />
            </div>
          ) : stepped ? (
            <>
              <div className="forms-current" aria-live="polite">Step {step + 1} of 3 · {stepNames[step]}</div>
              <StepperForm step={step} onStepChange={next => changeStep(next)} onContinue={submit}>
                <StepperFormStep label="Company" title="Identify the company" description="Use the details from the company register."
                  continueLabel={editing ? 'Return to review' : 'Continue'}>
                  <CompanyFields {...props} />
                </StepperFormStep>
                <StepperFormStep label="Contact" title="Who can answer questions?" description="Choose how to reach the primary contact."
                  continueLabel={editing ? 'Return to review' : 'Continue'}>
                  <ContactFields {...props} />
                </StepperFormStep>
                <StepperFormStep label="Review" title="Review company details" description="Check the details before submitting."
                  continueLabel={saving ? 'Submitting…' : 'Submit verification'}>
                  <StepperFormReview rows={[
                    { label: 'Company', value: data.company + ' · ' + data.country, onEdit: () => changeStep(0, true) },
                    { label: 'Contact', value: <>{data.name}<br />{data.email}<br />{data.channel === 'Phone' ? 'Phone · ' + data.phone : 'Email preferred'}</>, onEdit: () => changeStep(1, true) },
                  ]} />
                  <Checkbox label="I confirm these details are correct" checked={data.confirmed} required
                    onCheckedChange={value => props.update('confirmed', value)} error={props.errors.confirmed} />
                  {failure}
                </StepperFormStep>
              </StepperForm>
            </>
          ) : (
            <form noValidate onFocusCapture={event => reveal(event.target)} aria-label={long ? 'Client profile' : 'Add contact'} onSubmit={event => { event.preventDefault(); submit(); }}>
              {long ? (
                <Profile fields={props} active={category} onSelect={setCategory} />
              ) : (
                <Card>
                  <CardHeader title="Add contact" description="Add a primary contact for Aster Labs." />
                  <CardContent className="forms-fields">
                    <ContactFields {...props} short />
                    {failure}
                  </CardContent>
                  <CardFooter>
                    <Button variant="outline" onClick={cancel}>Cancel</Button>
                    <Button type="submit" disabled={saving}>{action}</Button>
                  </CardFooter>
                </Card>
              )}
              {long && <div ref={footer} className="forms-footer">
                {failure}
                <div className="forms-actions">
                  <span role="status">{changedCategories > 1 ? `Unsaved changes in ${changedCategories} categories` :
                    dirty ? 'Unsaved changes' : 'Up to date'}</span>
                  <Button variant="outline" disabled={!dirty || saving} onClick={cancel}>Cancel</Button>
                  <Button type="submit" disabled={!dirty || saving}>{action}</Button>
                </div>
              </div>}
            </form>
          )}
        </div>
        <div role="status" className="forms-status">{saving && <><Spinner decorative /> {stepped ? 'Submitting…' : 'Saving…'}</>}</div>
      </div>
      <AlertDialog open={discard} onOpenChange={setDiscard} title="Discard changes?"
        description={long ? 'All categories will return to their last saved values.' : 'The name and email you entered will be cleared.'}>
        <AlertDialogCancel>Keep editing</AlertDialogCancel>
        <AlertDialogAction variant="destructive" onClick={() => reset(saved)}>Discard changes</AlertDialogAction>
      </AlertDialog>
    </div>
  );
}

function Profile({ fields, active, onSelect }: { fields: Fields; active: number; onSelect: (index: number) => void }) {
  const id = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  return (
    <div className="forms-profile">
      <nav aria-label="Profile categories">
        <h2>Client profile</h2>
        {categories.map(({ title, keys }, index) => {
          const invalid = keys.some(key => fields.errors[key]);
          return (
            <Button key={title} variant={index === active ? 'secondary' : 'ghost'}
              aria-current={index === active ? 'location' : undefined} aria-controls={id}
              aria-description={invalid ? 'Contains errors' : undefined}
              badge={invalid ? <span aria-hidden>!</span> : undefined}
              trailingIcon={<RiArrowRightSLine />} onClick={() => {
                onSelect(index);
                requestAnimationFrame(() => heading.current?.focus());
              }}>{title}</Button>
          );
        })}
      </nav>
      <Card>
        <CardContent>
          <section id={id} className="forms-fields" aria-labelledby={id + '-title'}>
            <h3 key={active} ref={heading} id={id + '-title'} tabIndex={-1}>{categories[active].title}</h3>
            {categories[active].render(fields)}
          </section>
        </CardContent>
      </Card>
    </div>
  );
}
