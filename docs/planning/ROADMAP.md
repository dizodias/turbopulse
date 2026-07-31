# TurboPulse — Roadmap

## Phase 0 — Planning

- Product, UX, profiles, safety, architecture docs  
- Cursor rules + AGENTS.md  
- Align naming and session model  

**Exit:** stakeholders agree on Focus Mode restore-by-default + profile list. ✅

## Phase 1 — Skeleton ✅ (usable preview)

- Electron app shell, splash, i18n PT-BR/EN  
- Local metrics probe (RAM, process list)  
- Profile selection UI  

## Phase 2 — Analyze + Insights ✅ (v0)

- Collectors for processes + startup  
- Profile policy modules (`core/profiles`)  
- Insight cards engine  

## Phase 3 — Focus Mode + Restore ✅ (v0)

- SessionSnapshot  
- Apply / restore pipeline  
- Close-hook restore  
- Crash recovery  

## Phase 4 — Polish MVP (current)

- Copy, empty states, confirms  
- Portable build (when requested — not blocking local `npm start`)  
- Manual test script from MVP.md  

## Phase 5 — Post-MVP

- Auto-detect profile  
- Hybrid profiles  
- Richer recipes per profession  
- Optional tray mode  
- TurboSpace cross-links  
- Stronger boot-time measurement  

## Open decisions

| Topic | Options | Default leaning |
|-------|---------|-----------------|
| Process pause vs kill | Suspend / Soft kill / Ask | Soft kill user apps + resume list |
| Docker in Dev Focus | Keep / Pause / Ask | Ask once, remember |
| Port | 3861 vs random | Avoid 3860 (TurboSpace) |
| UI framework | Plain HTML vs light React | Plain HTML first (parity TurboSpace) |
