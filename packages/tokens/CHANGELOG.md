# @helloantek/ds-tokens

## 2.82.0

## 2.81.0

## 2.80.0

## 2.79.0

## 2.78.0

## 2.77.0

## 2.76.0

## 2.75.0

## 2.74.0

### Minor Changes

- cfec652: Sort UI 2.0 tokens from Figma: `card` is `#0a0a0a` in Dark (the page's colour, so muted wells and highlighted rows show on cards), `muted` is `#fafafa` in Light, and `secondary` is `#1e1e1e` in Dark.

## 2.73.0

## 2.72.0

## 2.71.0

## 2.70.1

## 2.70.0

## 2.69.0

## 2.68.0

## 2.67.0

## 2.66.0

## 2.65.0

## 2.64.0

## 2.63.0

## 2.62.0

## 2.61.0

## 2.60.0

## 2.59.0

## 2.58.1

### Patch Changes

- 1375cbf: Button follows Sort UI 2.0's fixes: Destructive's border is the label's colour (`--ds-destructive-foreground`) in every state, Focus included (it was the 50 % destructive red, and the full `--ds-destructive` in Focus); Default in Focus no longer draws a second 0.5 px dark outline inside its ring; Default when disabled has no border (Figma dropped its `primary-border-disabled` stroke), and `--ds-controls-primary-control-disabled` loses its white 1 px top highlight.

## 2.58.0

### Patch Changes

- bfe9c07: Palette tints follow Sort UI 2.0 again: in Light, blue, green, orange, red, amber and violet `--ds-palette-*-tint` are the 50 shades now (e.g. red #ffe2e2 → #fef2f2, amber #fef3c6 → #fffbeb). Cyan, lime, fuchsia, pink and teal are unchanged, as is Dark. AI Chat Composer's /command token gets the lighter blue.

## 2.57.0

## 2.56.0

## 2.55.1

## 2.55.0

## 2.54.0

## 2.53.0

## 2.52.0

## 2.51.0

## 2.50.0

## 2.49.0

## 2.48.0

## 2.47.0

## 2.46.0

## 2.45.0

## 2.44.0

## 2.43.0

## 2.42.0

## 2.41.0

## 2.40.0

## 2.39.0

## 2.38.0

## 2.37.0

## 2.36.0

## 2.35.0

## 2.34.0

## 2.33.0

## 2.32.0

## 2.31.0

## 2.30.0

## 2.29.0

## 2.28.0

## 2.27.0

## 2.26.0

## 2.25.0

## 2.24.0

## 2.23.0

## 2.22.0

## 2.21.0

## 2.20.0

## 2.19.0

## 2.18.0

## 2.17.0

## 2.16.0

## 2.15.1

## 2.15.0

## 2.14.0

## 2.13.0

## 2.12.0

## 2.11.0

## 2.10.0

## 2.9.0

## 2.8.0

## 2.7.0

## 2.6.0

## 2.5.0

## 2.4.0

## 2.3.0

## 2.2.1

## 2.2.0

## 2.1.0

## 2.0.0

### Major Changes

- 6104007: BREAKING: Sort UI 2.0 only. The Sort UI 1.3 tokens and the `theme-2` brand are removed; `theme-1` is built from Sort UI 2.0 plus the 40 Sort UI 1.3 colours Badge and Status Badge still use (same `--ds-*` names). App code that used other 1.3 tokens moves to their 2.0 equivalents; see "Upgrading an app to 2.0.0" in `docs/migration-sort-ui-2.md` for the mapping (e.g. `--ds-bg-default` → `--ds-background`, `--ds-text-default` → `--ds-foreground`, `--ds-space-8` → `--ds-spacing-2`). Swift and Kotlin token files follow: `Theme2Tokens` is gone and `Theme1Tokens` holds the 2.0 names.

### Minor Changes

- 6d87dbf: Add Avatar (picture, initials or placeholder; 2xs–3xl; circular or rounded; ring; top and bottom badges) and StatusBadge (checkmark, online, offline, notification, icon, logo). New tokens: `icon/black-disabled`, `radius/sm`, font sizes `md`/`lg`/`xl` with line heights `leading-6`/`leading-7`, and the Icon Size collection (`--ds-icon-size-xs` … `xl`).
- 7e4b3a3: Add Badge: Soft and Strong styles in ten colours, sm/lg, rounded/pill, border, icon, dot or image, and a remove button (`onRemove`) whose icon follows the label colour. Select menu items now render their badge with it. New tokens: `bg/badge/<color>`, `bg/basic/<color>-accent` and `-strong`, `bg/state/ghost-hover`.
- b8a223d: Add Input (label, input, caption) with Default, Shortcut, Add-on, Inline add-on and Tail button variants, Default/Shadow/Soft styles, lg/sm sizes and all Figma states. New tokens: input backgrounds, destructive and highlight borders, accent caret, destructive text and icon, normal font weight, failed-input shadow.
- 9c3c9a3: Add Select: a select-only combobox with label, caption, error, Default/Shadow/Soft styles, lg/sm sizes and all Figma states, plus a menu with options (icon, caption, badge, disabled), group labels and dividers. Full keyboard support (arrows, Home/End, PageUp/PageDown, Enter/Space, Escape, Tab, type-ahead) and form support through `name` (submits the value, restores `defaultValue` on form reset). New tokens: card background, default badge background, `shadow/modal-sm`.
- 292eca9: Select menu items: `indicator` (check, checkbox, radio), Default Large options (`description`, 36 px icon circle), Country Flag options (`media`), and caption notes (`{ type: 'caption' }`). Disabled options now fade the badge to 50% as in Figma. New tokens: `bg/checkbox/*`, `border/strong`, `bg/basic/gray-subtle`, `bg/state/soft`, `shadow/checkbox`, `shadow/checkbox-highlight`.
- 408fc47: Add the Sort UI 2.0 tokens next to the 1.3 ones (first stage of the migration, see docs/migration-sort-ui-2.md): colours for Light and Dark (`--ds-background`, `--ds-muted-foreground`, `--ds-palette-*`, `--ds-alpha-*`…), radius, spacing (`--ds-spacing-*`), typography (`--ds-text-*`, `--ds-font-*`), opacity, motion and effect styles (`--ds-shadow-*`, `--ds-controls-*`, `--ds-surface-*`). Nothing existing changes.
