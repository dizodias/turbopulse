# TurboPulse

[![CI](https://github.com/dizodias/turbopulse/actions/workflows/ci.yml/badge.svg)](https://github.com/dizodias/turbopulse/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

> Controlador de desempenho Windows com escopo de sessão — analisa boot e ruído em background, age com segurança, Focus Mode enquanto o app estiver aberto.

**Autoria:** [Dizodias Digital Engineering](https://dizodias.com)  
**Suite:** Dizodias Turbo Suite — [TurboSpace](https://github.com/dizodias/turbospace) (espaço) · **TurboPulse** (velocidade e foco)

[English](README.md)

---

## O que é

O TurboPulse **não** é um limpador. Ele **não apaga** arquivos do usuário.

Ele ajuda a máquina a **respirar durante a sessão de trabalho**:

1. **Analisar** — impacto de boot, processos pesados, ruído de startup  
2. **Insights** — achados em linguagem clara, conforme o perfil  
3. **Agir** — pausar / encerrar / adiar com segurança  
4. **Focus Mode** — mantém a otimização **enquanto o TurboPulse estiver aberto**  
5. **Ao fechar** — restaura o estado anterior (padrão), ou mantém alterações se o usuário optar por persistir

## Recursos

- 8 perfis (dia a dia, jogos, desenvolvedor, engenharia civil/mecânica, consultório, design, vídeo) com tema e ícones
- Modos **Simples** / **Completo** — menos opções vs. mais controle
- **Acelerar agora** (Focus de sessão); restaura ao fechar por padrão
- Lista de processos com RAM / CPU / GPU (best-effort) e indicação do que é seguro pausar
- Janela de Registro ao vivo da sessão
- Titlebar customizado (sem menus nativos File/Edit)
- Splash de 5s com mensagens rotativas (estilo TurboSpace)
- Painel de especificações (CPU, memória, GPU, armazenamento)
- `.exe` portátil (x64) — sem instalação
- Interface PT-BR + EN

## Pilares

| Pilar | Significado |
|-------|-------------|
| Escopo de sessão | Otimiza enquanto aberto; restaura ao sair (padrão) |
| Perfis | UI e sugestões se adaptam à profissão |
| Seguro por padrão | Nunca mata processos críticos do SO; confirma ações arriscadas |
| Mensurável | Antes/depois: RAM, processos em background, sinais de boot |
| Portátil | `.exe` Electron portátil, mesmo ritual do TurboSpace |

## Requisitos

| Modo | Requisitos |
|------|------------|
| Desenvolvimento | Windows 10/11 (x64), [Node.js](https://nodejs.org/) 20+ |
| Portátil | Apenas Windows 10/11 (x64) — não precisa instalar Node.js |

## Início rápido (desenvolvimento)

```bash
npm install
npm start
```

Com DevTools (janela separada):

```bash
npm run dev
```

Uma tela de carregamento (~5s) aparece e, em seguida, o onboarding (escolha de perfil) ou a Home se já estiver configurado.

## Build portátil

```bash
npm run dist
```

Saída: `dist/TurboPulse-Portatil.exe`

1. Execute o arquivo.
2. Escolha um perfil → **Acelerar agora** (otimizações de sessão; restaura ao fechar).
3. O `.exe` é autossuficiente — pode ir para pen drive ou outro PC.

## Estrutura do projeto

```
TurboPulse/
├── build/           # Ícone de empacotamento (icon.png)
├── core/            # Perfis, safety, métricas, analyze, focus, prefs
├── electron/        # Processo principal + preload
├── public/          # Interface (HTML/CSS/JS, i18n, logos, ícones de perfil)
├── docs/            # Produto, UX, segurança, MVP, arquitetura
├── scripts/         # Helpers de postinstall
├── package.json
├── CHANGELOG.md
└── README.md
```

| Parte | Caminho |
|-------|---------|
| Janela do app | `electron/main.js` |
| Preload / ponte IPC | `electron/preload.js` |
| Interface | `public/index.html`, `public/app.js`, `public/styles.css` |
| Lógica de domínio | `core/` |
| Ícone de empacotamento | `build/icon.png` |

## Scripts

| Comando | Descrição |
|---------|-----------|
| `npm start` | Executa o app Electron |
| `npm run dev` | Executa com DevTools |
| `npm run dist` | Gera o executável portátil para Windows |
| `npm test` | Testes unitários (Node test runner) |

## Testes

A camada de segurança é a parte que nunca pode errar, então é ela que está coberta por testes: a lista de proteção global (processos do sistema, de segurança e do próprio app nunca são alvo), as listas de proteção de cada perfil, a regra de opt-in para ações pesadas, a integridade dos perfis (nenhum perfil pode pausar um processo protegido) e a ordenação dos insights. O CI roda os testes em Windows e Linux a cada push.

```bash
npm test
```

## Documentação

| Doc | Propósito |
|-----|-----------|
| [CHANGELOG.md](CHANGELOG.md) | Histórico de versões |
| [docs/PRODUCT.md](docs/PRODUCT.md) | Visão, posicionamento, não-objetivos |
| [docs/UX.md](docs/UX.md) | Usabilidade, ciclo do Focus Mode, UI |
| [docs/PROFILES.md](docs/PROFILES.md) | Perfis e matriz de adaptação |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Stack e módulos |
| [docs/MVP.md](docs/MVP.md) | Escopo do MVP e critérios de aceite |
| [docs/SAFETY.md](docs/SAFETY.md) | Segurança de processos e contrato de restore |
| [docs/planning/ROADMAP.md](docs/planning/ROADMAP.md) | Roadmap por fases |

## Status

**Preview utilizável v0.3.2** — veja [CHANGELOG.md](CHANGELOG.md).

## Licença

[MIT](LICENSE) — © 2026 Lucas Geisler Dias
