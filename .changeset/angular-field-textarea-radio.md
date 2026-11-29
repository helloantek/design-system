---
'@helloantek/ds-angular': minor
---

Field, Textarea and Radio for Angular, with the React components' markup and behaviour. `<div dsField>` (label, description, error, Required, Helper, a `dsFieldAddon`, orientation, control, disabled) wires its control: `<ds-input>`, `<ds-select>` and `<ds-textarea>` take its id, description and state through the `DS_FIELD` token (React's `useField()`), and a native `<input>`, `<select>` or `<textarea>` marked `dsFieldControl` gets them as attributes; with it come `<ds-field-label>`, `<div dsFieldGroup>`, `<fieldset dsFieldSet>` and `<div dsFieldSeparator>`. `<ds-textarea>` grows with its text and has the character count with its Progress circle (`showCount` with `maxlength` or a soft `limit`). `<ds-radio>` draws the horizontal Field or a Choice Card (`card`); `<fieldset dsRadioGroup>` shares a name, its value and Invalid with its radios (`columns` for a grid). Textarea and the radio group take Signal Forms, Reactive Forms and `ngModel`.
