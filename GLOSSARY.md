# Glossary

**Note**: a title, a body and a color, owned by one user. The Note store (`notesFor` in `lib/notes.js`) enforces every Note rule.

**Trash**: Notes with `isDeleted: true`. They can be restored or deleted forever.

**Category**: a color the user has named. The default color (yellow) is never a Category; uncategorized notes wear it. The rules live in `lib/category-rules.js`. The server enforces them through `categoriesFor` in `lib/categories.js`, and the client uses the same rules to warn early (`CategoriesProvider`). In storage a Category is still saved as `colorLabels` / `colorOrder` on the user ("color prefs").

**Color view**: `/notes?color=<key>`, which shows only that color's Notes. Code reads it only through `hooks/useColorView.js`.

**Note list**: one page's Notes plus the actions on them and the bulk selection (`useNotes` in `lib/note-client.js`). `NoteListView` draws it. The page whose list is registered with `useNoteSaves` receives the editor's saves.
