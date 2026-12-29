// Rendered with React 18 by tools/react18-refs.mjs: refs reach the elements, and menus give the focus back.
import { createRef, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Badge, Button, Card, Checkbox, DropdownMenu, DropdownMenuItem, Input, Popover, Select, Switch, Textarea } from '../../packages/react/src';

const refs = {
  Button: createRef<HTMLButtonElement>(),
  Input: createRef<HTMLInputElement>(),
  Textarea: createRef<HTMLTextAreaElement>(),
  Select: createRef<HTMLDivElement>(),
  Checkbox: createRef<HTMLButtonElement>(),
  Switch: createRef<HTMLButtonElement>(),
  Card: createRef<HTMLDivElement>(),
  Badge: createRef<HTMLSpanElement>(),
};
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const r = refs as any;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Button ref={r.Button}>Button</Button>
    <Input ref={r.Input} aria-label="Input" />
    <Textarea ref={r.Textarea} aria-label="Textarea" />
    <Select ref={r.Select} aria-label="Select" options={[{ value: 'a', label: 'A' }]} />
    <Checkbox ref={r.Checkbox} aria-label="Checkbox" />
    <Switch ref={r.Switch} aria-label="Switch" />
    <Card ref={r.Card}>Card</Card>
    <Badge ref={r.Badge}>Badge</Badge>
    <DropdownMenu trigger={<Button>Open menu</Button>}>
      <DropdownMenuItem>Profile</DropdownMenuItem>
      <DropdownMenuItem>Billing</DropdownMenuItem>
    </DropdownMenu>
    <Popover trigger={<Button>Open popover</Button>}>Popover body</Popover>
  </StrictMode>,
);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
(window as any).refsReached = () => Object.fromEntries(Object.entries(refs).map(([name, ref]) => [name, ref.current instanceof HTMLElement ? ref.current.tagName.toLowerCase() : null]));
