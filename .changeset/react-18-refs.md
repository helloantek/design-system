---
"@helloantek/ds-react": patch
---

React 18: refs reach the components' elements again (the adapter declares React 18 and 19, but passed `ref` only as a React 19 prop), and DropdownMenu, ContextMenu and Popover give the focus back to a Button trigger. Components are wrapped in `forwardRef` through an internal `withRef`; their props are unchanged.
