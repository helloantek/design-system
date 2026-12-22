import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { Button, Input, Popover, Sheet } from '@helloantek/ds-react';
import { RiCloseLine, RiExpandWidthLine } from '@remixicon/react';
import { lastContact, type Client } from './clients';

const initialWidth = 360;
const minWidth = 280;

export function useInspector() {
  const host = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const [space, setSpace] = useState(0);
  const [width, setWidth] = useState(initialWidth);
  const [id, setId] = useState<number>();
  const [overlay, setOverlay] = useState(false);
  // Storybook has already allocated space to navigation. Measure the remaining workspace.
  const limit = Math.min(640, Math.floor(space) - 420);
  const docked = width <= limit;
  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => setSpace(entry.contentRect.width));
    observer.observe(host.current!);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => {
    if (docked) setOverlay(false);
  }, [docked]);

  function show(client: Client, button: HTMLElement) {
    trigger.current = button;
    setId(client.id);
    setOverlay(!docked);
  }

  return { host, id, overlay, docked, show, width, limit, setWidth, trigger,
    hide: () => { setId(undefined); setOverlay(false); } };
}

type Panel = ReturnType<typeof useInspector>;

function Divider({ panel }: { panel: Panel }) {
  const drag = useRef<{ x: number; width: number } | null>(null);
  const change = (width: number) => panel.setWidth(Math.max(minWidth, Math.min(panel.limit, Math.round(width))));
  const cancel = () => {
    if (drag.current) panel.setWidth(drag.current.width);
    drag.current = null;
  };
  return (
    <div role="separator" aria-label="Inspector width" aria-orientation="vertical" tabIndex={0}
      aria-valuenow={panel.width} aria-valuetext={panel.width + ' pixels'} aria-valuemin={minWidth} aria-valuemax={panel.limit}
      className="cl-divider" title="Drag to resize. Double-click to reset."
      onDoubleClick={() => change(initialWidth)}
      onPointerDown={event => {
        if (event.button !== 0 || !event.isPrimary) return;
        event.currentTarget.focus();
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = { x: event.clientX, width: panel.width };
      }}
      onPointerMove={event => {
        if (drag.current && event.currentTarget.hasPointerCapture(event.pointerId)) {
          change(drag.current.width + drag.current.x - event.clientX);
        }
      }}
      onPointerCancel={cancel}
      onLostPointerCapture={() => { drag.current = null; }}
      onKeyDown={event => {
        const step = event.shiftKey ? 1 : 8;
        switch (event.key) {
          case 'ArrowLeft': change(panel.width + step); break;
          case 'ArrowRight': change(panel.width - step); break;
          case 'Home': change(minWidth); break;
          case 'End': change(panel.limit); break;
          case 'Enter': change(initialWidth); break;
          case 'Escape': cancel(); break;
          default: return;
        }
        event.preventDefault();
      }} />
  );
}

function WidthControl({ panel }: { panel: Panel }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <Popover title="Resize inspector" align="end" open={open} onOpenChange={setOpen}
      trigger={<Button ref={trigger} variant="ghost" icon={<RiExpandWidthLine />} aria-label="Set inspector width" />}>
      {open && <form className="cl-fields" onSubmit={event => {
        event.preventDefault();
        const value = Number(new FormData(event.currentTarget).get('width'));
        panel.setWidth(Math.max(minWidth, Math.min(value, panel.limit)));
        setOpen(false);
        trigger.current?.focus();
      }}>
        <Input label="Width in pixels" name="width" type="number" defaultValue={panel.width}
          min={minWidth} max={panel.limit} required caption={minWidth + '–' + panel.limit + ' px'} />
        <Button type="submit">Apply width</Button>
      </form>}
    </Popover>
  );
}

interface Props {
  panel: Panel;
  client?: Client;
  edit?: (client: Client) => void;
  heading: RefObject<HTMLHeadingElement | null>;
}

export function Inspector({ panel, client, edit, heading }: Props) {
  const details = client && (
    <div className="cl-details">
      <dl>
        <div><dt>Owner</dt><dd>{client.owner}</dd></div>
        <div><dt>Status</dt><dd>{client.status}</dd></div>
        <div><dt>Region</dt><dd>{client.region}</dd></div>
        <div><dt>Last contact</dt><dd>{lastContact(client)}</dd></div>
      </dl>
      {edit && <Button variant="outline" onClick={() => edit(client)}>Edit owner</Button>}
    </div>
  );
  return (
    <>
      {client && panel.docked && (
        <aside aria-label="Client inspector" className="cl-panel" style={{ width: panel.width }}>
          <Divider panel={panel} />
          <div className="cl-panel-head">
            <h3>{client.name}</h3>
            <WidthControl panel={panel} />
            <Button icon={<RiCloseLine />} variant="ghost" aria-label="Close inspector" onClick={() => {
              panel.hide();
              (panel.trigger.current?.isConnected ? panel.trigger.current : heading.current)?.focus();
            }} />
          </div>
          {details}
        </aside>
      )}
      <Sheet open={!!client && panel.overlay && !panel.docked} title={client?.name ?? 'Client details'}
        onOpenChange={open => { if (!open) panel.hide(); }}>
        {details}
      </Sheet>
    </>
  );
}
