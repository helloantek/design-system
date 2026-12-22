import tokens from '@helloantek/ds-tokens/js/theme-1';
import type { ReactNode } from 'react';
import './examples.css';

// The intended roles are editorial. All values come from the same build as Foundations / Sort UI 2.0.
const colors = [
  ['Page', 'background'],
  ['Main text', 'foreground'],
  ['Card surface', 'card'],
  ['Floating surface', 'popover'],
  ['Primary action', 'primary'],
  ['Primary action text', 'primary-foreground'],
  ['Supporting text', 'muted-foreground'],
  ['Boundary', 'border'],
];

const typeRoles = [
  ['text-2xs', 'Compact metadata'],
  ['text-xs', 'Captions and helper text'],
  ['text-sm', 'Controls and tables'],
  ['text-base', 'Longer descriptions'],
  ['text-lg', 'Section heading'],
  ['text-xl', 'Panel title'],
  ['text-2xl', 'Page title'],
];

const spacing = [
  ['Icon and label', 'spacing-1', 'spacing-1-5'],
  ['Related controls', 'spacing-2', 'spacing-3'],
  ['Fields and groups', 'spacing-4', 'spacing-6'],
  ['Major sections', 'spacing-8'],
];

function SampleTable({ name, headers, children }: { name: string; headers: string[]; children: ReactNode }) {
  return (
    <div className="sb-unstyled token-examples" data-ds-brand="theme-1" data-ds-scheme="light"
      tabIndex={0} role="region" aria-label={name}>
      <table aria-label={name}>
        <thead><tr>{headers.map(label => <th key={label} scope="col">{label}</th>)}</tr></thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

export function ColorRoles() {
  return (
    <SampleTable name="Semantic color roles" headers={['Role', 'Token', 'Light', 'Dark']}>
      {colors.map(([role, key]) => (
        <tr key={key}>
          <th scope="row">{role}</th>
          <td><code>{key}</code></td>
          {(['light', 'dark'] as const).map(scheme => (
            <td key={scheme} data-ds-scheme={scheme} data-ds-brand="theme-1">
              <span className="token-chip">
                <i aria-hidden style={{ background: tokens.color[scheme][key] }} />
                <code>{tokens.color[scheme][key]}</code>
              </span>
            </td>
          ))}
        </tr>
      ))}
    </SampleTable>
  );
}

export function TypeRoles() {
  return (
    <SampleTable name="Text styles" headers={['Suggested use', 'Token', 'Size / line height (px)']}>
      {typeRoles.map(([key, role]) => (
        <tr key={key}>
          <th scope="row" style={{ fontSize: tokens.dimension[key], lineHeight: `${tokens.dimension[key + '--line-height']}px` }}>{role}</th>
          <td><code>{key}</code></td>
          <td>{tokens.dimension[key]} / {tokens.dimension[key + '--line-height']}</td>
        </tr>
      ))}
    </SampleTable>
  );
}

export function SpacingRoles() {
  return (
    <SampleTable name="Spacing examples" headers={['Relationship', 'Token', 'Distance (px)']}>
      {spacing.map(([role, ...keys]) => (
        <tr key={role}>
          <th scope="row">{role}</th>
          <td>{keys.map(key => <code key={key} style={{ display: 'block' }}>{key}</code>)}</td>
          <td>{keys.map(key => (
            <div className="token-distance" key={key}>
              {tokens.dimension[key]}<i aria-hidden style={{ width: tokens.dimension[key] }} />
            </div>
          ))}</td>
        </tr>
      ))}
    </SampleTable>
  );
}

export function RadiusScale() {
  return (
    <div className="sb-unstyled token-examples token-radii" data-ds-brand="theme-1" data-ds-scheme="light">
      {Object.entries(tokens.dimension).filter(([key]) => key.startsWith('radius-'))
        .sort((a, b) => a[1] - b[1]).map(([key, value]) => (
          <div key={key}>
            <i aria-hidden style={{ borderRadius: value }} />
            <code>{key}</code>
            <span>{value} px</span>
          </div>
        ))}
    </div>
  );
}
