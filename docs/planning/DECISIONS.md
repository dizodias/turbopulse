# Architecture / product decision log

Registre decisões importantes aqui (ADR leve).

## ADR-001 — Session-scoped Focus Mode

- **Status:** Accepted  
- **Context:** Usuário quer otimizar o PC enquanto o TurboPulse está aberto, sem “prender” a máquina para sempre.  
- **Decision:** Focus Mode é de sessão; restore/release no close por padrão; persistência só com opt-in.  
- **Consequences:** Precisa de SessionSnapshot + restore confiável + recovery pós-crash.

## ADR-002 — Not a cleaner

- **Status:** Accepted  
- **Context:** TurboSpace já cobre limpeza de disco; misturar confunde marca e risco.  
- **Decision:** TurboPulse não apaga arquivos de usuário nem oferece free-space cleaning.  
- **Consequences:** Insights e ações só sobre processos, startup e modo foco.

## ADR-003 — Profile-adaptive UX

- **Status:** Accepted  
- **Context:** Públicos distintos (dev, engenharia, clínica, criativo, comum).  
- **Decision:** Sete perfis v1 alteram radar, copy e regras de Focus.  
- **Consequences:** Policies declarativas; UI com escape hatch “Ver tudo”.

## ADR-004 — Stack parity with TurboSpace

- **Status:** Accepted  
- **Context:** Velocidade de entrega e coerência de marca.  
- **Decision:** Electron + Node (ESM) + HTML/CSS + i18n PT-BR/EN. Packaging portátil fica para Phase 4.  
- **Consequences:** Dev via `npm start`; sem acoplamento ao código do TurboSpace.

## ADR-005 — IPC first, local HTTP later

- **Status:** Accepted  
- **Context:** ROADMAP sugeria porta 3861 (≠ 3860 TurboSpace).  
- **Decision:** MVP usa IPC Electron (`preload` → `core/*`). API HTTP loopback opcional fica pós-MVP se precisar headless.  
- **Consequences:** Menos superfície de rede; mesmo contrato mental (`analyze`, `focus/start|stop`, `session`).

## ADR-006 — Soft-end + session release (Focus apply)

- **Status:** Accepted  
- **Context:** Pause vs kill vs ask estava em aberto.  
- **Decision:** Focus/Turbo aplica soft-end em processos do radar/pausePatterns (com protect list); ao fechar, libera travas e registra log. Não força relaunch de apps desconhecidos no MVP.  
- **Consequences:** UX previsível; opções Normal/Avançado controlam agressividade.

## ADR-007 — Usage modes Normal / Avançado

- **Status:** Accepted  
- **Context:** Usuário comum quer poucos cliques; power users querem controle.  
- **Decision:** Toggle Normal (poucas opções + TURBO) vs Avançado (mais toggles + TURBO+ mais forte).  
- **Consequences:** Mesma sessão/restore; caps e padrões de pause diferem.

## ADR-008 — Perfil Gamer (Modo FPS)

- **Status:** Accepted  
- **Context:** Demanda de ganho de FPS em sessão.  
- **Decision:** Perfil Gamer com accent crimson; Turbo foca overlays/browsers/sync; protege launchers/Steam/OBS.  
- **Consequences:** Copy e defaults orientados a frames, não a “limpeza”.

## ADR-009 — Versioning from package.json

- **Status:** Accepted  
- **Context:** Paridade com gerador-apk (`APP_VERSION` + CHANGELOG).  
- **Decision:** `package.json` é fonte da versão; UI e título mostram `vX.Y.Z`; mudanças relevantes vão no `CHANGELOG.md`.  
- **Consequences:** Bump de versão acompanha releases de preview.

## ADR-010 — Liquid glass + Apple system fonts

- **Status:** Accepted  
- **Context:** UI anterior pouco intuitiva; pedido de visual liquid glass Apple e fontes da família Apple.  
- **Decision:** Tema claro translúcido (`backdrop-filter`, orbes por perfil). Tipografia via stack `-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Segoe UI Variable", system-ui` **sem embutir** arquivos SF Pro (licença). Labels PT-BR nativos (Acelerar agora, Registro, etc.).  
- **Consequences:** No Windows usa Segoe UI Variable/system; no macOS usa SF. Visual alinhado a Settings/Control Center, não a “pro-tool dark”.
