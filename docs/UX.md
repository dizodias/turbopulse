# TurboPulse — UX / UI

## Principle

**Extremely user-friendly.** The UI must feel calmer than the machine it optimizes.

If a “usuário comum” cannot complete Analyze → Focus Mode without reading a manual, the UX failed.

## Design north stars

1. **One job per screen** — do not dump process tables on first paint  
2. **Plain language first** — jargon behind “Detalhes”  
3. **Session honesty** — always show whether Focus Mode is ON and what will happen on close  
4. **Reversible by default** — destructive/persistent actions require explicit confirm  
5. **Profile as lens** — home content changes with profession; Advanced always available  
6. **Same ritual as TurboSpace** — Analyze → Act, portable, premium, not adware

## Information architecture (MVP)

```
[Splash]
   ↓
[Perfil] —— detectar / escolher / híbrido
   ↓
[Home]
   ├─ Status da sessão (Focus ON/OFF + o que acontece ao fechar)
   ├─ Métricas resumidas (RAM, processos em background, boot hint)
   ├─ CTA primário: Analisar  |  Focus Mode
   └─ Lista curta de insights (3–7 cards)
   ↓
[Insight detail] → ações seguras
   ↓
[Processos / Startup] (avançado, filtrado por perfil)
   ↓
[Ao fechar] → restore checklist (automático, com resumo)
```

## Focus Mode lifecycle (critical UX)

| Moment | User sees | System does |
|--------|-----------|-------------|
| Idle | “Focus Mode desligado” | No session locks |
| Activate | “Modo ativo — otimizações de sessão” | Apply pause/defer rules for profile |
| While open | Persistent status chip + pulse indicator | Maintain session state; refresh metrics |
| Deactivate (in-app) | Confirmation of restore | Release session locks |
| Close app | Short exit summary (optional toast/modal once) | **Restore by default** |

### Close behavior copy (must be visible before first Focus)

- **Padrão:** “Ao fechar o TurboPulse, os processos pausados voltam e as travas de desempenho são liberadas.”
- **Persistente (opt-in):** “Manter desativado na inicialização” only on items the user marked as permanent.

Never imply that Focus Mode permanently “fixes” Windows unless the user opted in.

## Profile-aware UI

| Element | Adapts? |
|---------|---------|
| Home headline / Focus Mode label | Yes (e.g. Modo Timeline vs Modo Atendimento) |
| Insight cards order & wording | Yes |
| Default Advanced filters | Yes |
| Safety tone (odontologia = more conservative) | Yes |
| Escape hatch “Ver tudo” | Always present |

### Focus / Turbo labels by profile

| Profile | Label |
|---------|-------|
| Usuário comum | Modo Leve |
| Gamer | Modo Desempenho |
| Desenvolvedor | Modo Código |
| Engenheiro Civil | Modo Projeto |
| Engenheiro Mecânico | Modo Projeto |
| Odontologia | Modo Atendimento |
| Designer Gráfico | Modo Criação |
| Editor de Vídeo | Modo Timeline |

### Usage mode toggle

| Mode | Primary CTA | Options |
|------|-------------|---------|
| Simples (Normal) | **Acelerar agora** | Poucas (nuvem, atualizações, conversas opcional) |
| Completo (Avançado) | **Aceleração total** | Várias (navegadores, sobreposições, indexação, LED, Docker…) |

### Process list

Home shows running apps with icon, RAM %, CPU %, GPU % (best-effort), and whether Turbo may pause them safely.

### Log window

**Log / Registro** opens a dedicated window with a live stream of optimization actions.

## Visual direction

- **Liquid glass** claro: painéis translúcidos, `backdrop-filter`, borda fina, orbes coloridos pela cor do perfil  
- Tipografia: stack Apple (`-apple-system`, `SF Pro Display/Text`, fallbacks system) — sem redistribuir arquivos SF Pro  
- Ícones SVG por perfil (não emoji)  
- Evitar estética de “limpador adware” (medidores falsos, vermelho de susto, spam de emoji)  
- Motion: pulse suave quando a aceleração está ligada; transições calmas  

Tokens e ADR tipográfica: `docs/planning/DECISIONS.md` (ADR-010).

## Interaction rules

- Primary CTA max **two** on Home: **Analisar PC** and **Acelerar agora**  
- Modo Simples = poucos cliques; Completo = tabela e mais opções  
- Dangerous actions behind confirm with consequence text  
- Empty/error states in human PT-BR  
- i18n from day one: PT-BR + EN  

## Accessibility & trust

- Keyboard-reachable primary actions  
- High-contrast status for boost ON  
- No silent background changes after close  
- Registro em janela dedicada (“o que foi otimizado”)

