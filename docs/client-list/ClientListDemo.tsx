/// <reference types="vite/client" />
import { useRef, useState } from 'react';
import { filterChips, toggleFilter } from '@helloantek/ds-core';
import { RiAddLine, RiBuildingLine, RiEditLine, RiRefreshLine, RiSearchLine, RiCloseLine } from '@remixicon/react';
import {
  Avatar, Badge, Button, Checkbox, Combobox, Empty, FilterMenu, Input, Pagination, Select, Sheet, Spinner,
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow, type FilterMenuValue,
} from '@helloantek/ds-react';
import { filters, lastContact, options, owners, seed, type Client } from './clients';
import { Inspector, useInspector } from './Inspector';
import './client-list.css';

const scenarios = ['Default', 'First use', 'Loading', 'Load error', 'Save error', 'Read only'];
const pageSize = 6;
const columns = { name: 'Client', owner: 'Owner', status: 'Status', contact: 'Last contact' };
type Column = keyof typeof columns;

export function ClientListDemo() {
  const [scenario, setScenario] = useState('Default');
  const [version, setVersion] = useState(0);
  return (
    <div className="sb-unstyled client-list">
      <div className="cl-controls">
        <span>Example state</span>
        <Select size="sm" aria-label="Example state" options={options(scenarios)} value={scenario} onValueChange={setScenario} />
        <Button size="sm" variant="ghost" leadingIcon={<RiRefreshLine />} onClick={() => {
          setScenario('Default');
          setVersion(v => v + 1);
        }}>Reset</Button>
      </div>
      <Workspace key={scenario + version} scenario={scenario} />
    </div>
  );
}

function Workspace({ scenario }: { scenario: string }) {
  const [clients, setClients] = useState(scenario === 'First use' ? [] : seed);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState<FilterMenuValue>({});
  const chips = filterChips(filters, active);
  const [sort, setSort] = useState<{ key: Column; ascending: boolean }>({ key: 'name', ascending: true });
  const [page, setPage] = useState(1);
  const [checked, setChecked] = useState<number[]>([]);
  const [targets, setTargets] = useState<Client[] | null>(null);
  const [owner, setOwner] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [region, setRegion] = useState('Europe');
  const [message, setMessage] = useState('');
  const [loadError, setLoadError] = useState(scenario === 'Load error');
  const [failNext, setFailNext] = useState(scenario === 'Save error');
  const [error, setError] = useState('');
  const needsFocus = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const panel = useInspector();
  const readOnly = scenario === 'Read only';
  const adding = targets?.length === 0;
  const loading = scenario === 'Loading';

  const matches = (client: Client) => client.name.toLowerCase().includes(query.trim().toLowerCase())
    && filters.every(({ id }) => !active[id]?.length || active[id].includes(client[id]));
  const results = clients.filter(matches).sort((a, b) =>
    (sort.ascending ? 1 : -1) * a[sort.key].localeCompare(b[sort.key], 'en'));
  const pageCount = Math.max(1, Math.ceil(results.length / pageSize));
  const current = Math.min(page, pageCount);
  const offset = (current - 1) * pageSize;
  const rows = results.slice(offset, offset + pageSize);
  const inspected = rows.find(row => row.id === panel.id);

  function changePage(next = 1) {
    setPage(next);
    setChecked([]);
    panel.hide();
    setMessage('');
  }

  function clear() {
    setQuery('');
    setActive({});
    changePage();
    heading.current?.focus();
  }

  function edit(records: Client[]) {
    needsFocus.current = false;
    setTargets(records);
    setName('');
    setRegion('Europe');
    setOwner(records.length === 1 ? records[0].owner : null);
    setError('');
  }

  function save() {
    if (!targets || !owner || readOnly) return;
    if (failNext) {
      setFailNext(false);
      setError(adding ? 'We couldn’t add the client. Try again.' : 'We couldn’t save the owner. Try again.');
      return;
    }
    if (adding) {
      const client: Client = { id: clients.length + 1, name: name.trim(), region, owner, contact: '', status: 'In review' };
      needsFocus.current = !clients.length;
      setClients([client, ...clients]);
      setSort({ key: 'name', ascending: true });
      clear();
      const rank = clients.filter(c => c.name.localeCompare(client.name, 'en') < 0).length;
      setPage(1 + Math.floor(rank / pageSize));
      setMessage(client.name + ' added.');
    } else {
      const ids = new Set(targets.map(client => client.id));
      const updated = clients.map(c => ids.has(c.id) ? { ...c, owner } : c);
      const lost = updated.filter(c => ids.has(c.id) && !matches(c)).length;
      needsFocus.current = lost > 0 || checked.length > 0 || sort.key === 'owner';
      setClients(updated);
      setPage(Math.min(current, Math.max(1, Math.ceil(updated.filter(matches).length / pageSize))));
      setChecked([]);
      const summary = ids.size === 1 ? 'Owner updated.' : 'Owner updated for ' + ids.size + ' clients.';
      setMessage(summary + (lost === 1 ? ' One client no longer matches your filters.' :
        lost ? ' ' + lost + ' clients no longer match your filters.' : ''));
      if (lost || sort.key === 'owner') panel.hide();
    }
    setTargets(null);
  }

  const add = <Button leadingIcon={<RiAddLine />} onClick={() => edit([])}>Add client</Button>;
  const count = results.length;
  return (
    <div className="cl-shell" ref={panel.host}>
      <section className="cl-main" aria-label="Client workspace">
        <div className="cl-top">
          <h2 tabIndex={-1} ref={heading}>Clients</h2>
          {!loading && !loadError && <Badge variant="tint">{count}</Badge>}
          {!loading && !loadError && !readOnly && !!clients.length && add}
        </div>
        {readOnly && <p>You can view clients but cannot change ownership.</p>}
        {failNext && <p>The first save will fail. Try again to complete the change.</p>}
        {loading ? <Empty title="Loading clients…" media={<Spinner decorative />} role="status" /> :
          loadError ? <Empty title="We couldn’t load clients" actions={<Button onClick={() => setLoadError(false)}>Retry</Button>} /> :
          !clients.length ? <Empty icon={<RiBuildingLine />} title="No clients yet" actions={add} /> : <>
            <div className="cl-toolbar">
              <Input type="search" aria-label="Search clients" placeholder="Search clients" leadIcon={<RiSearchLine />}
                value={query} onChange={event => { setQuery(event.target.value); changePage(); }} />
              <FilterMenu groups={[...filters]} value={active} align="end" labels={{ empty: 'No filters applied.' }}
                onValueChange={value => { setActive(value); changePage(); }} />
            </div>
            {chips.length > 0 && (
              <div className="cl-filters">
                {chips.map(({ group, option, label }) => (
                  <Badge key={group + option} variant="tint" removeLabel={'Remove ' + label} onRemove={() => {
                    setActive(toggleFilter(active, group, option));
                    changePage();
                  }}>{label}</Badge>
                ))}
                <Button variant="ghost" size="xs" onClick={() => { setActive({}); changePage(); }}>Clear filters</Button>
              </div>
            )}
            {checked.length > 0 && <div className="cl-bulk">
              <span>{checked.length} selected</span>
              <Button size="sm" variant="outline" onClick={() => edit(rows.filter(row => checked.includes(row.id)))}>Assign owner</Button>
              <Button size="sm" variant="ghost" aria-label="Clear selection" icon={<RiCloseLine />} onClick={() => setChecked([])} />
            </div>}
            {count === 0 ? <Empty title="No clients match your filters" description="Try another name or remove a filter."
              actions={<Button variant="outline" onClick={clear}>Clear search and filters</Button>} /> : <>
              <Table variant="card" aria-label="Clients">
                <TableHeader>
                  <TableRow>
                    {!readOnly && <TableHead fit><Checkbox aria-label="Select this page" checked={checked.length === rows.length}
                      indeterminate={checked.length > 0 && checked.length < rows.length}
                      onCheckedChange={all => setChecked(all ? rows.map(row => row.id) : [])} /></TableHead>}
                    {(Object.keys(columns) as Column[]).map(key =>
                      <TableHead key={key} sort={sort.key !== key ? 'none' : sort.ascending ? 'ascending' : 'descending'}
                        onSort={() => { setSort({ key, ascending: key !== sort.key || !sort.ascending }); changePage(); }}>
                        {columns[key]}
                      </TableHead>)}
                    {!readOnly && <TableHead align="right">Edit</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map(row => (
                    <TableRow key={row.id} selected={checked.includes(row.id)}>
                      {!readOnly && <TableCell fit><Checkbox aria-label={'Select ' + row.name} checked={checked.includes(row.id)}
                        onCheckedChange={on => setChecked(on ? [...checked, row.id] : checked.filter(id => id !== row.id))} /></TableCell>}
                      <TableCell><button type="button" className="cl-name" title={row.name}
                        aria-expanded={inspected === row && (panel.docked || panel.overlay)}
                        onClick={e => panel.show(row, e.currentTarget)}>{row.name}</button></TableCell>
                      <TableCell><div className="cl-owner"><Avatar size="xs" initials={row.owner.split(' ').map(s => s[0]).join('')} />{row.owner}</div></TableCell>
                      <TableCell><Badge color={row.status === 'Active' ? 'green' : row.status === 'Paused' ? 'neutral' : 'amber'}
                        variant="tint">{row.status}</Badge></TableCell>
                      <TableCell>{lastContact(row)}</TableCell>
                      {!readOnly && <TableCell align="right"><Button size="sm" variant="ghost" icon={<RiEditLine />}
                        aria-label={'Edit owner for ' + row.name} onClick={() => edit([row])} /></TableCell>}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <div className="cl-footer">
                <span>{offset + 1}–{offset + rows.length} of {count}</span>
                {pageCount > 1 && <Pagination page={current} pageCount={pageCount} onPageChange={changePage} />}
              </div>
            </>}
          </>}
        <div role="status" className="cl-message">{message || (query || chips.length ? count + ' matching clients' : '')}</div>
      </section>
      <Inspector panel={panel} client={inspected} heading={heading} edit={readOnly ? undefined : client => edit([client])} />
      <Sheet open={!!targets} onOpenChange={open => { if (!open) setTargets(null); }}
        onClose={() => {
          // The sheet may close after its trigger has disappeared from the filtered page.
          requestAnimationFrame(() => {
            if (needsFocus.current || document.activeElement === document.body || document.activeElement?.closest('dialog:not([open])')) {
              needsFocus.current = false;
              heading.current?.focus();
            }
          });
        }}
        title={adding ? 'Add client' : targets && targets.length > 1 ? 'Assign owner' : 'Edit owner'}
        description={targets?.map(row => row.name).join(', ') || undefined}
        footer={<>
          <Button variant="outline" onClick={() => setTargets(null)}>Cancel</Button>
          <Button disabled={!owner || (adding ? !name.trim() : targets?.every(row => row.owner === owner))}
            onClick={save}>{adding ? 'Add client' : 'Save owner'}</Button>
        </>}>
        <div className="cl-fields">
          {adding && <>
            <Input label="Client name" value={name} onChange={e => setName(e.target.value)} maxLength={70} />
            <Select label="Region" options={filters[2].options} value={region} onValueChange={setRegion} />
          </>}
          <Combobox label="Owner" placeholder="Choose an owner" options={options(owners)} value={owner} onValueChange={setOwner} />
          {error && <div role="alert">{error}</div>}
        </div>
      </Sheet>
    </div>
  );
}
