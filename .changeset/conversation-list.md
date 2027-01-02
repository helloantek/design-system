---
'@helloantek/ds-core': minor
'@helloantek/ds-css': minor
'@helloantek/ds-react': minor
'@helloantek/ds-angular': minor
---

Conversation List (Patterns/Conversation List): the chat history beside a conversation. Pinned chats first, then chats by day; the open chat is raised. On hover or focus a row offers Pin, Rename (Enter saves, Esc cancels) and Delete, which offers Undo for 5 seconds before the chat goes; a new chat shows a spinner until it is named; the search filters as you type and marks the match. React `ConversationList`, Angular `<nav dsConversationList>`; `conversationGroups`, `conversationMatches`, `titlePieces` and `undoSecondsLeft` in ds-core. Angular's Remix icons add chat-new, pushpin and unpin.
