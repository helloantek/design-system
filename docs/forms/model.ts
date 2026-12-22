export type Kind = 'short' | 'long' | 'steps';

export const blank = {
  company: '', country: '', reference: '', street: '', city: '', postal: '',
  name: '', email: '', channel: '', phone: '', updates: false, notes: '', confirmed: false,
};
export type Draft = typeof blank;

export const sample: Draft = {
  ...blank, company: 'Aster Labs', country: 'Poland', reference: 'AL-2408',
  street: '12 Parkowa', city: 'Warsaw', postal: '00-001',
  name: 'Maya Patel', email: 'maya@example.com', channel: 'Email', updates: true,
};

export const countries = ['Canada', 'Denmark', 'France', 'Germany', 'Ireland', 'Japan', 'Netherlands', 'Poland',
  'Spain', 'Sweden', 'United Kingdom', 'United States'].map(label => ({ label, value: label }));

type Check = (draft: Draft) => string | undefined;
const checks: Partial<Record<keyof Draft, Check>> = {
  company: d => !d.company.trim() ? 'Enter the registered company name.' : undefined,
  country: d => !d.country ? 'Choose a country from the list.' : undefined,
  street: d => !d.street.trim() ? 'Enter the street address.' : undefined,
  city: d => !d.city.trim() ? 'Enter a city or town.' : undefined,
  name: d => !d.name.trim() ? 'Enter the contact’s name.' : undefined,
  email: d => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim()) ? 'Enter an email address such as alex@example.com.' : undefined,
  channel: d => !d.channel ? 'Choose a contact method.' : undefined,
  phone: d => {
    if (d.channel !== 'Phone') return;
    if (!/^\+[\d ().-]+$/.test(d.phone.trim())) return 'Start with + and the country code.';
    const digits = d.phone.replace(/\D/g, '').length;
    if (digits < 7 || digits > 15) return 'Enter a phone number with 7 to 15 digits.';
  },
  confirmed: d => !d.confirmed ? 'Confirm the details before submitting.' : undefined,
};

export const sections = {
  company: ['company', 'country'],
  address: ['street', 'city'],
  contact: ['name', 'email', 'channel', 'phone'],
  review: ['confirmed'],
} as const;

export function issues(draft: Draft, fields: readonly (keyof Draft)[]) {
  const errors: Partial<Record<keyof Draft, string>> = {};
  for (const key of fields) {
    const message = checks[key]?.(draft);
    if (message) errors[key] = message;
  }
  return errors;
}
