---
'@helloantek/ds-core': minor
'@helloantek/ds-css': minor
'@helloantek/ds-react': minor
'@helloantek/ds-angular': minor
---

Comments Panel (Patterns/Comments Panel): a sidebar of comments next to a document, with tabs for all, questions and edits (the count says how many edits wait). An /edit comment can be run by the assistant, shows that it is running and then what it changed, with Undo; resolved comments fade back, and a composer sits at the bottom. React `CommentsPanel`, Angular `<section dsCommentsPanel>`; `commentsInTab`, `editsWaiting` and `parseEditCommand` in ds-core.
