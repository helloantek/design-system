import { noticePosition, noticesBehind } from '@helloantek/ds-core';
import { RiCloseLine } from '@remixicon/react';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Avatar } from '../Avatar';
import { Badge } from '../Badge';
import { Button } from '../Button';

// Styles live in @helloantek/ds-css (classes ds-notification-stack*); this component renders the markup. The notices
// are yours: `onDismiss` takes one away, `onAction` runs one of its buttons.

/** A button of a notice: the first is Outline, the rest Ghost. */
export interface NoticeAction {
  id: string;
  label: ReactNode;
}

/** One notice of the stack. */
export interface Notice {
  id: string;
  /** What kind of notice it is, in a Badge: "New" (blue) for news, "Notice" or "Invite" (neutral). */
  kind: ReactNode;
  /** Blue for news. */
  tone?: 'neutral' | 'blue';
  /** The person it comes from: their initials in an xs Avatar before the badge. */
  from?: { initials: string };
  title: ReactNode;
  text?: ReactNode;
  actions?: NoticeAction[];
}

export interface NotificationStackLabels {
  stack: string;
  /** The counter of the front notice: "1 of 3". */
  position: (index: number, total: number) => string;
  dismiss: string;
}

const LABELS: NotificationStackLabels = {
  stack: 'Notifications',
  position: (index, total) => `${index} of ${total}`,
  dismiss: 'Dismiss',
};

export interface NotificationStackProps {
  /** The notices still waiting, the newest (shown in front) first. */
  notices: Notice[];
  /** How many notices the batch had, dismissed ones included (default: as many as wait); drives "2 of 3". */
  total?: number;
  /** Shows every notice one under another (or never, `false`). By default the stack fans out while pointed at or focused. */
  fanned?: boolean;
  /** The pointer or focus came to the stack or left it. */
  onFannedChange?: (fanned: boolean) => void;
  /** A notice's × was pressed. */
  onDismiss?: (id: string) => void;
  /** One of a notice's buttons was pressed. */
  onAction?: (notice: string, action: string) => void;
  labels?: Partial<NotificationStackLabels>;
  className?: string;
}

/**
 * Notices that pile up in a corner: the newest in front with a counter ("1 of 3") and the others peeking out below.
 * Pointed at (or focused), the stack fans out to show them all; each can be dismissed or acted on.
 */
export function NotificationStack({ notices, total = notices.length, fanned: fannedProp, onFannedChange, onDismiss, onAction, labels, className }: NotificationStackProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  // Pointed at or focused, the stack fans out (unless `fanned` says otherwise).
  const [pointed, setPointed] = useState(false);
  const [focused, setFocused] = useState(false);
  const own = pointed || focused;
  const fanned = (fannedProp ?? own) && notices.length > 1;
  const ref = useRef<HTMLElement>(null);
  // After a dismiss, focus goes to the next notice's × (or the one before), not back to the page.
  const refocus = useRef<number | null>(null);
  const wasOwn = useRef(own);
  useEffect(() => {
    if (own !== wasOwn.current) onFannedChange?.(own);
    wasOwn.current = own;
  });
  // A notice removed under the pointer takes the stack's pointerleave with it: the next pointerover outside ends it.
  useEffect(() => {
    if (!pointed) return;
    const over = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) setPointed(false);
    };
    document.addEventListener('pointerover', over);
    return () => document.removeEventListener('pointerover', over);
  }, [pointed]);
  useEffect(() => {
    const index = refocus.current;
    if (index === null) return;
    refocus.current = null;
    const buttons = ref.current?.querySelectorAll<HTMLElement>('.ds-notification-stack__dismiss') ?? [];
    const next = buttons[Math.min(index, buttons.length - 1)];
    if (next) next.focus();
    else setFocused(false);
  }, [notices]);
  const position = fanned ? null : noticePosition(total, notices.length);
  const behind = fanned ? 0 : noticesBehind(notices.length);
  const shown = fanned ? notices : notices.slice(0, 1);

  return (
    <section
      aria-label={t.stack}
      className={['ds-notification-stack', fanned && 'ds-notification-stack--fanned', behind > 0 && `ds-notification-stack--behind-${behind}`, className].filter(Boolean).join(' ')}
      ref={ref}
      onPointerEnter={() => setPointed(true)}
      onPointerLeave={() => setPointed(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
      }}
    >
      {shown.map((notice, index) => {
        const titleId = `${id}-${notice.id}`;
        return (
          <article key={notice.id} className="ds-notification-stack__notice" aria-labelledby={titleId}>
            <div className="ds-notification-stack__top">
              {notice.from && <Avatar size="xs" initials={notice.from.initials} aria-hidden />}
              <Badge variant="tint" color={notice.tone ?? 'neutral'}>
                {notice.kind}
              </Badge>
              {position && <span className="ds-notification-stack__position">{t.position(position.index, position.total)}</span>}
              <Button variant="ghost" size="xs" icon={<RiCloseLine />} aria-label={t.dismiss} className="ds-notification-stack__dismiss" onClick={() => {
                  refocus.current = index;
                  onDismiss?.(notice.id);
                }}
              />
            </div>
            <p id={titleId} className="ds-notification-stack__title">
              {notice.title}
            </p>
            {notice.text && <p className="ds-notification-stack__text">{notice.text}</p>}
            {notice.actions && notice.actions.length > 0 && (
              <div className="ds-notification-stack__actions">
                {notice.actions.map((action, index) => (
                  <Button key={action.id} variant={index === 0 ? 'outline' : 'ghost'} size="xs" onClick={() => onAction?.(notice.id, action.id)}>
                    {action.label}
                  </Button>
                ))}
              </div>
            )}
          </article>
        );
      })}
      {Array.from({ length: behind }, (_, i) => (
        <div key={i} className="ds-notification-stack__behind" aria-hidden />
      ))}
    </section>
  );
}
