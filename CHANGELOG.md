# Changelog — TurboPulse

Todas as versões relevantes do produto. A versão canônica está em `package.json`.

## 0.3.2 — 2026-07-31

### Correção de UI (paridade TurboSpace)
- Janela **sem frame nativo** e **sem menu** File/Edit/View — titlebar customizado com logo + TurboPulse + min/max/close.
- Rodapé do onboarding e da Home **inteiriço** (full-bleed, sem vão na base).
- Splash de **5s** com barra de progresso e mensagens rotativas no estilo TurboSpace.

## 0.3.1 — 2026-07-31


### Correção de UI
- Rodapé do onboarding: **Continuar** centralizado; versão + marca abaixo (sem vão lateral estranho).
- Card **Minhas especificações** (CPU, memória, GPU, armazenamento) no estilo TurboSpace.
- Rodapé da Home com specs + link dizodias.com.
- Seleção de texto desativada em todo o app.

### Empacotamento
- Script `npm run dist` gera `dist/TurboPulse-Portatil.exe` (portable x64).

## 0.3.0 — 2026-07-31

### Visual e usabilidade
- Visual **liquid glass** claro (painéis translúcidos, blur, orbes da cor do perfil).
- Tipografia da família Apple via system stack (`SF Pro` / `-apple-system` / `Segoe UI Variable`) — sem embutir binários SF Pro.
- Ícones SVG por perfil no onboarding e no topbar.
- Modo **Simples**: top 5 programas em cards; modo **Completo**: tabela + detalhes.
- Vocabulário PT-BR nativo (Acelerar agora, Registro, cópia na nuvem, etc.).

## 0.2.0 — 2026-07-31

### Novidades
- Perfil **Gamer** (Modo Desempenho / FPS) — prioriza ganho de frames na sessão.
- Modos de uso **Normal** e **Avançado** (toggle) com opções e Turbo distintos.
- Lista de processos em execução com ícone, RAM, CPU, GPU (best-effort) e indicação do que é seguro pausar.
- Tema de cor por perfil aplicado ao app inteiro.
- Botão **Log** abre janela dedicada com log ao vivo das otimizações.
- Versionamento explícito (`package.json` + CHANGELOG), no espírito do gerador-apk.
- Descrições de perfil mais claras no onboarding.

### Segurança
- Protect list global permanece; perfil só adiciona proteções.

## 0.1.0 — 2026-07-31

- Preview inicial: Electron, perfis, Analisar, Focus Mode, restore ao fechar, i18n PT-BR/EN.
