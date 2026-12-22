import { useId, useLayoutEffect, useRef, useState } from 'react';
import { captures, grid, maxPanel, minPanel, presets, reference, resolve, screens } from './geometry';
import type { Request, Screen } from './geometry';
import './layout.css';

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const node = ref.current!;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return [ref, width] as const;
}

function Guides({ width, panel = false }: { width: number; panel?: boolean }) {
  const { count, pad } = grid(width, panel);
  return <div aria-hidden className={panel ? 'layout-guides inspector' : 'layout-guides'}
    style={{ insetInline: pad, gridTemplateColumns: `repeat(${count}, 1fr)` }}>
    {Array.from({ length: count }, (_, i) => <i key={i} />)}
  </div>;
}

function Inspector({ width, guides }: { width: number; guides: boolean }) {
  const { count, track } = grid(width, true);
  return <>
    <strong>Inspector · {width} px</strong>
    <div>{count} columns · {+track.toFixed(2)} px each</div>
    <div className="layout-fields" style={{ gridTemplateColumns: count === 6 ? '1fr 1fr' : '1fr' }}>
      <div style={{ gridColumn: '1 / -1' }}>Account<b>Atlas Studio</b></div>
      <div>Owner<b>Alex Morgan</b></div>
      <div>Status<b>Active</b></div>
    </div>
    {guides && <Guides width={width} panel />}
  </>;
}

function Divider({ width, limit, scale, onChange, controls }: {
  width: number; limit: number; scale: number; onChange: (value: number) => void; controls: string;
}) {
  const drag = useRef<{ x: number; initial: number; id: number } | null>(null);
  const resize = (next: number) => onChange(Math.max(minPanel, Math.min(limit, Math.round(next))));
  function cancel() {
    if (drag.current) resize(drag.current.initial);
    drag.current = null;
  }
  return <div role="separator" aria-label="Inspector width" aria-orientation="vertical" aria-controls={controls}
    aria-valuemin={minPanel} aria-valuemax={limit} aria-valuenow={width} aria-valuetext={`${width} px`}
    tabIndex={0} className="layout-divider" style={{ right: scale * width }}
    onDoubleClick={() => resize(360)}
    onPointerDown={(e) => {
      if (!e.isPrimary || e.button !== 0 || drag.current) return;
      e.currentTarget.focus({ preventScroll: true });
      e.currentTarget.setPointerCapture(e.pointerId);
      drag.current = { x: e.clientX, initial: width, id: e.pointerId };
    }}
    onPointerMove={(e) => {
      const start = drag.current;
      if (start?.id === e.pointerId) resize(start.initial + (start.x - e.clientX) / scale);
    }}
    onPointerUp={() => { drag.current = null; }}
    onLostPointerCapture={cancel}
    onKeyDown={(e) => {
      if (e.key === 'Escape' && drag.current) { cancel(); return; }
      const step = e.shiftKey ? 1 : 8;
      const keys: Record<string, number> = { ArrowLeft: width + step, ArrowRight: width - step, Home: minPanel, End: limit, Enter: 360 };
      if (Object.hasOwn(keys, e.key)) { e.preventDefault(); resize(keys[e.key]); }
    }}
  ><span aria-hidden>↔</span></div>;
}

function Overlay({ guides }: { guides: boolean }) {
  const [dialog, width] = useWidth<HTMLDialogElement>();
  return <>
    <button onClick={() => dialog.current?.showModal()}>Open inspector</button>
    <dialog ref={dialog} aria-label="Inspector" onClick={(event) => {
      if (event.target === event.currentTarget) dialog.current?.close();
    }}>
      <section className="layout-inspector">
        <button onClick={() => dialog.current?.close()}>Close</button>
        {width > 0 && <Inspector width={Math.round(width)} guides={guides} />}
      </section>
    </dialog>
  </>;
}

const controls = [
  ['shell', 'Shell', 320, 1920],
  ['navigation', 'Requested navigation', 48, 380],
  ['inspector', 'Requested inspector', minPanel, maxPanel],
] as const;

export function LayoutSimulator() {
  const [request, setRequest] = useState(presets.Default);
  const [enabled, setEnabled] = useState(true);
  const [compare, setCompare] = useState(false);
  const [screen, setScreen] = useState<Screen>('analytics');
  const [capture, setCapture] = useState('1440');
  const [options, setOptions] = useState({ 'Main grid': true, 'Inspector grid': true, Panels: true, '1:1 scale': false });
  const [stage, available] = useWidth<HTMLDivElement>();
  const panelId = useId();
  const update = (key: keyof Request, value: number) => setRequest(prev => ({ ...prev, [key]: value }));
  const docked = resolve({ ...request, inspector: enabled ? request.inspector : 0 });
  const shot = reference(screen, capture);
  const { left, right, center } = compare ? shot : docked;
  const { shell } = compare ? shot : request;
  const height = compare ? shot.height : 480;
  const scale = options['1:1 scale'] || !available ? 1 : Math.min(1, available / shell);
  const { count, pad, track } = grid(center);
  const stats = [
    ['Shell', shell], ['Navigation', left], ['Center', center], ['Main columns', count],
    ['Inspector', right || '—'], ['Panel columns', right ? grid(right, true).count : '—'],
  ];
  const image = compare ? new URL(`./screens/${screen}${capture}.png`, import.meta.url).href : '';
  return <div className="sb-unstyled layout-study">
    <div className="layout-row">
      <button aria-pressed={!compare} onClick={() => setCompare(false)}>Sort UI simulator</button>
      <button aria-pressed={compare} onClick={() => setCompare(true)}>Affect UI screens</button>
    </div>
    {compare ? <div className="layout-row">
      <select aria-label="Reference screen" value={screen} onChange={(e) => {
        setScreen(e.target.value as Screen);
        setCapture('1440');
      }}>
        {Object.entries(screens).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
      </select>
      {captures(screen).map(key => <button key={key} aria-pressed={key === capture} onClick={() => setCapture(key)}>
        {key.replace('left', ' · Left').replace('right', ' · Right')}
      </button>)}
      <a href={`https://www.affectui.com/screens/${screen}/full`} target="_blank" rel="noreferrer">View source ↗</a>
    </div> : <>
      <div className="layout-row">
        {Object.entries(presets).map(([name, preset]) => <button key={name}
          aria-pressed={enabled && controls.every(([key]) => request[key] === preset[key])}
          onClick={() => { setEnabled(true); setRequest(preset); }}>{name}</button>)}
      </div>
      <div className="layout-sliders">
        {controls.map(([key, label, min, max]) => <label key={key}>{label}<span>{request[key]} px</span>
          <input type="range" min={min} max={max} value={request[key]} disabled={key === 'inspector' && !enabled}
            onChange={(e) => update(key, e.target.valueAsNumber)} />
        </label>)}
      </div>
      <div className="layout-row">
        <label><input type="checkbox" checked={enabled} onChange={() => setEnabled(!enabled)} />Keep inspector open when it fits</label>
        {enabled && !right && <Overlay guides={options['Inspector grid']} />}
      </div>
    </>}
    <div className="layout-stats" aria-live="polite">
      {stats.map(([label, value]) => <div key={label}>{label}<b>{value}</b></div>)}
    </div>
    <div className="layout-row">
      {Object.entries(options).map(([name, checked]) => <label key={name}>
        <input type="checkbox" checked={checked} onChange={() => setOptions({ ...options, [name]: !checked })} />{name}
      </label>)}
    </div>
    <div className="layout-stage" ref={stage}>
      <div className="layout-frame" style={{ width: shell * scale, height: height * scale }}>
        <div className="layout-canvas" style={{ width: shell, height, transform: `scale(${scale})` }}>
          {compare && <img src={image} alt={`${screens[screen]} at ${capture}`} />}
          {left > 0 && <div className="layout-nav" style={{ width: left, background: options.Panels ? '#ac54ee26' : undefined }}>
            {!compare && <><b>{left >= 150 && 'Navigation · '}{left}</b><i /><i /><i /><i /></>}
          </div>}
          <div className="layout-center" style={{ left: compare ? shot.x : left, width: center, paddingInline: pad,
            insetBlock: compare ? shot.inset : 0,
            clipPath: compare && shell === 500 ? `inset(0 ${Math.max(0, right - shot.inset)}px 0 ${Math.max(0, left - shot.inset)}px)` : undefined }}>
            {!compare && <>
              <strong>Proposed grid · {center} px</strong>
              <div>{count} columns · {+track.toFixed(2)} px each</div>
              <div className="layout-blocks" style={{ gridTemplateColumns: count === 12 ? '1fr 1fr' : '1fr' }}>
                {['Trend', 'Breakdown'].map(name => <div key={name}>{name} · {count === 12 ? (center - 64) / 2 : center - pad * 2} px</div>)}
              </div>
            </>}
            {options['Main grid'] && <Guides width={center} />}
          </div>
          {right > 0 && <div id={panelId} className="layout-inspector" style={{ width: right,
            background: options.Panels ? '#ffae2714' : undefined, right: compare ? shot.edge : 0, insetBlock: compare ? shot.edge : 0 }}>
            {compare ? options['Inspector grid'] && <Guides width={right} panel /> :
              <Inspector width={right} guides={options['Inspector grid']} />}
          </div>}
        </div>
        {!compare && right > 0 && <Divider controls={panelId} width={right} limit={docked.limit} scale={scale}
          onChange={value => update('inspector', value)} />}
      </div>
    </div>
    <div>{compare ? 'Affect UI screenshot with proposed Sort UI guides. The panel measurements show visible surfaces.' :
      'Blue shows the main grid. Amber shows the inspector grid. All dimensions are in CSS pixels.'}</div>
  </div>;
}
