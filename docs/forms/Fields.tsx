import { Combobox, Field, Input, Radio, RadioGroup } from '@helloantek/ds-react';
import { countries, type Draft } from './model';

export interface Fields {
  data: Draft;
  update: <K extends keyof Draft>(key: K, value: Draft[K]) => void;
  touch: (key: keyof Draft) => void;
  errors: Partial<Record<keyof Draft, string>>;
}

export function CompanyFields({ data, update, touch, errors }: Fields) {
  return (
    <>
      <Field label="Registered name" required error={errors.company}>
        <Input autoComplete="organization" value={data.company} onChange={e => update('company', e.target.value)}
          onBlur={() => touch('company')} />
      </Field>
      <Field label="Country of registration" required error={errors.country}>
        <Combobox options={countries} placeholder="Choose a country" value={data.country || null}
          onValueChange={value => update('country', value ?? '')} onBlur={() => touch('country')} />
      </Field>
    </>
  );
}

export function AddressFields({ data, update, touch, errors }: Fields) {
  return (
    <>
      <Field label="Street address" required error={errors.street}>
        <Input autoComplete="street-address" value={data.street} onChange={e => update('street', e.target.value)}
          onBlur={() => touch('street')} />
      </Field>
      <div className="forms-pair">
        <Field label="City or town" required error={errors.city}>
          <Input autoComplete="address-level2" value={data.city} onChange={e => update('city', e.target.value)}
            onBlur={() => touch('city')} />
        </Field>
        <Field label="Postal code" helper="(optional)">
          <Input autoComplete="postal-code" value={data.postal} onChange={e => update('postal', e.target.value)} />
        </Field>
      </div>
    </>
  );
}

export function ContactFields({ data, update, touch, errors, short }: Fields & { short?: boolean }) {
  return (
    <>
      <Field label="Full name" required error={errors.name}>
        <Input autoComplete="name" value={data.name} onChange={e => update('name', e.target.value)}
          onBlur={() => touch('name')} />
      </Field>
      <Field label="Work email" required error={errors.email}>
        <Input autoComplete="email" type="email" placeholder="alex@example.com" value={data.email}
          onChange={e => update('email', e.target.value)} onBlur={() => touch('email')} />
      </Field>
      {!short && (
        <RadioGroup label="Preferred contact method" required value={data.channel} onValueChange={value => update('channel', value)}
          error={errors.channel}>
          <Radio label="Email" value="Email" />
          <Radio label="Phone" value="Phone" />
        </RadioGroup>
      )}
      {!short && data.channel === 'Phone' && (
        <Field label="Phone number" required description="Include the country code, for example +48 123 456 789."
          error={errors.phone}>
          <Input autoComplete="tel" type="tel" value={data.phone} onChange={e => update('phone', e.target.value)}
            onBlur={() => touch('phone')} />
        </Field>
      )}
    </>
  );
}
