---
"@helloantek/ds-css": patch
"@helloantek/ds-react": patch
"@helloantek/ds-angular": patch
---

Select and Combobox in a native form: an empty required Select now stops the submit (and the Select takes the focus), a required Combobox with typed text that matches no option stops it too ("Choose an option from the list."), and a Select without a `name` goes back to its first value when its form is reset.
