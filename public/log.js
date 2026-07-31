import ptBR from './i18n/pt-BR.js';
import en from './i18n/en.js';

const DICTS = { 'pt-BR': ptBR, en };
const api = window.turboPulse;

let locale = 'pt-BR';

function t(key, params = {}) {
  const dict = DICTS[locale] || ptBR;
  let s = dict[key] ?? DICTS.en[key] ?? key;
  for (const [k, v] of Object.entries(params)) {
    s = s.replaceAll(`{${k}}`, String(v));
  }
  return s;
}

function applyI18n() {
  document.documentElement.lang = locale === 'pt-BR' ? 'pt-BR' : 'en';
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.getAttribute('data-i18n'));
  });
}

function appendLine(entry) {
  const empty = document.getElementById('log-empty');
  if (empty) empty.remove();
  const stream = document.getElementById('log-stream');
  const row = document.createElement('div');
  row.className = `log-line level-${entry.level || 'info'}`;
  const time = new Date(entry.ts).toLocaleTimeString();
  row.innerHTML = `<span class="ts">${time}</span>${entry.message}`;
  stream.appendChild(row);
  stream.scrollTop = stream.scrollHeight;
}

async function boot() {
  if (!api) {
    applyI18n();
    return;
  }

  const state = await api.getState();
  locale = state.prefs?.locale || 'pt-BR';
  applyI18n();
  document.getElementById('log-version').textContent = t('versionLabel', {
    version: state.version || '0.2.0',
  });
  if (state.theme?.color) {
    document.documentElement.style.setProperty('--accent', state.theme.color);
    document.documentElement.style.setProperty('--accent-soft', state.theme.colorSoft || 'rgba(61,186,138,0.16)');
  }

  const existing = await api.getLiveLog();
  if (!existing.length) {
    document.getElementById('log-empty').textContent = t('logEmpty');
  } else {
    for (const entry of existing) appendLine(entry);
  }

  api.onLiveLog((entry) => appendLine(entry));
}

boot();
