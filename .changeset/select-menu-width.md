---
'@helloantek/ds-css': patch
'@helloantek/ds-react': patch
'@helloantek/ds-angular': patch
---

Select (and Combobox) menu: at least as wide as the field and wider when an option label needs it, up to `--select-menu-max-width` (320 px), so a short field no longer cuts names and emails or scrolls sideways (Email Draft's recipients). Option descriptions wrap at the width the labels give and never widen the menu. The menu starts at the field's start edge, so it lines up in right-to-left text too. Popups are placed again when their width changes while open, so a Combobox list that narrows or widens as it filters stays under its field and inside the window.
