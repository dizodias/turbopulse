# AGENTS.md — TurboPulse

Instructions for AI coding agents working in this repository.

## Project status

This repo has a **usable Electron preview** (`npm start`). Docs remain source of truth — update them when behavior changes.

## Product in one paragraph

TurboPulse is a **session-scoped Windows performance controller** (Electron, portable).  
It analyzes processes/startup noise, adapts to **user profiles**, and applies **Focus Mode while the app is open**.  
On close, it **restores / releases performance locks by default**.  
It is **not** a disk cleaner and must not delete user files.

## Suite

- **TurboSpace** — reclaim disk space  
- **TurboPulse** — reclaim speed & focus  

Do not merge cleaner features into TurboPulse.

## Read first

1. `docs/PRODUCT.md`  
2. `docs/UX.md`  
3. `docs/SAFETY.md`  
4. `docs/PROFILES.md`  
5. `docs/MVP.md`  
6. `.cursor/rules/*`

## Non-negotiables

- Restore-on-close is the default for session optimizations  
- Persistent changes require explicit opt-in  
- Profile changes UX copy, suggestion priority, and accent color (incl. Gamer / Modo FPS)  
- Usage modes Normal vs Avançado with TURBO / TURBO+  

- UX must stay extremely user-friendly  
- Global protect list for critical OS / security processes  
- PT-BR + EN strings for user-facing UI  

## When implementing code later

- Follow `docs/ARCHITECTURE.md` layout unless there is a documented reason to diverge  
- Put Focus apply/restore in a dedicated module with tests/manual scripts  
- Never ship “kill all” style actions  
- Prefer clarity over cleverness in UI  

## Language

- Docs may be EN or PT-BR; user communication often PT-BR  
- Code identifiers in English  
- User-facing strings via i18n dictionaries  

## Brand

Dizodias Digital Engineering — https://dizodias.com  
Product name: **TurboPulse** (Turbo Suite)
