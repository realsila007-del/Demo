# Creator Studio — AI Video Pre-production

[![Quality checks](https://github.com/realsila007-del/Demo/actions/workflows/quality.yml/badge.svg)](https://github.com/realsila007-del/Demo/actions/workflows/quality.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![No dependencies](https://img.shields.io/badge/dependencies-none-brightgreen.svg)](#run-locally)

**Creator Studio is a free, local-first pre-production workspace for creators who use AI video tools.** It turns a raw idea into an editable shot list, timed storyboard, continuity brief, voice-over draft, and structured production prompt.

> It is a planning tool, not a video renderer. It does not claim to generate MP4 files or call an AI model.

## Why it exists

AI video workflows often fail before rendering: the story is vague, shot timing is inconsistent, characters drift between clips, and camera or audio direction is missing. Creator Studio helps creators organize those decisions before opening their preferred generation tool.

## Features

- **Structured production brief** — story intent, format, target runtime, visual style, audio, voice-over, and negative constraints.
- **Editable storyboard** — create, remove, duplicate, and reorder scenes; edit action and camera direction.
- **Runtime-aware timeline** — distributes the selected runtime across scenes and shows the actual total as scene timings change.
- **Continuity lock** — record recurring character, costume, prop, environment, and visual identity details.
- **Quality gate** — checks for missing creative direction before production.
- **Reusable starting templates** — cinematic story, product spot, suspense, documentary, and animal story.
- **Portable project files** — import/export JSON and export a Markdown production brief or TXT prompt.
- **Voice-over workspace** — keep and export narration separately.
- **Local-first privacy** — project data stays in browser storage unless the user exports it.
- **Responsive and dependency-free** — plain HTML, CSS, and JavaScript; no build process, account, API key, analytics, or remote runtime.

## Quick start

No installation or build step is needed.

1. Clone or download this repository.
2. Open `index.html` in a modern browser.

Or run a local static server:

~~~bash
python -m http.server 8000
~~~

Then open http://localhost:8000.

## Development and tests

Requires Node.js 20 or newer. The application itself does not require Node.js; Node is only used for checks.

~~~bash
npm run check
npm test
~~~

The automated tests cover runtime allocation, storyboard creation, prompt contents, invalid input handling, legacy project import, quality checks, and application wiring.

## Project structure

- `index.html` — accessible application structure and controls.
- `styles.css` — responsive visual system and timeline.
- `core.js` — pure, testable project, timing, prompt, and validation logic.
- `app.js` — browser interactions, persistence, imports, and exports.
- `tests/project.test.js` — Node.js test suite.
- `.github/workflows/quality.yml` — CI checks on pushes and pull requests.
- `docs/ROADMAP.md` — shipped features and planned development.
- `docs/ARCHITECTURE.md` — application structure and trust boundaries.
- `CHANGELOG.md` — version history.
- `CONTRIBUTING.md` — contribution workflow.
- `CODE_OF_CONDUCT.md` — community standards.
- `SECURITY.md` — responsible vulnerability reporting.

## Privacy and security

Creator Studio does not send project data to a server. It stores the current project in the browser's local storage on the device being used. JSON export is user-initiated. Imported JSON is size-limited and normalized before it is applied. Do not store passwords, private keys, or sensitive personal information in project fields.

## Limitations

- It creates text-based planning materials; it does not render video or audio.
- It does not connect to third-party AI providers.
- Generated prompts are creative starting points, not a guarantee that a separate video model will follow every instruction.
- Local browser storage is not a cloud backup. Export your project JSON if you need to move or preserve it.

## Contributing

Issues, accessibility improvements, translations, documentation, test cases, and focused features are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) and check the [roadmap](docs/ROADMAP.md) before opening a pull request.

## License

MIT — see [LICENSE](LICENSE).
