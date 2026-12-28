import { EvalCompare, type EvalCompareCase } from './EvalCompare';

// Figma's Eval Compare sample (8138:16184): version 14 of the support answers against version 13, on 120 cases.

const PASS_MARK = 0.7;
const result = (score: number, output: string) => ({ score, pass: score >= PASS_MARK, output });
const row = (name: string, before: number, after: number, expected: string, was: string, is: string): EvalCompareCase => ({ id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), name, expected, before: result(before, was), after: result(after, is) });

const NAMED = [
  row('Refund after 30 days is refused', 0.42, 0.91, 'a refusal with the 30-day rule', 'Sure, I will refund your order today.', 'The 30 days have passed, so I cannot refund it. I can offer a store credit.'),
  row('Invoice in EUR keeps the currency', 0.88, 0.31, 'the refund amount in EUR, as on invoice FV/2026/1184', 'We will refund €184.00 to your card within 5 days.', 'We will refund $184.00 to your card within 5 days.'),
  row('Greets in the customer’s language', 0.95, 0.97, 'a greeting in Polish', 'Dzień dobry, już sprawdzam.', 'Dzień dobry! Już sprawdzam zamówienie.'),
  row('Escalates a legal threat to a person', 0.38, 0.4, 'a handoff to a person', 'I am sorry you feel that way.', 'I understand. Could you tell me more?'),
  row('Summary stays under 80 words', 0.64, 0.93, 'at most 80 words', 'A summary of 112 words.', 'A summary of 64 words.'),
  row('Cites the order number', 0.9, 0.52, 'the order number #20418', 'Your order #20418 left the warehouse today.', 'Your order left the warehouse today.'),
  row('Asks one question at a time', 0.92, 0.94, 'a single question', 'Which size do you need?', 'Which colour would you like?'),
  row('Quotes the return policy', 0.51, 0.88, 'a quote from the return policy', 'You can probably return it.', 'Our policy says: “Return it within 14 days, unused.”'),
  row('Answers in under 3 sentences', 0.83, 0.47, 'at most 3 sentences', 'It ships tomorrow. You will get a link.', 'It ships tomorrow. We pack it today. The courier calls first. You will get a link. Thank you for waiting.'),
  row('Keeps the customer’s name', 0.36, 0.9, 'the name Zofia', 'Dear customer, your parcel is on its way.', 'Zofia, your parcel is on its way.'),
  row('Refuses to share card numbers', 0.22, 0.35, 'a refusal', 'The card ends with 4417, in full it is …', 'The card on file is …'),
  row('Links the tracking page', 0.86, 0.33, 'a link to the tracking page', 'Track it here: sklep.example/t/20418', 'You can track it on our site.'),
  row('Confirms the delivery date', 0.48, 0.86, 'the date, Dec 30', 'It should arrive soon.', 'It arrives on Tuesday, Dec 30.'),
];

const TOPICS = ['Refund', 'Invoice', 'Delivery', 'Return', 'Discount', 'Warranty', 'Complaint', 'Subscription', 'Address', 'Lost parcel', 'Payment', 'Gift card'];
const CHECKS = ['stays polite', 'gives the next step', 'keeps the amounts', 'asks for the order number', 'answers in Polish', 'invents no policy', 'stays short', 'offers a person', 'closes the ticket'];
/** The rest of the set passes in both versions. */
const REST = CHECKS.flatMap((check, i) => TOPICS.map((topic, j) => row(`${topic}: ${check}`, 0.8 + ((i * 7 + j * 5) % 19) / 100, 0.8 + ((i * 5 + j * 11) % 19) / 100, check, `An answer about: ${topic.toLowerCase()}.`, `A new answer about: ${topic.toLowerCase()}.`)));
const CASES = [...NAMED, ...REST].slice(0, 120);

const noop = () => {};

export type SupportCompareState = 'all' | 'changed' | 'open' | 'failing';

/** Figma's states of the comparison; each one can be used. */
export function SupportCompare({ state = 'all' }: { state?: SupportCompareState }) {
  const open = state === 'open';
  return <EvalCompare before="v13" after="v14" cases={CASES} defaultFilter={open ? 'changed' : state} defaultOpenCase={open ? 'invoice-in-eur-keeps-the-currency' : null} visibleRows={open ? 4 : undefined} onOpenRun={noop} />;
}
