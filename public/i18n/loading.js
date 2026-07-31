/** Mensagens de splash (estilo TurboSpace — tema performance, não disco). */

export const LOADING = {
  'pt-BR': [
    'Aquecendo o núcleo de desempenho...',
    'Sintonizando o pulso do processador...',
    'Calibrando prioridades de sessão...',
    'Silenciando ruído de segundo plano...',
    'Preparando o Modo Foco...',
    'Mapeando programas que pesam na memória...',
    'Separando o essencial do barulho...',
    'Ajustando o acelerador de sessão...',
    'Medindo o batimento do sistema...',
    'Organizando a fila de processos...',
    'Preparando o radar de perfil...',
    'Afinando sugestões para o seu uso...',
    'Carregando a lista de proteção global...',
    'Aquecendo as turbinas de foco...',
    'Reduzindo latência imaginária do Windows...',
    'Alinhando o perfil ao ritmo do PC...',
    'Preparando o restore-on-close...',
    'Escaneando atualizadores tagarelas...',
    'Negociando trégua com a nuvem...',
    'Colocando overlays em quarentena leve...',
    'Despertando o Modo Desempenho...',
    'Contando megabytes em uso agora...',
    'Preparando insights sem jargão...',
    'Sincronizando o pulso visual do app...',
    'Montando o painel de aceleração...',
    'Garantindo que nada crítico seja tocado...',
    'Ligando o modo sessão-only...',
    'Polindo a interface liquid glass...',
    'Carregando ícones de perfil...',
    'Preparando o Continuar com estilo...',
  ],
  en: [
    'Warming up the performance core...',
    'Tuning the processor pulse...',
    'Calibrating session priorities...',
    'Quieting background noise...',
    'Preparing Focus Mode...',
    'Mapping memory-heavy programs...',
    'Separating essentials from noise...',
    'Adjusting the session accelerator...',
    'Measuring the system heartbeat...',
    'Organizing the process queue...',
    'Loading the profile radar...',
    'Tuning suggestions for your use...',
    'Loading the global protect list...',
    'Warming up the focus turbines...',
    'Reducing imaginary Windows latency...',
    'Aligning the profile to the PC rhythm...',
    'Preparing restore-on-close...',
    'Scanning chatty updaters...',
    'Negotiating a truce with the cloud...',
    'Putting overlays in light quarantine...',
    'Waking Performance Mode...',
    'Counting megabytes in use now...',
    'Preparing jargon-free insights...',
    'Syncing the app visual pulse...',
    'Building the boost panel...',
    'Ensuring nothing critical is touched...',
    'Enabling session-only mode...',
    'Polishing the liquid glass UI...',
    'Loading profile icons...',
    'Preparing Continue in style...',
  ],
};

export function pickLoadingSequence(locale = 'pt-BR', count = 4) {
  const key = locale === 'en' ? 'en' : 'pt-BR';
  const pool = [...(LOADING[key] || LOADING['pt-BR'])];
  const picked = [];
  while (picked.length < count && pool.length) {
    const i = Math.floor(Math.random() * pool.length);
    picked.push(pool.splice(i, 1)[0]);
  }
  return picked;
}
