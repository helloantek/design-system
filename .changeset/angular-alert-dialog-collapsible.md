---
'@helloantek/ds-angular': minor
---

Alert Dialog and Collapsible for Angular, with the same markup and behaviour as ds-react. `<ds-alert-dialog>` (`[(open)]`, `size`, `variant`, `title`, `titleAs`, `description`) is a native modal `<dialog role="alertdialog">`: `dsAlertDialogTrigger` opens it, focus starts on the button marked `dsAlertDialogCancel`, `dsAlertDialogAction` closes it after its own `(click)` unless that calls `event.preventDefault()`, an icon marked `dsAlertDialogMedia` goes on the tile, Escape closes it and focus goes back; the backdrop does not close it. `<div dsCollapsible>` (`[(open)]`, `disabled`) with `<button dsCollapsibleTrigger>` (label and chevron, `showChevron`) or `dsCollapsibleToggle` on any button, and `<div dsCollapsibleContent>` (`contentStyle`, `contentClass`, `keepMounted`) is a disclosure whose content animates open and closed.
