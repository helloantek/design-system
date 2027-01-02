# Backlog

What is left after the Sort UI 2.0 component pages (all implemented, see [migration-sort-ui-2.md](migration-sort-ui-2.md)). Reviewed against the Sort UI 2.0 file (`4JnqgEbdlnKgiFrfmiwEZw`) on 2026-11-08. Each item follows [playbook.md](playbook.md) and is done when [definition-of-done.md](definition-of-done.md) holds.

## Next

| Item | What | Notes |
|---|---|---|
| Brand logos (Icons page `1:2`) | The 131 logos (GitHub, Google, Apple Pay, Visa…) | Later, from their owners' official sources (e.g. simple-icons), when a section needs them. The icon set itself is decided: Remix Icons, lucide only where Remix has none ([icons.md](icons.md)). |
| Marketing sections | Navigation Bar (with Logo), Hero, Features, Social Proof, About, Content, Pricing, Stats, CTA, FAQ, Footer | Eleven pages of page sections built from the components. To be scoped first: library components or Playground compositions. |
| Responsive audit | Every component and pattern at phone width (360–430 px) and inside narrow containers | The patterns are drawn at fixed widths (Away Summary 568 px, Scheduled Runs 640 px…) and some overflow when narrower: in Away Summary on a phone the row details run out of the card and the row's button (Approve, Rotate, Retry) is cut off. To decide per pattern: truncate, wrap, stack, or a minimum width with scrolling; then check the stories at a phone viewport (smoke or interaction test). |

## Patterns: everything affectUI has (2026-11-09)

[affectUI](https://www.affectui.com/components) lists 90 React components for AI products and SaaS. We want a counterpart for every one of them. We copy neither its code nor its look; its Pro items are paid, and the free ones have a license of their own. What we take is the job each one does, and we build that our own way.

**How each one is made**
1. **Behaviour.** A short spec of our own: states, keyboard, accessibility. It is written from affectUI's public description and nothing else.
2. **Figma.** Claude drafts it on the Sort UI 2.0 file's **Patterns** page (`6084:1290`). The draft uses instances of our components, our variables and text styles, and Remix icons ([icons.md](icons.md)). Tomek approves it or edits it in place, and his edits set the rules for the next drafts.
3. **Code.** Each approved pattern becomes a `Patterns/*` story in React and Angular. Its Figma frames are the references for the visual check, and the interaction tests cover its keyboard and states.

All patterns are drawn first, stage by stage, and coded afterwards in the same stages. The Coded column counts the patterns that are `Patterns/*` stories in React and Angular and pass the visual check. A pattern is done when [definition-of-done.md](definition-of-done.md) holds.

**We have it already (12):** Button, Checkbox, Combobox, Command Menu (Command), OTP Input (Input OTP), Select, Switch, Text Area (Textarea), Text Field (Input), Toaster (Sonner), Chat Composer (AI Chat Composer), Segmented Control (Toggle Group, Tabs).

**The other 78, in 8 stages:**

| Stage | Patterns | Drawn | Coded |
|---|---|---|---|
| 1. Decisions and permissions (8) | Approval Card, Tool Call Card, Permission Request, Decision Card, Approval Gates, Decision Inbox, Autonomy Dial, Review Center | 8 / 8 (accepted) | 8 / 8 |
| 2. Answers and thinking (12) | AI Answer, Cited Answer, Thinking State, Thinking Loader, Message Actions, Model Picker, Context Window, Inline Diff, Writing Assistant, Email Draft, Prompt Library, Memory Panel | 12 / 12 (accepted) | 12 / 12 |
| 3. One agent at work (10) | Agent Trail, Agent Monitor, Agent Plan, Agent Steering, Running Now, Plan vs Actual, Agent Checkpoints, Parallel Attempts, Agent Handoff, Smart Recommendation | 10 / 10 (accepted) | 10 / 10 |
| 4. Many agents (13) | Agent Inbox, Agent Fleet, Agent Tree, Agent Lanes, Agent Queue, Fan-out Grid, Delegate Board, Collaboration Stream, Agent Cursors, Conflict Radar, Agent Findings, Agent Graph, Tool Access Map | 13 / 13 (accepted) | 13 / 13 |
| 5. Runs, costs and causes (11) | Trace Waterfall, Cost Waterfall, Context Map, Fallback Chain, Judge Bracket, Root Cause Tree, Decision Tree, Agent Ledger, Agent Recap, Away Summary, Scheduled Runs | 11 / 11 (accepted) | 11 / 11 |
| 6. Data and SaaS (9) | KPI Chart, Breakdown Chart, Compact Breakdown, Change Summary, Usage Meter, Experiment Card, Data Table, Billing Schedule, Project Card | 9 / 9 (accepted) | 9 / 9 |
| 7. Forms and onboarding (10) | Stepper Form, Progress Tracker, Setup Guide, Tips Panel, Date Range Picker, Dropzone, Tag Input, Filter Bar (replaced Filter Menu, 2026-12), Integration Picker, Integration Settings | 10 / 10 (accepted) | 10 / 10 |
| 8. People and messages (5) | Comment Thread, Comments Panel, Notification Stack, Reaction Bar, Profile Menu | 5 / 5 (accepted) | 5 / 5 |

**After every pattern is coded:** interactive previews. Each component gets a Preview story at the top of its page: one instance that walks through the whole flow (every action does something, the data moves on, Reset starts over), as on affectUI. The Figma states stay below it for the visual check. Each page also gets Keyboard, Accessibility and Responsive sections, and definition-of-done.md asks for both.

**Drafting rules so far** (from Tomek's reviews):
- Remix icons (the "Remix Icon Set v4.91" library), not the Sort UI / lucide set. A running step shows the Spinner (default size, 17 px, the size of the icons).
- Toggle Group: Variant=Default with Spacing=2, not the joined Outline group.
- Layout frames around a card do not clip, or they cut off the card's outside border and shadow.
- Cards use `colors/border` (`--ds-border`), the Sort UI 2.0 name of 1.3's `border/default`.
- Inside a Card slot, put side-by-side content in a frame of its own: Figma does not lay out a slot's children again after they change.
- A popover floats: it is out of the card's flow, hugs its content, hangs under the thing it belongs to and uses `Surface/Popover`; it never becomes a full-width bar inside the card.
- A badge about a message (its role, like Assistant, or its command, like /edit) sits in the author row, right after the name, never on a line of its own.
- A keyboard shortcut is part of its button: a Kbd (Size=sm) in the button's trailing icon slot, Variant=Inverted on a Default (dark) button. Never a Kbd or a key legend next to the buttons.
- A key that is a symbol is an icon, not text: Kbd Type=Icon with the Remix icon (↵ `corner-down-left`, ⌘ `command`, ⌫ `delete-back-2`). A shortcut of two keys is a Kbd Group (Size=16) with one Kbd per key in its slot: ⌘ ↵, Ctrl ↵, ⌘ Z. Letters, digits and Esc stay text.
- Compact scale: a one-line header (14 px medium title, its meta on the right), rows of 28 to 34 px, 13 to 14 px text, cards 380 to 640 px wide. Times, counts and costs sit right-aligned.
- Status colours are the Badge palette tokens (`colors/palette/*`): running blue, needs you amber, done green, failed red, paused muted. Running shows the Spinner in blue, needs you a dashed amber ring; done is a solid green circle (`colors/palette/green-text`) with a check in `colors/background`, failed a solid red one (`colors/palette/red-text`) with a cross.
- Tools show their logo from Remix (GitHub, Slack, Google Drive…); an agent with no logo gets a letter or a robot tile.
- Each pattern is drawn in all its states: at work, needs you, failed, done, and folded or empty. One state per card: a card shows one idea, not several at once.
- Use an icon where the job needs one, not a hand-drawn chart: progress is Remix `progress-1` … `progress-8` (line). Every icon comes from the "Remix Icon Set v4.91" library (the version the code uses); the old Remix 2.5 library is no longer used in the patterns.
- Time bars (Plan vs Actual): the planned ghost is dashed with 2 px corners; the actual bar rounds only its start, and the part over plan follows after a 2 px gap, rounding only its end.
- A pattern that lives in a conversation is drawn there too: an approval under the agent's message, a question above the chat composer (the AI Chat Composer component), a tool call after the user's message.
- On the light Destructive button the shortcut is the Default Kbd, not the Inverted one.
- The error text of a field (its label, the value in an invalid Input, the message under it) is `colors/destructive-foreground`, not `colors/destructive`. Status words in rows keep their Badge text colours (red-text, amber-text).
- Highlighted words (a cited sentence, a suggested edit) carry a continuous tint behind the words, not a pill per phrase: blue for a citation, red struck for removed words, green for added ones, the stronger tint for the one in focus.
- Follow the original's structure where it carries the job (Agent Handoff: agents on top, a handoff column between each pair, linked by lines); only the look and the content are ours.
- Radii follow the size of the thing: small elements inside a card (rows, slots, chips, tiles of 20 to 40 px) use `radius/sm` or `radius/md`; `radius/lg` and up are for cards and panels. Small elements with a large radius look like pills.
- A value over time is a line chart (line with a light area under it, the latest point marked), not bars.
- Colours that sort things into kinds never reuse a status colour (blue running, amber needs you, green done, red failed): use violet, teal, pink and cyan from the palette. So far: LLM calls and cost steps violet; changed files violet; agent identities (cursors) violet, teal, pink; calls blue and answers green in Agent Graph, as in the original (a pulse that travels along a link, not a status); context parts (Context Map) files blue, conversation violet, tool results teal, tool definitions pink, instructions grey; prompt categories violet, teal, pink, cyan, while the gaps to fill in a prompt stay blue so they never share a colour with a category. Context Window keeps its first colours (Tomek preferred them). Logic gates and usage bars without a limit stay neutral grey; a bar with a limit shows its state by colour (green within it, amber past the alert, red over), with the threshold as a dark tick in a gap of the background colour. A long label may end in an ellipsis when it has to.
- Connectors leave and reach their nodes horizontally, with enough room between columns that they read as a fan, not a vertical bundle.
- Cards side by side that show options of the same kind have the same height.
- Selection handles sit on the corners of a square selection frame, even when the selected thing has rounded corners.
- Every connector takes the colour of the indicator on the node it leads to (a busy agent, a tool being called, a failed call, the agent's pick in violet), in the same shade as that node's border, never a lighter tint. A lit path (the way to a root cause, a winner, a chosen branch) colours its connectors and its nodes alike: the line from the node up to its parent takes the node's border colour (blue checking or chosen, red root cause, green winner), the rest stays grey and dashed. When content grows, the nodes are laid out again so nothing overlaps.
- Connectors share one look across patterns: 1.5 px, rounded elbows (corner radius 8), leaving and entering nodes horizontally, never across a label. A connector with nothing to signal is plain border grey. Every green that means done or confirmed is the same green as the confirmations (green text), never the stronger green solid.
- A node at work keeps its normal tile (card fill, grey border) and shows a soft pulse around it (two faint rings of the running blue), not a blue or tinted tile and no strong glow. Needs you (amber dashed) and failed (red) still colour the tile.
- Text meets WCAG AA contrast: 4.5:1 (3:1 from 18 px). White text on a colour sits on the darker text shade of that colour (cursor labels, order numbers), a highlight behind words uses the light tint, and no text is smaller than 10 px.
- Spacing and radius come only from the tokens and are bound to the variables (spacing/*, radius/*). The sections of a card (header, body, footer) share one inset: 16 px left and right, a header or footer 12 px top and bottom. Radius by role (from Tomek's hand-tuned test): an outer card, menu, popover or composer 12 (radius/xl); every box inside it, nested cards, rows, wells, tiles, buttons, fields, 6 (radius/sm); a card nested two levels deep (a task in a column of a board, an answer in a match panel) 4 (radius/xs), while buttons, tiles and fields in it keep 6; badges, keys and anything 20 px or lower 4 (radius/xs); bars and tracks 6 px or thinner 2. Pills become rounded rectangles; circles (avatars, round send buttons, dots) and switches stay round. A rounded box with a filled edge clips its content. Auto layout keeps Inside stroke on Excluded (strokes do not take part in the layout), never Included. A box inside a card (a row, well, nested card, tile, button or field at the edge) sits 8 px from the card's edge; text alone keeps its own inset. Rows in a list are 2 px apart, nested cards 6 px. Equal things in a row have equal heights.
- Steps of a flow use the Stepper (Stepper, Stepper Item, Stepper Indicator on the Stepper page, ported from Sort UI 1.3 to 2.0 tokens: Upcoming, Current, Complete, Error; Style=Indicator, Horizontal or Vertical, or Style=Bar: a thin bar on top with the number and the label in small capitals, as in Stepper Form), never a drawn step bar. A component whose content lives in slots (Collapsible, Accordion Item) is used only where its slots keep their size; Figma does not lay out a slot's children again, so a row that must fill or align goes in a plain frame. Use the library components wherever one exists, never a drawn copy: Badge for chips, labels and counts (cursor labels too), Select for pickers, Usage Bar for split bars, Table Row and Table Cell for tables, Input, Input Group and Select for fields (a date field is an Input Group with the calendar icon), a ghost Button with a chevron for an inline picker, AI Chat Composer for every composer, Select Content and Select Item for menus, and Chart Grid, Chart Axis, Chart Bar, Swatch and Chart Tooltip for charts (only the data lines themselves are drawn).
- Fills by role (Tomek's review after stage 7 batch 2): a highlighted or taken item, such as a menu option under the pointer, a picked preset or a taken tip, is `colors/secondary`; a well or the step that is next is `colors/muted`. Buttons have no shadow. Buttons in chat patterns (Decision Card, Model Picker, Writing Assistant, Collaboration Stream, Away Summary) may stay pills.
- Text never overlaps its neighbour or leaves its card or tooltip: a long label wraps, or ends in an ellipsis inside a box of fixed width. A highlighted span on a chart (a pause, a limit) starts exactly where the line changes.

## Patterns: what UI Stacks adds (2026-12-07)

[UI Stacks](https://uistacks.dev/components) lists 467 components in 15 groups: AI agents, AI chat, Feedback, Actions, Text entry, Choice, Navigation, Overlays, Data display, Charts, Collaboration, Commerce, Finance, Marketing and Effects. It also sells Pro items, blocks and templates. We follow the affectUI approach here too. We take only the job each component does, from its public description. We copy no code and no look. Each item goes through the same three steps above: behaviour spec, Figma draft on the Patterns page, code. Each item also follows the drafting rules: Sort UI 2.0 variables and components, Remix icons, the compact scale, Badge status colours, radius and spacing by role, and AA contrast.

About 200 of the 467 already have a counterpart in our library or in stages 1 to 8 (see "Already covered" below). About 160 are out of scope (see "Not taking"). That leaves 79 worth adding, in stages 9 to 16. These stages start only after stages 4 to 8 are coded. Stage 14 has the plain building blocks that Sort UI 2.0 lacks; it may come earlier if a pattern needs one of them.

| Stage | Items | Drawn | Coded |
|---|---|---|---|
| 9. Safety and control (8) | Trust Levels (ask first / only when risky / just do it, per action), Preflight Checks, Policy Block (a rule stopped the action), Guardrail Hits, Injection Warning, Change Preview (dry run: before → after), Agent Terminal (each command waits behind Run or Deny), Changeset Review (every changed file, a decision per hunk) | 8 / 8 | 8 / 8 |
| 10. Runs and LLM ops (9) | Run Logs (streaming console with level filters), Session Replay (scrub a finished run), Retry Timeline, Cost Estimate (before the run), Token Budget (by agent or team), Eval Scorecard, Eval Compare, Prompt Versions, Prompt Playground (`{variables}` as fields) | 9 / 9 (accepted) | 9 / 9 |
| 11. Setting up agents (7) | Agent Card, Agent Gallery, Agent Builder (with a test chat beside it), Tool Catalog (tools in groups, each with a switch), MCP Servers (connected, needs sign-in, error), Automation Card (When / Then), Workflow Canvas (on the graph logic in `packages/core/src/graph.ts`: routed links, buses, measured anchors) | 7 / 7 (accepted) | 7 / 7 |
| 12. Agents inside work tools (7) | Extracted Fields (a form filled from a document, with confidence), AI Column (a table column the AI fills row by row), Browser Frame (an agent driving a page), Research Progress (deep research and web search: plan, queries, sources), Agent Dock (background agents in a corner, with the Live Pill), Bulk Generation, NL Filter (a sentence becomes filter chips) | 7 / 7 (accepted) | 7 / 7 |
| 13. Chat (12) | Conversation List, Branch Switcher (‹ 2 / 3 › with Message Edit), Welcome Screen (greeting and starter cards), Mention Menu (@ for people, agents and files, / for commands), Voice Input, Artifact Panel (versions, Copy, Download), Source Viewer (opens on the cited passage), Response Variants, Answer Feedback Form, Share Chat, Pinned Context, Redacted Text | 12 / 12 (accepted) | 9 / 12 |
| 14. Building blocks Sort UI 2.0 lacks (16) | Number Input (see "Not in Sort UI 2.0"), Password Input (strength and rules), Phone Input, Time Input, Copy Field, Split Button, Skeleton, Tree View, Checkbox Tree, Rating, Color Picker, Rich Text Toolbar, Code Block, JSON Viewer, Key Value List, Timeline | 0 / 16 | 0 / 16 |
| 15. Data and teamwork (12) | Sparkline Table, Donut Chart, Activity Heatmap, Threshold Gauge, Funnel Chart, Uptime Bars (and a status block), Activity Feed, Version History, Property Panel, Presence Bar, Settings Row, Invoice List | 0 / 12 | 0 / 12 |
| 16. Overlays and navigation (8) | Coachmark (a tour step), Shortcuts Dialog, Confirm Delete (type the name to confirm), Display Options (List / Board, grouping, sort), Lightbox, Page Header, Tabs Overflow (tabs that don't fit go into More), Table of Contents (follows the scroll) | 0 / 8 | 0 / 8 |

The building blocks in stage 14 are library components, not patterns. Each one gets a component page next to the others in Figma. It is then built with the figma-to-component skill and [playbook.md](playbook.md).

**Already covered** (UI Stacks → ours):
- Agents:
  - Plan card → Agent Plan
  - Agent map, Subagent tree, Agent run tree → Agent Tree
  - Trace waterfall → Trace Waterfall
  - Live runs, Agent status board, Agent roster → Running Now, Agent Fleet
  - Spend breakdown → Cost Waterfall
  - Approval request, Human checkpoint, Clarifying question, Interview card → Approval Card, Decision Card
  - Tool call → Tool Call Card
  - Agent permissions, Connect apps → Permission Request, Integration Picker
  - Model fallback → Fallback Chain
  - Attention queue, Agent inbox → Decision Inbox, Agent Inbox
  - Run schedule, Scheduled task → Scheduled Runs
  - Restore points → Agent Checkpoints
  - Agent handoff → Agent Handoff
  - Task queue, Agent board → Agent Queue, Delegate Board
  - Attempt compare → Parallel Attempts
  - Relay timeline → Collaboration Stream
  - Agents at work, Live cursors → Agent Cursors
- Chat:
  - Memory list, Memory toast → Memory Panel
  - Model picker, Model card, Assistant picker → Model Picker
  - Context meter, Usage limit → Context Window
  - Thinking state, Typing indicator → Thinking State, Thinking Loader
  - Citation, Citation row, Citations panel → Cited Answer
  - Diff block, Apply patch, Suggested edits → Inline Diff, Writing Assistant
  - Email draft → Email Draft
  - Prompt library, Prompt template → Prompt Library
  - Feedback → Message Actions
  - Prompt input, Docked composer, Prompt with attachments, Attachment → AI Chat Composer, Attachment
  - Jump to latest → Message Scroller
- Stages 6 to 8:
  - Usage meter → Usage Meter
  - Data table → Data Table
  - Project card → Project Card
  - Billing plan card, Subscription manager → Billing Schedule
  - Stat card, Metric strip → KPI Chart
  - Date range picker → Date Range Picker
  - File upload, Upload queue → Dropzone
  - Chip input, Label picker → Tag Input
  - Filter bar, Filter chips → Filter Bar (with the Filter Chip component; replaced Filter Menu in 2026-12)
  - Form wizard → Stepper Form
  - Onboarding checklist → Setup Guide
  - Comment thread → Comment Thread
  - Reaction bar → Reaction Bar
  - Notification center, Toast stack → Notification Stack, Toaster
- Library:
  - Button, Icon button
  - Input, Textarea, Select, Combobox, Checkbox, Radio group, Switch, Slider
  - Segmented control, Toggle group, Tabs, Accordion
  - Tooltip, Dialog, Dropdown menu, Command palette, Popover, Hover card, Context menu
  - Side sheet → Sheet
  - Bottom sheet → Drawer
  - Avatar, Badge, Progress, Kbd
  - Empty state → Empty
  - Alert banner → Alert
  - Toast → Sonner
  - Breadcrumbs, Pagination
  - Sidebar nav → Sidebar
  - Carousel
  - Date picker → Calendar, Date Picker
  - OTP input
  - Vertical stepper → Stepper

**Not taking**, unless a product asks for them:
- **Effects.** ASCII art, Confetti, Tilt, Spotlight and Magnetic cards and buttons, Border beam, Shiny and Typewriter text, Dot field and similar. They are decoration, and our components stay calm. Motion that has a job, such as Rolling Number or Morph Button, belongs in the interactive previews, not as separate components.
- **Media generation.** Image, video, music, 3D, voice clone, dubbing, inpaint, upscale, sketch-to-image, storyboard and slide generation. No product of ours makes media.
- **Shop and money screens.** Product card, cart, shipping, variant picker, receipt, refund, swap, stock ticker, candlestick, portfolio, wallet, loan and currency calculators, expense split and similar. Also domain screens: dose list, medication effect, shift schedule, price calendar.
- **Mobile-only.** Bottom tab bar, action sheet, keypad, swipe row, swipe deck, wheel picker and dock. Wait for a mobile product.
- **Marketing.** Announcement pill, testimonials, FAQ, changelog entry, stats band, feature grid and tabs, CTA, waitlist and sticky signup. They are covered by "Marketing sections" in Next, which should look at these when it is scoped.
- **The rest.** Exotic charts (Sankey, bar race, stream graph, radar, box plot, waffle, dot map and globe), more people pickers (time zone, country, emoji, icon), and narrow variants of what is above.

## Code debt

Found in the code, not missing from Figma.

None right now.

## Not in Sort UI 2.0

Sort UI 1.3 Input variants that Sort UI 2.0 dropped. Build them only when a product needs them, then ask design for a 2.0 spec first.

| 1.3 variant | Would become |
|---|---|
| Input · Quantity, Quantity 2 | `NumberInput` (stepper: native `type="number"`, `−`/`+` buttons, min/max/step) |
| Input · Lead button | `FileInput` (wraps `<input type="file">`, shows the chosen file's name) |

## Done since the last backlog

Items from the previous backlog that Sort UI 2.0 components now cover.

| Previous item | Covered by |
|---|---|
| Input · Lead / Tail dropdown | Input Group Dropdown (`InputDropdown` as a DropdownMenu trigger, passed as the Input's `action`) |
| Select Menu · Search Input, Empty State | Combobox (search in the field, "No results") |
| Select Menu Items · Caption | Select Item Description (`description`) |
| Select Menu · Button | Dropped in Sort UI 2.0 (Select Content holds only items) |
| Input · Tags, Inline tags | Combobox with `multiple` (removable chips) |
| Popup positioning (code debt) | Popups flip and shift inside the window (README, "Popups near the window's edge") |
| Select indicators (code debt) | `indicator="checkbox"` / `"radio"` draw the Checkbox and Radio components, inert inside the option |
| Textarea character-count ring (code debt) | `ProgressCircle` (16 px, thickness 15), red over a soft limit |
