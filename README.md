# AI Video Creator Toolkit

A lightweight, browser-based toolkit that turns a video idea into a structured short-form video prompt and scene plan. The interface is currently in Uzbek and supports prompt output in Uzbek, English, and Russian.

## Features

- Prompt builder for Instagram Reels, TikTok, and YouTube Shorts
- 15, 30, 45, and 60-second video formats
- Configurable scene count and visual style
- Extra creative requirements
- Copy generated prompt and download it as a text file
- Responsive dark interface; no account or API key required

## Run locally

No build tools or dependencies are required.

1. Clone or download this repository.
2. Open `index.html` in a modern browser.

Or run `python -m http.server 8000` and open `http://localhost:8000`.

## How it works

Prompt generation runs entirely in the browser. The project creates text prompts and a scene outline; it does **not** render MP4 video or send data to an AI provider.

## Roadmap

- [ ] Editable scene-by-scene breakdown
- [ ] Voice-over script generation
- [ ] Recurring-character and visual-consistency presets
- [ ] TXT and JSON export
- [ ] English and Russian interface translations
- [ ] Automated accessibility and HTML checks

## Contributing

Issues and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT. See [LICENSE](LICENSE).
