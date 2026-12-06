# Architecture

Creator Studio is intentionally a small static web application.

## Runtime layers

- `index.html` provides semantic structure and form controls.
- `styles.css` contains presentation and responsive layout.
- `core.js` contains deterministic, side-effect-free project operations: runtime allocation, storyboard defaults, project normalization, prompt construction, and quality checks.
- `app.js` connects the core to browser events, local storage, clipboard, and user-triggered file exports/imports.

## Data flow

1. The creator edits project fields and storyboard scenes.
2. The browser app creates a plain JavaScript project object.
3. The core normalizes the project and builds a text production brief.
4. The user may copy or export the text, or export the full project as JSON.
5. The project is stored in local storage on the current browser profile.

## Trust boundaries

- There is no application server or network API in the runtime.
- Imported JSON is size-limited in the UI and normalized by the core before use.
- HTML inserted from project data is escaped before being rendered in editable scene cards.
- Browser storage is local to the current device/profile and is not a backup service.
- The generated prompt is text only; video generation happens in a separate tool chosen by the user.

## Testing strategy

The Node.js test suite targets deterministic core behavior and basic application wiring. It is not a substitute for manual browser testing or end-to-end accessibility testing. The CI workflow runs syntax checks and the test suite on pushes and pull requests to the default branch.
