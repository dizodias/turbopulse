# TurboPulse

[![CI](https://github.com/dizodias/turbopulse/actions/workflows/ci.yml/badge.svg)](https://github.com/dizodias/turbopulse/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

> Session-scoped Windows performance controller — analyze boot & background noise, act safely, Focus Mode while the app is open.

**Author:** [Dizodias Digital Engineering](https://dizodias.com)  
**Suite:** Dizodias Turbo Suite — [TurboSpace](https://github.com/dizodias/turbospace) (disk) · **TurboPulse** (speed & focus)

[Português (Brasil)](README.pt-BR.md)

---

## What it is

TurboPulse is **not** a cleaner. It does not delete user files.

It helps the machine **breathe during a work session**:

1. **Analyze** — boot impact, heavy processes, startup noise  
2. **Insights** — plain-language findings by user profile  
3. **Act** — pause / end / defer safely  
4. **Focus Mode** — keep optimization **while TurboPulse is open**  
5. **On close** — restore previous process/startup state (default), or keep changes if the user chose to persist

## Features

- 8 user profiles (everyday, gaming, developer, civil/mechanical engineering, clinic, design, video) with theme + icons
- **Simple** / **Full** modes — fewer options vs. deeper control
- **Boost now** (session-scoped Focus); restore on close by default
- Process list with RAM / CPU / GPU (best-effort) and safe-to-pause hints
- Live session log window
- Custom frameless title bar (no native File/Edit menus)
- 5s splash with rotating load messages (TurboSpace-style)
- Hardware specs panel (CPU, memory, GPU, storage)
- Portable `.exe` (x64) — no install required
- UI i18n: PT-BR + EN

## Product pillars

| Pillar | Meaning |
|--------|---------|
| Session-scoped | Optimize for the open session; restore on exit by default |
| Profile-aware | UI and suggestions adapt to the selected profession |
| Safe by default | Never kill critical OS processes; confirm risky actions |
| Measurable | Before/after: RAM, background process count, boot-related signals |
| Portable | Electron portable `.exe`, same ritual as TurboSpace |

## Requirements

| Mode | Requirements |
|------|----------------|
| Development | Windows 10/11 (x64), [Node.js](https://nodejs.org/) 20+ |
| Portable | Windows 10/11 (x64) only — no Node.js install needed |

## Quick start (development)

```bash
npm install
npm start
```

DevTools (detached):

```bash
npm run dev
```

A ~5s splash appears, then onboarding (pick a profile) or Home if already configured.

## Portable build

```bash
npm run dist
```

Output: `dist/TurboPulse-Portatil.exe`

1. Run the executable.
2. Choose a profile → **Boost now** (session optimizations; restore on close).
3. Copy the `.exe` anywhere (USB drive, another PC) — it is self-contained.

## Project structure

```
TurboPulse/
├── build/           # Packaging icon (icon.png)
├── core/            # Profiles, safety, metrics, analyze, focus, prefs
├── electron/        # Main process + preload
├── public/          # UI (HTML/CSS/JS, i18n, logos, profile icons)
├── docs/            # Product, UX, safety, MVP, architecture
├── scripts/         # Postinstall helpers
├── package.json
├── CHANGELOG.md
└── README.md
```

| Piece | Path |
|-------|------|
| App window | `electron/main.js` |
| Preload / IPC bridge | `electron/preload.js` |
| UI | `public/index.html`, `public/app.js`, `public/styles.css` |
| Domain logic | `core/` |
| Packaging icons | `build/icon.png` |

## Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Run Electron app |
| `npm run dev` | Run with DevTools |
| `npm run dist` | Build portable Windows executable |
| `npm test` | Unit tests (Node test runner) |

## Tests

The safety layer is the part that must never be wrong, so it is the part under test: the global protect list (OS, security and self processes can never be targeted), profile protect lists, the opt-in rule for hard actions, profile integrity (no profile may pause a protected process) and insight ranking. CI runs the suite on Windows and Linux on every push.

```bash
npm test
```

## Documentation

| Doc | Purpose |
|-----|---------|
| [CHANGELOG.md](CHANGELOG.md) | Version history |
| [docs/PRODUCT.md](docs/PRODUCT.md) | Vision, positioning, non-goals |
| [docs/UX.md](docs/UX.md) | Usability, Focus Mode lifecycle, UI principles |
| [docs/PROFILES.md](docs/PROFILES.md) | User profiles and adaptation matrix |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Stack and modules |
| [docs/MVP.md](docs/MVP.md) | MVP scope and acceptance criteria |
| [docs/SAFETY.md](docs/SAFETY.md) | Process safety and restore contract |
| [docs/planning/ROADMAP.md](docs/planning/ROADMAP.md) | Phased roadmap |

## Status

**Usable preview v0.3.2** — see [CHANGELOG.md](CHANGELOG.md).

## License

[MIT](LICENSE) — © 2026 Lucas Geisler Dias
