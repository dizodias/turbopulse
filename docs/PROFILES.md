# TurboPulse — User profiles

Profiles adapt **radar, insights, Focus/Turbo rules, copy, and accent color**.  
They do **not** turn TurboPulse into a file cleaner.

## Selection model

- Onboarding: pick one primary profile  
- Optional auto-detect from installed apps / running processes (later)  
- Always allow “Trocar perfil”  
- Persist last profile per machine  
- Selected profile paints the app chrome with its characteristic color  

## Usage modes (orthogonal to profile)

| Mode | UX | Turbo |
|------|-----|-------|
| **Normal** | Few pause toggles | Balanced TURBO |
| **Avançado** | Many toggles | Stronger TURBO+ |

## Profiles (v1)

### 1. Usuário comum (Uso pessoal)
- **Color:** mint `#3dba8a`  
- **Radar:** bloated startup, updaters, apps that relaunch themselves  
- **Focus (Modo Leve):** simple “PC mais leve”  
- **Tone:** zero jargon  

### 2. Gamer
- **Color:** crimson `#ff4757`  
- **Radar:** browsers, sync, overlays, RGB helpers, Discord noise  
- **Focus (Modo FPS):** reclaim frames — pause sync/browsers/overlays; protect Steam/launchers/OBS  
- **Tone:** performance-first, FPS language  

### 3. Desenvolvedor
- **Color:** blue `#4da3ff`  
- **Radar:** Docker, WSL, orphan node/java, Gradle, emulator, Search Indexer  
- **Focus (Modo Código):** pause sync/updaters; keep IDE/terminal; Docker optional  
- **Tone:** technical, precise  

### 4. Engenheiro Civil
- **Color:** ochre `#c4a35a`  
- **Radar:** Revit / AutoCAD / ArchiCAD, PDF, BIM/cloud sync  
- **Focus (Modo Projeto):** prioritize CAD/BIM; pause sync & meeting apps  
- **Tone:** professional  

### 5. Engenheiro Mecânico
- **Color:** orange `#e07a3d`  
- **Radar:** SolidWorks / Inventor / Fusion, solvers, license services  
- **Focus (Modo Projeto):** CAD first; pause sync/updaters  
- **Tone:** professional  

### 6. Odontologia / Clínica
- **Color:** teal `#5bb8a8`  
- **Radar:** clinic software, viewers, WhatsApp, sync/backup  
- **Focus (Modo Atendimento):** silence social/updaters  
- **Tone:** conservative, LGPD-aware  
- **Policy:** stricter; fewer kill suggestions  

### 7. Designer Gráfico
- **Color:** rose `#e85d75`  
- **Radar:** Photoshop / Illustrator / InDesign, Creative Cloud, browsers  
- **Focus (Modo Criação):** design apps first  
- **Tone:** creative, clear  

### 8. Editor de Vídeo
- **Color:** amber `#f0a050`  
- **Radar:** Premiere / Resolve / AE, Media Encoder, GPU contention  
- **Focus (Modo Timeline):** NLE first  
- **Tone:** creative, performance-first  

## Adaptation matrix

| Layer | What changes |
|-------|----------------|
| Radar | Which processes bubble to the top |
| Recipes / Turbo options | What Normal vs Advanced can pause |
| Focus rules | What to pause vs protect |
| Copy | Labels, warnings, empty states |
| Color | App accent theme |
| Risk default | How aggressive suggestions are (odontologia = lowest) |

## Auto-detect hints (planning)

| Signal | Suggested profile |
|--------|-------------------|
| Steam / Epic + game processes | Gamer |
| Docker + Node/Java | Desenvolvedor |
| Revit / AutoCAD | Eng. Civil |
| SolidWorks / Inventor | Eng. Mecânico |
| Clinic / dental suites | Odontologia |
| Photoshop / Illustrator | Designer |
| Premiere / DaVinci | Editor de Vídeo |
| None of the above | Usuário comum |

Always confirm with the user before switching.

## Hybrid (post-MVP)

Allow combinations such as Desenvolvedor + Editor de Vídeo.  
Merge radars; Focus uses union of protect-lists and intersection of aggressive pauses (safer wins).
