# TurboPulse — Safety & restore contract

## Absolute rules

1. **Not a cleaner** — never delete user documents, projects, patient data, or media libraries.  
2. **Restore by default** — session optimizations reverse when Focus ends or the app closes.  
3. **Persist only on opt-in** — e.g. “Desativar na inicialização (permanente)”.  
4. **Never suggest killing** core Windows / security agents as a default action.  
5. **Crash-safe** — if TurboPulse dies while Focus is active, next launch offers restore from snapshot.

## Protect list (global, non-exhaustive planning)

Do not target by default:

- `System`, `csrss`, `wininit`, `services`, `lsass`, `smss`  
- Windows Defender / security center processes  
- Display / audio / input stacks required for session  
- The TurboPulse process tree itself  

Profile protect lists **add** to this global list (IDE, Revit, clinic software, NLE, etc.).

## Action severity

| Level | Examples | UX |
|-------|----------|----|
| Soft | Defer updater, pause sync | One click in Focus |
| Medium | End user app process | Confirm if not in recipe |
| Hard | Disable startup permanently | Explicit opt-in + undo path |
| Forbidden | Kill security / critical OS | Hidden / blocked |

## Session vs persistent

| Change type | On Focus OFF / app close |
|-------------|--------------------------|
| Session pause | Resume / relaunch if policy says so |
| Session end process | Offer relaunch for known apps; else leave stopped with log |
| Persistent startup disable | Remains until user re-enables in TurboPulse or Windows |

## Odontologia / high-trust profiles

- Prefer Soft actions  
- Copy must state we do not touch patient records  
- Default Focus recipe is allowlist-based (keep clinic stack)

## Logging

Keep a local session log:

- What was done  
- Why (insight / recipe)  
- Reversed or not  

No cloud telemetry in MVP.
