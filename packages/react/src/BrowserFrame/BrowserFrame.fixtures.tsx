import { useEffect, useRef, useState } from 'react';
import { Button } from '../Button';
import { Input } from '../Input';
import { BrowserFrame, type BrowserFrameStatus } from './BrowserFrame';

// Shared by the stories, the Figma visual renderer and (copied) the Angular stories.
export const REVIEW_URL = 'trade.northwind.com/order/2291/review';
export const PAYMENT_URL = 'trade.northwind.com/checkout/payment';

export const ORDER = [
  { id: 'shelf', label: 'Shelf unit, oak × 4', amount: '£356.00' },
  { id: 'lamp', label: 'Desk lamp, black × 6', amount: '£174.00' },
  { id: 'delivery', label: 'Delivery', amount: '£25.00' },
];

/** The order the agent reviews: its items, the total, Edit cart and Place order. */
export function ReviewPage() {
  return (
    <>
      <h4 className="ds-browser-frame__title">Review order</h4>
      <p className="ds-browser-frame__text">Order 2291 · ships to Acme Books, Leeds</p>
      <ul className="ds-browser-frame__items">
        {ORDER.map((item) => (
          <li key={item.id} className="ds-browser-frame__item" data-step={item.id}>
            <span>{item.label}</span>
            <span>{item.amount}</span>
          </li>
        ))}
      </ul>
      <div className="ds-browser-frame__item ds-browser-frame__item--total" data-step="total">
        <span>Total</span>
        <span>£555.00</span>
      </div>
      <div className="ds-browser-frame__actions">
        <Button variant="ghost" size="sm" data-step="edit">
          Edit cart
        </Button>
        <Button size="sm" data-step="place">
          Place order
        </Button>
      </div>
    </>
  );
}

/** The payment page the agent leaves to you: the card number and the name, then Pay. */
export function PaymentPage({ card, onCard, onPay }: { card?: string; onCard?: (value: string) => void; onPay?: () => void }) {
  return (
    <>
      <h4 className="ds-browser-frame__title">Payment</h4>
      <label className="ds-browser-frame__field">
        <span className="ds-browser-frame__label">Card number</span>
        {card === undefined ? <Input defaultValue="4242 4242 4242 4242" /> : <Input value={card} placeholder="1234 1234 1234 1234" onChange={(e) => onCard?.(e.target.value)} />}
      </label>
      <label className="ds-browser-frame__field">
        <span className="ds-browser-frame__label">Name on card</span>
        <Input defaultValue="Riley Park" />
      </label>
      <div className="ds-browser-frame__actions">
        <Button size="sm" onClick={onPay}>
          Pay £555.00
        </Button>
      </div>
    </>
  );
}

const noop = () => {};

/** The four Figma frames, as still moments. */
export function Order({ moment }: { moment: 'live' | 'loading' | 'paused' | 'failed' }) {
  if (moment === 'live') return <BrowserFrame url={REVIEW_URL} status="live" statusText="Agent is placing the order" pointerTarget="[data-step=place]" onTakeOver={noop}><ReviewPage /></BrowserFrame>;
  if (moment === 'loading') return <BrowserFrame url={PAYMENT_URL} status="loading" progress={0.4} statusText="Loading the payment page" onTakeOver={noop} />;
  if (moment === 'paused')
    return (
      <BrowserFrame url={PAYMENT_URL} status="paused" tab={{ title: 'Payment · Northwind Trade' }} control="The agent stopped at payment. Enter the card, then hand it back." onHandBack={noop}>
        <PaymentPage />
      </BrowserFrame>
    );
  return <BrowserFrame url={REVIEW_URL} status="failed" statusText="Agent stopped at step 4 of 6" error="trade.northwind.com took too long to answer (30 s)." onTakeOver={noop} onRetry={noop} />;
}

interface Step {
  status: BrowserFrameStatus;
  url: string;
  text: string;
  target?: string;
  ms: number;
}

// What the agent does: it loads the order, checks each line and the total, places the order, loads the payment page and
// stops there for you. The Playground plays it; Take over stops it anywhere, Hand back goes on.
const STEPS: Step[] = [
  { status: 'loading', url: REVIEW_URL, text: 'Opening the order', ms: 1200 },
  { status: 'live', url: REVIEW_URL, text: 'Agent is checking the items', target: '[data-step=shelf]', ms: 1100 },
  { status: 'live', url: REVIEW_URL, text: 'Agent is checking the items', target: '[data-step=lamp]', ms: 1100 },
  { status: 'live', url: REVIEW_URL, text: 'Agent is checking delivery', target: '[data-step=delivery]', ms: 1100 },
  { status: 'live', url: REVIEW_URL, text: 'Agent is checking the total', target: '[data-step=total]', ms: 1100 },
  { status: 'live', url: REVIEW_URL, text: 'Agent is placing the order', target: '[data-step=place]', ms: 1600 },
  { status: 'loading', url: PAYMENT_URL, text: 'Loading the payment page', ms: 1400 },
  { status: 'paused', url: PAYMENT_URL, text: 'The agent stopped at payment. Enter the card, then hand it back.', ms: 0 },
];

/** The Playground: the agent works through the order; Take over and Hand back pass the page between you. */
export function LiveBrowserFrame() {
  const [step, setStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const [taken, setTaken] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [card, setCard] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const s = STEPS[step];

  useEffect(() => {
    if (taken !== null || done || s.ms === 0) return;
    if (s.status === 'loading') {
      setProgress(0.1);
      const grow = setTimeout(() => setProgress(0.7), 50);
      timer.current = setTimeout(() => setStep((n) => n + 1), s.ms);
      return () => (clearTimeout(grow), clearTimeout(timer.current));
    }
    timer.current = setTimeout(() => setStep((n) => n + 1), s.ms);
    return () => clearTimeout(timer.current);
  }, [step, taken, done, s]);

  const paused = taken !== null || s.status === 'paused';
  const onPayment = s.url === PAYMENT_URL && s.status !== 'loading';
  const restart = () => (setStep(0), setTaken(null), setDone(false), setCard(''));

  if (done)
    return (
      <BrowserFrame url={PAYMENT_URL} status="live" statusText="Order placed · the agent is saving the receipt" onTakeOver={restart} labels={{ takeOver: 'Start again' }}>
        <h4 className="ds-browser-frame__title">Thank you</h4>
        <p className="ds-browser-frame__text">Order 2291 is placed. A receipt is on its way to Acme Books.</p>
      </BrowserFrame>
    );

  return (
    <BrowserFrame
      url={s.url}
      status={paused ? 'paused' : s.status}
      statusText={s.text}
      progress={progress}
      pointerTarget={s.target}
      tab={{ title: onPayment ? 'Payment · Northwind Trade' : 'Review order · Northwind Trade' }}
      control={taken ?? STEPS[STEPS.length - 1].text}
      onTakeOver={() => setTaken('The agent paused. Hand it back when you’re done.')}
      onHandBack={() => (taken !== null && s.status !== 'paused' ? setTaken(null) : setDone(true))}
      onReload={restart}
    >
      {onPayment ? <PaymentPage card={card} onCard={setCard} /> : <ReviewPage />}
    </BrowserFrame>
  );
}
