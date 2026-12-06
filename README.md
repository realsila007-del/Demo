# Creator Studio — AI Video Creator Toolkit

A free, open-source, local-first workspace for planning short-form AI videos. Turn an idea into a structured production prompt, editable shot list, and voice-over script.

## Features

- Prompt generation for Instagram Reels, TikTok, and YouTube formats.
- Configurable duration, aspect ratio, language, and visual style.
- Editable scene-by-scene storyboard with camera directions.
- Character-continuity notes for recurring subjects.
- Voice-over script field and separate TXT export.
- Copy-ready production prompt and TXT download.
- Export the complete project as JSON.
- Automatic local saving in the browser.
- Responsive interface with no framework, build step, account, API key, or analytics.

## Run locally

No installation or build process is needed.

1. Clone or download this repository.
2. Open index.html in a modern browser.

Alternatively, run a local static server:

~~~bash
python -m http.server 8000
~~~

Open http://localhost:8000.

## Project structure

- index.html — application structure.
- styles.css — responsive visual design.
- app.js — prompt generation, scene editing, local persistence, and exports.
- docs/ROADMAP.md — public roadmap.
- CONTRIBUTING.md — contribution workflow.
- CODE_OF_CONDUCT.md — community standards.
- SECURITY.md — responsible vulnerability reporting.
- LICENSE — MIT license.

## Privacy

The application runs in the browser. It does not send prompts to an AI provider or upload project data. Project state is saved in local storage on the current device. Use the JSON export to keep a backup. Do not store passwords, private keys, or sensitive personal information in project fields.

## Important limitation

Creator Studio generates text prompts and planning documents. It does not generate or render video files, and it does not call external AI services.

## Contributing

Bug reports, accessibility improvements, translations, documentation, and focused features are welcome. Please read CONTRIBUTING.md before opening a pull request. See docs/ROADMAP.md for planned work.

## License

MIT. See LICENSE.
