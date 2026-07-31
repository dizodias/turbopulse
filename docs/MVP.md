# TurboPulse — MVP v1

## Goal

Ship a portable Windows app where a user can pick a profile, analyze noise, turn on Focus Mode for the session, see measurable relief, and **get a clean restore on close**.

## In scope

- [x] Electron shell + splash + main window (`npm start`; portable `.exe` later)  
- [x] Profile onboarding (8 profiles incl. Gamer) + remember last choice  
- [x] Usage modes Normal / Avançado + TURBO / TURBO+  
- [x] Process list with icon + RAM/CPU/GPU + safety badge  
- [x] Profile accent theme  
- [x] Live Log window  
- [x] Versioning via package.json + CHANGELOG  
- [x] Analyze: top processes by RAM, startup entries (best-effort)  
- [x] Insights cards (3–7), filtered/sorted by profile  
- [x] Focus Mode session apply + status chip  
- [x] Restore on Focus OFF and on app quit (default)  
- [x] Snapshot recovery if previous run crashed mid-Focus  
- [x] Before/after metrics: RAM used, background process count  
- [x] Session activity log (“O que fizemos”)  
- [x] i18n PT-BR + EN  
- [x] Safety protect list (global)  
- [x] Docs remain source of truth for product behavior  

## Out of scope (MVP)

- Disk cleaning / file deletion  
- Always-on tray resident  
- Cloud sync / accounts  
- Hybrid profiles  
- Deep TurboSpace integration  
- Service-level orchestration beyond simple cases  
- Auto-tune without user consent  

## Acceptance criteria

1. **Us friendly:** first-time user enables Focus Mode in under 2 minutes without docs.  
2. **Session honesty:** UI states clearly what happens on close.  
3. **Restore:** with Focus active, close app → session locks released (verified manually).  
4. **Safety:** cannot one-click kill items on global protect list.  
5. **Profile lens:** switching profile changes insight order/labels.  
6. **Portable:** single `.exe` runs on clean Windows 10/11 x64.  

## Manual test script (MVP)

1. Fresh machine / VM → open app → choose Usuário comum → Analyze  
2. Enable Modo Leve → confirm RAM/process pressure drops or noise reduces  
3. Close app → confirm paused items return / locks gone  
4. Reopen → choose Desenvolvedor → Analyze → Focus with Docker toggle exercised  
5. Kill app via Task Manager mid-Focus → reopen → restore prompt works  
6. Language toggle PT/EN on main strings  

## Definition of done (planning → build)

MVP is done when acceptance criteria pass and README status moves from “planning” to “usable preview”.
