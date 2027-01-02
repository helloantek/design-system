# Handoff: coding the patterns

Where the pattern work stands and what helps the next session go fast. Read it with [backlog.md](backlog.md), [playbook.md](playbook.md) and the `figma-to-component` skill.

## State (2026-12-28)

- Stages 1–4 are coded in React and Angular (v2.67.0). Batch 3 of stage 4 (Agent Tree, Agent Graph, Conflict Radar, Tool Access Map, #250) is the most recent example to copy.
- Stages 5–8 are drawn and accepted in Figma (Sort UI 2.0, `4JnqgEbdlnKgiFrfmiwEZw`, page Patterns `6084:1290`). Stage 5 is coded (#254: Trace Waterfall, Cost Waterfall, Context Map, Fallback Chain; #259: Judge Bracket, Root Cause Tree, Decision Tree; #262: Agent Ledger, Agent Recap, Away Summary, Scheduled Runs). Stage 6 is coded (#268: KPI Chart, Breakdown Chart, Compact Breakdown; #272: Change Summary, Usage Meter, Experiment Card; #278: Data Table, Billing Schedule, Project Card). Stage 7 is coded (#281, #284, #286, #289). Stage 8 is coded on one branch (Comment Thread, Comments Panel, Notification Stack, Reaction Bar, Profile Menu; `comments.ts`, `people.ts`), waiting for review.
- #283 brought in Tomek's token refresh (dark `card` #0a0a0a and `secondary` #1e1e1e, light `muted` #fafafa) and re-exported the references.
- Stage 9 (Safety and control) is drawn and coded (#301: Preflight Checks, Policy Block, Guardrail Hits; #302: Injection Warning, Change Preview; #304: Agent Terminal, Changeset Review; then Tabs `variant="primary"` and Trust Levels, all in `safety.ts`). Trust Levels' levels are a Primary Tabs List used as a `role="radiogroup"`: `tabs.css` takes `aria-checked` as well as `aria-selected`.
- Stage 10 (Runs and LLM ops) is drawn and accepted, and coded, in three batches: Run Logs, Session Replay, Retry Timeline (`logs.ts`, `replay.ts`, `retries.ts`) first; then Cost Estimate, Token Budget, Eval Scorecard (`estimate.ts`, `token-budget.ts`, `eval-scorecard.ts`); then Eval Compare, Prompt Versions, Prompt Playground (`eval-compare.ts`, `prompt-versions.ts`, `prompt-run.ts`). Stage 11 came next. These patterns behave as their UI Stacks counterparts do, not only look like the drawing: each `Playground` story runs (lines stream in, the replay plays, a wait counts down).
- Stage 11 (Setting up agents) is drawn and accepted (frames: Agent Card `8294:16718`, Agent Gallery `8296:16887`, Agent Builder `8297:17047`, Tool Catalog `8298:17388`, MCP Servers `8299:17522`, Automation Card `8300:17683`, Workflow Canvas `8302:17760`), and coded in three batches: Agent Card, Agent Gallery, Agent Builder (`agent-setup.ts`, #313) first; then Tool Catalog, MCP Servers, Automation Card (also in `agent-setup.ts`: tool settings, step states, #316); then Workflow Canvas (`workflow.ts` on `graph.ts`: Tidy up's columns, routes, labels, dragging). The error text of a field (its label, the value in an invalid Input, the message under it) is `destructive-foreground`, not `destructive` (Tomek, MCP Servers).
- Stage 12 (Agents inside work tools) is drawn and accepted (frames: Extracted Fields `8372:17909`, AI Column `8374:18006`, Browser Frame `8375:18524`, Research Progress `8376:18600`, Agent Dock `8377:18749` with the Live Pill, Bulk Generation `8378:18846`, NL Filter `8379:18943`). The Patterns page is laid out in columns, one per stage (stage 12 at x 21672). Coding goes in three batches: Extracted Fields, AI Column, NL Filter (`extraction.ts`, `ai-column.ts`, `nl-filter.ts`, #322, merged) first; then Browser Frame and Research Progress (`browser-frame.ts`, `research.ts`; the live ring and the pointer measured on a selector in the page; Figma counts the stroke of the Items and Block boxes in their layout, so they have a real border; #324, merged); then Agent Dock (with the Live Pill) and Bulk Generation (`agent-dock.ts`, `bulk-generation.ts`). Traps from the last batch: Angular templates are string constants, so a ring of eighths is an explicit `@switch` and icons come from `remix.ts` (missing ones generated from `@remixicon/react` with `renderToStaticMarkup`); a button that removes itself (Clear done) or a card that unmounts (Stop) must move focus first; a textarea with coloured marks is a transparent textarea over a copy of its text in the same grid cell, the marks thickened with a stroke rather than set Medium so the caret stays in line; an Angular `<textarea>` needs its value as text content too (`{{ value() }}`) for parity with React; an open Select in a visual check needs one ArrowDown per render to move the highlight. Tomek's rules from the drawings: a pattern that shows a result also has the step that defines it (Bulk Generation's Set up); icons as large as their container allows, and even padding in pills.
- Stage 13 (Chat, 12 patterns) is drawn and accepted (frames: Conversation List `8469:19213`, Branch Switcher `8470:19357` with Message Edit, Welcome Screen `8472:19465`, Mention Menu `8473:19581`, Voice Input `8474:19772`, Artifact Panel `8475:20070`, Source Viewer `8476:20205`, Response Variants `8477:20305`, Answer Feedback Form `8478:20352`, Share Chat `8479:20535`, Pinned Context `8480:20677`, Redacted Text `8481:20828`; column at x 23632). Tomek's decisions: sensitive values in Redacted Text are red; the AI Chat Composer got a Style=Docked variant (no box of its own, a top divider) for small cards, used by Mention Menu and Voice Input, which goes into the AIChatComposer code in batch 2. Coding goes in four batches: Conversation List, Branch Switcher, Response Variants (`chat.ts`) first; then Welcome Screen, Mention Menu, Voice Input; then Artifact Panel, Source Viewer, Pinned Context; then Answer Feedback Form, Share Chat, Redacted Text. Traps from batch 1: stage 13 cards don't count their stroke in the layout (no 1 px padding); an icon shown in one of two places (Response Variants' question or kept answer) is an `ng-template` in Angular, as `ng-content` projects only once; a Remix icon with an extra class in an Angular template is a literal string constant (the compiler can't evaluate `.replace()`); the library Angular Input takes no class, so a selector finds a rename field by its row (`[data-chat] input`). Batch 2 (Welcome Screen, Mention Menu, Voice Input; `composer.ts`) is coded, with `variant="docked"` in AIChatComposer; its `tokens` also take ranges, which is how mentions and words still settling are tinted. Batch 3 (Artifact Panel with Artifact Card, Source Viewer, Pinned Context; `artifact.ts`, `source-viewer.ts`, `pins.ts`) is coded. Its traps: an Angular Toggle flips its own `pressed` when the pressed one is clicked again, so a pick-one row sets it back (`#pick` and `pick.pressed.set(true)`); a pane that follows streaming text must check for a scroll up itself (`followText`), because the `scroll` event comes after the next chunk.
- Stages 13–16 (UI Stacks) are not drawn yet. Interactive previews of the older patterns come last.

## Next: stage 8

Stage 8 (People and messages, 5), the last stage drawn so far. Pattern frame ids on the Patterns page, with the library parts the drafts use:

| Pattern | Frame | Built from |
|---|---|---|
| Comment Thread | `6749:12545` | Avatar, Badge, Button, Input, Spinner |
| Comments Panel | `6752:12729` | Tabs, Avatar, Badge, Button, Input, Spinner |
| Notification Stack | `6754:12802` | Avatar, Badge, Button |
| Reaction Bar | `6757:12888` | Avatar |
| Profile Menu | `6760:12964` | Dropdown Menu (User Profile), Avatar, Badge, Progress |

Suggested batches: Comment Thread with Comments Panel (they share the comments), then Notification Stack, Reaction Bar and Profile Menu. Those three have no layer named `Card`; find their state frames first. The Integration patterns (#289) are the most recent example to copy.

Stage 7 (done): #281 Date Range Picker, Tag Input, Filter Menu (`date-range.ts`, `tags.ts`, `filters.ts`); #284 Progress Tracker, Setup Guide, Tips Panel (`onboarding.ts`); #286 Stepper Form, Dropzone (`stepper-form.ts`, `uploads.ts`); #289 Integration Picker, Integration Settings (`integrations.ts`).

Stage 6 (done): #268 KPI Chart, Breakdown Chart, Compact Breakdown (`kpi.ts`, `breakdown.ts`); #272 Change Summary, Usage Meter, Experiment Card (`usage.ts`, `experiment.ts`); #278 Data Table, Billing Schedule, Project Card (`data-table.ts`, `billing.ts`, `project.ts`).

Stage 5 (done): #254 Trace Waterfall, Cost Waterfall, Context Map, Fallback Chain (`runs.ts`, `context-map.ts`, `fallback.ts`); #259 Judge Bracket, Root Cause Tree, Decision Tree (`bracket.ts`, `root-cause.ts`, `decision-tree.ts`); #262 Agent Ledger, Agent Recap, Away Summary, Scheduled Runs (`ledger.ts`, `recap.ts`, `schedule.ts`).

One branch per batch (`claude/component/<topic>`), one squashed commit, a changeset per pattern, and a separate `claude/docs/…` PR for the backlog count after the merge.

## The steps per pattern

1. **Figma.** Find the pattern's frame on the Patterns page and its state frames, each holding a `Card` (`use_figma`, read-only). Dump each card's layers with the script below: sizes, auto layout, variable names and text styles are the spec to code from. `get_screenshot` of the whole States frame shows what to build.
2. **Core.** Logic both adapters need goes into `packages/core/src/<pattern>.ts`, exported from `index.ts`, with `node --test` tests in `packages/core/test/`. Logic shared by several patterns goes into `graph.ts`.
3. **CSS.** `packages/css/src/<pattern>.css`, imported in `index.css` in alphabetical order. BEM `ds-<pattern>`, only `var(--ds-*)`, and a markup comment at the top.
4. **React.** `packages/react/src/<Pattern>/` holds the component, `*.fixtures.tsx` (one moment per Figma state), `*.stories.tsx` (Playground, one story per Figma state, Themes) and `index.ts`.
5. **References.** `get_screenshot` of each `Card` returns the card plus its shadow (2 px wider, 3 px taller). Crop it to the card's size, 1 px in from the left and 0 from the top (script below), into `tools/figma-visual/references/<pattern>/`. Add `manifest.json`, `renderers/<pattern>.tsx` and an entry in `renderers/index.ts`. Then export `spec.json` with `.claude/skills/figma-to-component/scripts/export-spec.js` and map the layers in `layer-map.json`; every `skip` needs a `$why`.
6. **Angular.** `packages/angular/src/lib/<pattern>/` with the same markup and the same story names, exported from `public-api.ts`. Logos are named `<ng-template ds<Pattern>Icon>`s.
7. **Tests and docs.** Add a shared interaction test in `tools/shared-interactions.mjs`, a README section and a line under Known design findings where the drafts do not add up. Update the README's pattern count.

## Things that cost time before

- **Chromium.** Run the browser tests with `CHROMIUM_PATH=/opt/pw-browsers/chromium`; without it Playwright looks for a browser that is not installed. That build is newer than the reference one (141), so the visual check warns and reads about a point higher; CI has the last word.
- **Harness rebuild.** `node tools/figma-visual/check.mjs <name>` uses the last build. After a CSS change, run `npm run test:visual -- <name>` (it rebuilds).
- **Remix icons in Angular.** `packages/angular/src/lib/internal/remix.ts` is generated but its generator is not in the repo. Render the icon with `react-dom/server` and copy React's `class` attribute exactly (`"remixicon "` with a space for some icons). Each icon gets five constants: plain, `Hidden`, `Lead`, `Trail`, `Icon`.
- **Angular slots.** A `${riXLineLead}` inside `<button dsButton>` needs `DsLeadingIcon` in the component's `imports`, or the icon drops out and parity fails.
- **Angular templates.** `let-` variables of an `ng-template` are `any`; read typed values through a method (`statusLabel(agent)`). Inside `@if (… && node.kind === 'agent')` the else branch narrows the type, so move such checks into a method too.
- **Links measured from the DOM** must be measured again when the nodes resize, not only their container: a web font that loads late widens a box, and Angular parity on CI then sees paths a few px off React's (Fallback Chain, #254).
- **Before adding a Remix constant**, grep `remix.ts` for it: a second `export const` of the same name breaks the Angular build (ng-packagr), not the typecheck.
- **Do not switch branches** while a background suite runs in the same checkout: it builds whatever the working tree holds by then.
- **Hand-placed drafts.** Some states are laid out by hand (a row 1 px lower, gaps of 21 or 22 px). Keep the code's spacing even and record the difference: `specOverride` with a `$why` on the manifest entry, and a line under Known design findings.
- **Shared tests and re-renders.** Angular renders after the event, so read state through `settles(...)`, not a bare `getAttribute` right after a click. Wait for a change the action itself makes: a preview that already shows the result (Scheduled Runs counts a task hovering over a session as placed) lets the check pass before the drop.
- **Hidden-until-hover buttons.** Don't give them `pointer-events: none`: Playwright's hit test (and a quick user) lands on the text under them. Opacity alone hides them (Agent Ledger, #262).
- **Accessible names in tests.** `getByRole('button', { name: 'Undo' })` also matches "Undo both"; pass `exact: true`.
- **Library parts in a pattern.** Reuse the design-system component (Chart Tooltip, Select, Toggle Group, Usage Bar, Badge) and skip in the layer map only what it draws itself (`w`, `p`, `g`, …), with a `$why` that names its own reference.
- **Fixed chart frames.** Charts in the drafts are fixed-size frames (KPI Chart's is 392 px, 16 px short of the card's padding); read the frame's width before stretching the plot, or every point lands a few px off.
- **Shell heredocs with `${…}`.** The command safety check refuses them (it cannot tell what the shell expands). Write such files with the Write tool, or a Python script that reads them from the scratchpad.
- **Index files.** Add a pattern's CSS import and React export by name, next to its alphabetical neighbour (`empty.css`, `'./Empty'`); a "first line after it" search can land on line 2 of `index.css`.
- **Figma's Secondary badge** is the code's `variant="tint"` with `color="neutral"`; there is no `secondary` variant.
- **Template spread.** Angular templates cannot spread objects (`{ ...node }`), and a function call that returns a new object on every check churns OnPush inputs. Build such variants once in the story's `props`.
- **The composed Storybook's toolbar.** Storybook does not pass the host's globals (Brand, Scheme) to a composed ref; the framework switch forwards them to the Angular preview (#260). Check a pattern's dark mode in the Angular build too.
- **Parity takes long.** `npm run test:angular` runs every story (10+ minutes). For one pattern, a copy of `tools/adapter-parity.mjs` filtered by story id (`e.id.includes(...)`) saves time; run the full one before pushing.
- **Story args in Angular.** Storybook props changed in a `setTimeout` do not re-render (zoneless); make Playground actions synchronous in both adapters.
- **A `button` in a table cell** keeps the browser's padding: set `padding: 0`.
- **Absolutely positioned lines across table cells** paint under later cells' backgrounds; give the line and the marks a `z-index`.
- **Figma's numbers do not always add up** (header counts against the cards, a stroke laid out outside). Code the consistent rule, note it under Known design findings, and use `sizeOverride` / `specOverride` with a `$why` in the manifest when the size departs on purpose.
- **Library Table in Angular.** `ds-table` renders the `<table>` itself and forwards only `aria-label` / `aria-labelledby`; a pattern that needs a role, events or a `<colgroup>` on the table (Data Table's grid) writes the `ds-table` / `ds-table__table` markup itself, the same as React's `Table` renders it.
- **Icons with a class of their own.** Wrap them in a `<span class="…" aria-hidden="true">` in React; Angular then uses the plain Remix constant inside the same span, with no new constants for a class.
- **Inline content in table cells** (a Badge, a Checkbox) sits on the baseline and grows a 36 px row by 2 px: give it `vertical-align: top` (middle for the Checkbox).
- **Rows measured after an event.** A count that is already right before the action finishes (a new empty row) lets the check pass too early; wait for the text the action writes (`settles` on it), not the count.
- **A `<p>` holding a Dropdown Menu** nests a `<div>` in it; use a `<div>` for such a line.
- **Drafts that contradict their own label** (Data Table "sorted" with the rows unsorted): code the label, compare the rest of the state, and say so in the entry's `$why` and under Known design findings.
- **Cards with a popover shadow** (Surface/Popover: Setup Guide, the Date Range Picker cards, Filter Bar's panels) come back from `get_screenshot` 24 px wider and 24 px taller; crop them 12 px in from the left and 2 from the top. Triggers drawn without a shadow need no crop.
- **Popover padding in a pattern.** `popover.css` loads after pattern files that sort before it (`date-range-picker.css`, `filter-bar.css`), so a pattern's padding on `.ds-popover__body` needs a selector of higher specificity.
- **Angular `ds-checkbox`** cannot take `aria-labelledby`, and `dsBadge` cannot take an icon from a template: write that markup by hand, the same as React renders it (Setup Guide, Tag Input).
- **A token refresh from Figma** changes many references at once: import with `import-sort-ui-2.mjs` (it checks the export's checksum), then update every `spec.json` value bound to the changed variable (check each layer's binding in Figma, not only its old hex) and re-run the whole visual set.
- **Strokes laid out in Figma.** A frame with `strokesIncludedInLayout` (a card's border, a panel's) lays its children 1 px in from each edge; CSS draws the border as an inset shadow, so give the box 1 px padding (Filter Bar's card and panels). On a chip that changes state, turn it off in Figma instead, so the chip does not grow when its ring appears.
- **Wrapped auto layout in Figma** can size a row to its shorter children (a 32 px search in a row of 28 px chips overflowed by 2 px); fix the instance's height in Figma before exporting the references.
- **A field that folds away on blur** moves the next button between mousedown and click, and the click is lost: fold it with `onLeave` (ds-core), which waits for the pointer to be released (Filter Bar's search).
- **`focus()` inside an Angular `effect`** runs other components' focus listeners at once, and the signals they read become the effect's dependencies (opening a Popover ran it again and took the focus back): call it in `untracked`.
- **A Popover trigger inside a wrapper** (a Filter Chip's inner button): in Angular wrap the chip in `<ng-container ngProjectAs="[dsPopoverTrigger]">` and put `dsPopoverTrigger` on the button; `ngProjectAs` on the element itself is rendered as an attribute.
- **`export-spec.js` on text layers** fails on paths that step into a TEXT node; add `if (!('findAll' in node)) return null;` to its `find`.
- **A control that removes itself** (Connect becomes a switch, Save closes its bar) drops the focus to the page: move it to the search or the card in the same handler, and assert it in the shared test (Integration Picker, Integration Settings).
- **Separators drawn as layers** in the drafts are borders in the code, 1 px of the section's height: skip `h` with a `$why`; the card's own height still checks the sum.
- **`mouseenter` fires when a list moves under a still pointer** (an @ list that opens under it): highlight on `mousemove`, as Dropdown Menu does.
- **Angular zoneless `keyup`** reads the caret before the view renders: write the field's value and selection in the same handler that picks (Comment Thread's @ mention).
- **An element removed under the pointer** takes its ancestors' `pointerleave` with it (a dismissed notice): end a hover state on the next `pointerover` outside too (Notification Stack).
- **`npm run test:visual` builds the harness, `check.mjs` alone does not**: after a CSS change run the npm script, or the old styles are measured.
- **Text layers named after their text** (most pattern drafts) can be read by name in `export-spec.js` and mapped to one selector each, when every copy shares one style (Notification Stack's titles).
- **A template string built at runtime** (`svg.replace(…)`) breaks ng-packagr (NG1010) though Storybook accepts it: write the literal.

## Scripts

Dump a card's layers (`use_figma`, read-only; set `ROOT`):

```js
await figma.setCurrentPageAsync(await figma.getNodeByIdAsync('6084:1290'));
const ROOT = '<card node id>';
const vars = {};
const vname = async (id) => (vars[id] ??= (await figma.variables.getVariableByIdAsync(id))?.name ?? '?');
const hex = (c) => '#' + [c.r, c.g, c.b].map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
async function paint(ps) {
  if (!Array.isArray(ps)) return '';
  const out = [];
  for (const p of ps) {
    if (p.visible === false) continue;
    if (p.type !== 'SOLID') { out.push(p.type); continue; }
    const b = p.boundVariables?.color;
    out.push((b ? await vname(b.id) : hex(p.color)) + (p.opacity < 1 ? '@' + Math.round(p.opacity * 100) : ''));
  }
  return out.join('+');
}
const lines = [];
async function walk(n, d) {
  if (n.visible === false) return;
  const r = (v) => Math.round(v * 10) / 10;
  let s = '  '.repeat(d) + n.name.slice(0, 40) + ' ' + n.type.slice(0, 4) + ' ' + r(n.width) + 'x' + r(n.height) + '@' + r(n.x) + ',' + r(n.y);
  if (n.type === 'INSTANCE') { const mc = await n.getMainComponentAsync(); s += ' <' + (mc?.parent?.type === 'COMPONENT_SET' ? mc.parent.name + ':' + mc.name : mc?.name) + '>'; }
  if ('layoutMode' in n && n.layoutMode !== 'NONE') s += ' L' + n.layoutMode[0] + ' p' + [n.paddingTop, n.paddingRight, n.paddingBottom, n.paddingLeft] + ' g' + n.itemSpacing;
  if (n.cornerRadius) s += ' r' + String(n.cornerRadius);
  const f = await paint(n.fills); if (f && n.type !== 'TEXT') s += ' fill=' + f;
  const st = await paint(n.strokes); if (st) s += ' stroke=' + st + (n.dashPattern?.length ? ' dashed' : '');
  if (n.opacity < 1) s += ' op' + n.opacity;
  if (n.type === 'TEXT') s += ' T[' + n.fontSize + '/' + n.fontWeight + ' ' + f + '] "' + n.characters.slice(0, 60) + '"';
  lines.push(s);
  if ('children' in n && n.type !== 'INSTANCE') for (const c of n.children) await walk(c, d + 1);
}
await walk(await figma.getNodeByIdAsync(ROOT), 0);
return lines.join('\n').slice(0, 45000);
```

Crop a card screenshot to the card (Python with Pillow):

```python
import sys
from PIL import Image
src, dst, w, h = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
im = Image.open(src)
dx = (im.width - w) // 2
im.crop((dx, 0, dx + w, h)).save(dst)
```
