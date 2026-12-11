# Trying components before they ship

Every component starts on a branch and reaches the design system only when its pull request is merged. Until then anyone can try it in a **preview**: a Storybook built from that branch.

| Where | What it is |
|---|---|
| `https://helloantek.github.io/design-system/` | List of all previews, grouped by the kind in the branch name ([branches.md](branches.md)): new components, fixes, tokens, tooling, docs |
| `https://helloantek.github.io/design-system/main/` | `main`: what the design system ships |
| `https://helloantek.github.io/design-system/<branch>/` | One branch (`claude/component/tag-input` → `claude-component-tag-input/`); the pull request links it in a comment |

The sidebar title says which build you are looking at (`helloantek DS · preview · <branch>`).

## What to try

- **Components/…**: each component's Playground (change props in the Controls panel), every Figma variant and state, sizes and brands.
- **Components/… → Docs**: one page per component with its description, props and every story; **Show code** under a story gives its React code (a Playground's code follows its controls).
- **HTML panel** (next to Controls, on any story): the markup the story renders, with the `ds-*` classes, for Vue, Svelte, Angular or plain HTML. It follows controls and clicks (open a menu and its items appear); SVG contents are folded unless **SVG in full** is ticked; **Copy** copies it.
- **React | Angular** (toolbar): one component tree for both adapters. Angular shows the current story or Docs page from the Angular build (the same names, args and markup) and switches the tree to the components Angular has (Button, Badge, Input, Checkbox, Select, Tooltip, Dialog: the ADR 0002 pilot); a component Angular does not have yet greys the switch out. The choice is remembered. **Input → Forms (Angular)** shows Input, Checkbox and Select bound with Signal Forms, Reactive Forms and ngModel (in Angular).
- **Playground/Form**: a sign-up form in a Card, built only from design-system fields (Input, Input OTP, Date Picker, Select, Combobox, Textarea, Radio, Switch, Slider, Checkbox) composed with Field, Field Group, Field Set and Field Separator, with a Tooltip, an error Alert and a toast. Tab through it, submit it empty to see errors, fill it and check the submitted data, reset it, switch brand and scheme in the toolbar.
- **Playground/Workspace**: a workspace app shell: Sidebar (collapse it to the icon rail with the panel button, open the Orbit app project's sub pages, the workspace switcher in the footer), Breadcrumb, Command (the Search item or ⌘K opens a palette of pages and members), Table (members in the card layout) with Pagination, Usage Bar (open Reports: storage by project; hover or Tab to a segment for its tooltip), Chart (on Reports: hover the weekly activity bars or focus them and use the arrow keys; members by role as a donut), Carousel (open Home: What's new, with Previous / Next, dots and the arrow keys), Bubble, Message, Message Scroller and Attachment (open Inbox: a conversation with avatars, the sender and a badge, grouped messages, reactions, a read receipt, Show more, a shared PDF with its File Icon and a download button, the assistant's steps in an AI Trace (open Checked calendars, and Edited the invite for a Diff) and a typing line; scroll up for yesterday, use the jump-to-latest button, type a reply in the AI Chat Composer (Enter sends, the dictate button fills in a reply) to see it settle near the top), Avatar, Badge, Kbd and toasts. Make the window narrow to see the sidebar start collapsed and open over the page.
- **Playground/Team**: a team settings page with everything that is not a field: Navigation Menu (the workspace bar, with a Projects panel), Breadcrumb (switch team), Menubar (members, view options and export), Command (a ⌘K palette of members and actions), Card, Avatar and Avatar Group, Badge, Button Group, Separator, Spinner, Kbd, Progress and Progress circle, Aspect Ratio, Empty, Input with Input Group Dropdown, Dropdown Menu, Context Menu (right-click a member), Tooltip, Alert, Alert Dialog (remove a member), Dialog (team settings), Sheet (the activity log, with Pagination), Drawer (add seats), Hover Card (the workspace owner), Toggle (compact list), Toggle Group (sort by), Tabs (seats and storage usage, with a storage Table), Popover (the invite link), Calendar (the offsite date), Collapsible (recent activity), Accordion (workspace questions), Item (workspace settings links), Marker and toasts.
- **Playground/Remix and lucide**: the same components (Button, Input, Tabs, Dropdown Menu, AI Trace) with a Remix icon and a lucide one side by side, and lucide's line at 16 to 32 px: 1.25 px at every size, or what `--icon-stroke-width` sets.

Each new component is added to one of them on its own branch ([playbook.md](playbook.md)); when a stage of the plan closes, both stories are checked to hold every component of that stage.
- The **Accessibility** panel runs axe on the current story.

Review checklist for designers and product:
1. The component looks like Figma in every brand and in dark mode (toolbar).
2. Keyboard works: Tab reaches it, the expected keys operate it, focus is always visible.
3. Texts, errors and empty states read well with real content (edit them in Controls).
4. Leave feedback on the pull request.

## How it works

`.github/workflows/preview.yml` builds Storybook on every push and `tools/storybook-preview.mjs` puts it in a folder of the `gh-pages` branch, which GitHub Pages serves. Merging or closing the pull request removes its preview, and so does deleting the branch: merged branches are kept, and their previews used to pile up until the site passed GitHub Pages' 1 GB limit and deploys timed out (December 2026). Previews of forks are not built.

After a push, a tab that was already open may show the previous build for up to 10 minutes (GitHub Pages lets browsers cache files that long). Each publish keeps the previous build's `assets/`, so that old version still loads instead of failing with "Failed to fetch dynamically imported module". To see the new build at once, open the preview in a private window or clear the site's data for `helloantek.github.io`.

**One-time setup** (repository admin), after the workflow has run once and created the `gh-pages` branch: Settings → Pages → Build and deployment → Source: *Deploy from a branch* → Branch: `gh-pages`, folder `/ (root)` → Save.

Previews are public, like the repository.
