# TurboPulse — Architecture (planned)

Status: implementation started (dev via `npm start`; portable `.exe` not required yet).

## Goals of the architecture

- Mirror TurboSpace delivery model (Electron portable, local API, simple UI)  
- Session state machine for Focus Mode + restore-on-close  
- Profile-driven policy layer (data, not hard-coded UI sprawl)  
- Safe Windows integration via PowerShell / WMI / Win32 where needed

## Proposed stack

| Layer | Technology | Notes |
|-------|------------|-------|
| Shell | Electron | Portable `.exe` via electron-builder |
| Runtime | Node.js (ESM) | Orchestration + local API |
| UI | HTML + CSS + Tailwind (CDN or build) | Keep first versions simple like TurboSpace |
| i18n | JS dictionaries PT-BR / EN | Parity with TurboSpace |
| System probes | PowerShell / WMI / `tasklist` / Win32 | Processes, startup, memory |
| Persistence | JSON in userData | Profile, preferences, last session log |
| Packaging | electron-builder portable | Admin elevation when required |

## Suggested folder layout (when coding starts)

```
TurboPulse/
├── electron/           # main + preload
├── server/             # local HTTP API (optional headless)
├── core/
│   ├── analyze/        # boot, processes, startup collectors
│   ├── focus/          # session apply / restore
│   ├── profiles/       # profile definitions + detection
│   ├── safety/         # allow/deny lists, critical PIDs
│   └── metrics/        # RAM, process pressure, before/after
├── public/             # UI
├── docs/               # product docs (already present)
└── package.json
```

Exact names may shift; keep **core/focus** and **core/safety** as first-class modules.

## Session state machine

```
IDLE
  → ANALYZING
  → READY
  → FOCUS_ACTIVE  (session locks applied; snapshot stored)
  → RESTORING     (on Focus off or app quit)
  → IDLE
```

### Snapshot contract

Before applying Focus Mode, persist a **SessionSnapshot**:

- Processes paused / suspended / ended (with restart intent)  
- Startup changes marked as session-only vs persistent  
- Timestamp + profile id  
- Metrics before

On restore:

- Reverse session-only actions in reverse order  
- Leave persistent opt-ins untouched  
- Write SessionLog for “O que fizemos nesta sessão”

## Local API

MVP uses **Electron IPC** (`electron/preload.js` → `core/*`). See ADR-005.

HTTP loopback (optional, post-MVP) should avoid TurboSpace port `3860` (leaning `3861`):

- `GET /health`
- `GET /analyze`
- `GET /metrics`
- `POST /focus/start`
- `POST /focus/stop`
- `GET /session`
- `GET /profiles`

## Privilege model

| Action | Elevation |
|--------|-----------|
| List user processes / basic metrics | Usually no |
| Some startup locations / services | May need admin |
| Focus Mode mild (user-level apps) | Prefer no admin |
| Service-level pauses | Admin + explicit UX |

Request elevation lazily with clear reason copy.

## Integration with TurboSpace (future)

- Deep link / local API handoff later  
- Do not couple codebases in MVP  
- Shared brand and UX ritual only for now

## Risks to design for early

- Processes that refuse to die / respawn (need “deferred” strategy)  
- Antivirus false positives on portable Electron  
- Partial restore if crash mid-Focus → recover snapshot on next launch  
- Over-killing → protectlists per profile + global OS protectlist
