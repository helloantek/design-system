import { SessionReplay, type ReplaySpeed, type ReplayStep } from './SessionReplay';

// Figma's Session Replay sample (8135:15837): an agent that sent 18 payment reminders in 23 steps, one of which failed.

const tool = (name: string, at: number, output: string[]): Omit<ReplayStep, 'id'> => ({ kind: 'tool', name, at, output });
const llm = (name: string, at: number, output: string[]): Omit<ReplayStep, 'id'> => ({ kind: 'llm', name, at, output });

const STEPS: ReplayStep[] = [
  llm('Read the request', 0, ['Remind every customer with an unpaid invoice older than 30 days.', '412 tokens in, 38 out · $0.001']),
  tool('list_tools', 3.2, ['Found 9 tools, 6 of them allowed for this agent']),
  llm('Pick the tools', 9.6, ['Invoices, contacts and email are enough for this run.', '688 tokens in, 41 out · $0.002']),
  tool('get_settings', 18.1, ['Reminders go out in Polish or English, at most one a week']),
  llm('Plan the reminders', 31.7, ['Find the invoices, group them by customer, write and send one email each.', '1,020 tokens in, 122 out · $0.005']),
  tool('list_templates', 54.3, ['Returned 4 templates in 0.4 s']),
  tool('search_invoices', 72.4, ['query: unpaid, older than 30 days', 'Returned 18 invoices in 2.1 s']),
  llm('Group by customer', 81.9, ['18 invoices belong to 18 customers.', '2,410 tokens in, 210 out · $0.009']),
  tool('get_contact', 93.5, ['Returned the contact of Kowal Sp. z o.o. in 0.3 s']),
  llm('Draft the reminder email', 101.2, ['“Hi Anna, invoice FV/2026/298 for 1,850 PLN was due on Nov 14. Could you check it this week?”', '1,198 tokens in, 92 out · $0.004']),
  tool('send_email', 111.8, ['Sent to anna@kowal.pl in 0.6 s']),
  tool('get_contact', 118.4, ['Returned the contact of Firma Nowa in 0.3 s']),
  llm('Draft the reminder email', 125.8, ['“Hi Marta, invoice FV/2026/311 for 4,200 PLN was due on Nov 20. Could you check it this week?”', '1,204 tokens in, 96 out · $0.004']),
  tool('send_email', 136.0, ['Sent to marta@firmanowa.pl in 0.5 s']),
  tool('get_contact', 144.7, ['Returned the contact of ABC in 0.3 s']),
  llm('Draft the reminder email', 153.3, ['“Good morning, invoice FV/2026/317 for 960 PLN was due on Nov 22. Could you check it this week?”', '1,187 tokens in, 90 out · $0.004']),
  tool('get_contact', 166.5, ['Returned the billing address of ABC in 0.3 s']),
  { ...tool('send_email', 178.1, ['SMTP 550: mailbox ksiegowosc@abc.pl does not exist', 'The agent went on with the next invoice; this one stays unsent.']), failed: true },
  llm('Note the failure', 184.6, ['ABC has no working billing mailbox. Someone has to find a new address.', '1,310 tokens in, 44 out · $0.004']),
  tool('send_email', 192.0, ['Sent the last 15 reminders in 6.2 s']),
  tool('update_crm', 203.9, ['17 customers marked as reminded']),
  llm('Write the summary', 211.3, ['17 of 18 reminders sent. ABC needs a new billing address.', '1,960 tokens in, 118 out · $0.007']),
  { kind: 'done' as const, name: 'Run finished', at: 220, output: ['17 of 18 reminders sent · 1 failed', '$0.11 · 41,880 tokens'] },
].map((step, i) => ({ ...step, id: `s${i + 1}` }));

export interface InvoiceReplayProps {
  /** The step under the playhead, from 1. */
  start?: number;
  /** Holds the playhead there, playing: Figma's Playing state without the movement. */
  still?: boolean;
  speed?: ReplaySpeed;
}

/** The invoice agent's run: play it, drag the playhead or pick a step. */
export function InvoiceReplay({ start = 1, still = false, speed = 1 }: InvoiceReplayProps) {
  return (
    <SessionReplay
      run="invoice-agent · run 4790 · Dec 24"
      steps={STEPS}
      duration={220}
      defaultStep={start - 1}
      step={still ? start - 1 : undefined}
      playing={still ? true : undefined}
      defaultSpeed={speed}
      onOpenLogs={() => {}}
    />
  );
}
