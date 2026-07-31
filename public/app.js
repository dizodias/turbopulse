import ptBR from './i18n/pt-BR.js';
import en from './i18n/en.js';
import { pickLoadingSequence } from './i18n/loading.js';

const DICTS = { 'pt-BR': ptBR, en };
const PROFILE_IDS = [
  'common',
  'gamer',
  'developer',
  'civil',
  'mechanical',
  'dental',
  'designer',
  'video',
];

const SPLASH_DURATION_MS = 5000;

const api = window.turboPulse;

const state = {
  locale: 'pt-BR',
    version: '0.3.2',
  prefs: null,
  profiles: [],
  turboOptionDefs: [],
  selectedProfileId: 'common',
  focusActive: false,
  focusKey: 'focusCommon',
  fpsFocus: false,
  dockerAsk: false,
  usageMode: 'normal',
  turboOptions: {},
  metrics: null,
  metricsBeforeFocus: null,
  insights: [],
  processes: [],
  analyzing: false,
  theme: null,
};

function t(key, params = {}) {
  const dict = DICTS[state.locale] || ptBR;
  let s = dict[key] ?? DICTS.en[key] ?? key;
  for (const [k, v] of Object.entries(params)) {
    s = s.replaceAll(`{${k}}`, String(v));
  }
  return s;
}

function profileIconPath(id) {
  const meta = state.profiles.find((p) => p.id === id);
  const key = meta?.iconKey || id;
  return `icons/profiles/${key}.svg`;
}

function hexToDim(hex) {
  const h = hex.replace('#', '');
  if (h.length !== 6) return hex;
  const r = Math.max(0, Math.round(parseInt(h.slice(0, 2), 16) * 0.72));
  const g = Math.max(0, Math.round(parseInt(h.slice(2, 4), 16) * 0.72));
  const b = Math.max(0, Math.round(parseInt(h.slice(4, 6), 16) * 0.72));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b
    .toString(16)
    .padStart(2, '0')}`;
}

function applyTheme(profileId) {
  const meta = state.profiles.find((p) => p.id === profileId);
  const color = meta?.color || state.theme?.color || '#3dba8a';
  const soft = meta?.colorSoft || state.theme?.colorSoft || 'rgba(61, 186, 138, 0.28)';
  const root = document.documentElement;
  root.style.setProperty('--accent', color);
  root.style.setProperty('--accent-dim', hexToDim(color));
  root.style.setProperty('--accent-soft', soft);
  root.style.setProperty('--focus-glow', soft.replace(/0\.\d+/, '0.35'));

  const orbA = document.querySelector('.orb-a');
  if (orbA) orbA.style.background = soft;
}

function applyI18n() {
  document.documentElement.lang = state.locale === 'pt-BR' ? 'pt-BR' : 'en';
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    el.textContent = t(key);
  });
  updateFocusLabels();
  updateLayoutMode();
  renderInsights();
  renderOptions();
  renderProcesses();
  setVersionLabels();
  updateProfileIcon();
  updateWinChromeLabels();
}

function setVersionLabels() {
  const label = t('versionLabel', { version: state.version });
  for (const id of ['onboarding-version', 'home-version']) {
    const el = document.getElementById(id);
    if (el) el.textContent = label;
  }
}

function updateWinChromeLabels() {
  const min = document.getElementById('btn-win-min');
  const max = document.getElementById('btn-win-max');
  const close = document.getElementById('btn-win-close');
  if (min) {
    min.title = t('winMin');
    min.setAttribute('aria-label', t('winMin'));
  }
  if (close) {
    close.title = t('winClose');
    close.setAttribute('aria-label', t('winClose'));
  }
  if (max) {
    const maximized = max.dataset.maximized === '1';
    const label = maximized ? t('winRestore') : t('winMax');
    max.title = label;
    max.setAttribute('aria-label', label);
  }
}

function setMaximizedUi(maximized) {
  const max = document.getElementById('btn-win-max');
  const iconMax = document.getElementById('icon-max');
  const iconRestore = document.getElementById('icon-restore');
  if (max) max.dataset.maximized = maximized ? '1' : '0';
  iconMax?.classList.toggle('hidden', maximized);
  iconRestore?.classList.toggle('hidden', !maximized);
  updateWinChromeLabels();
}

function bindWindowControls() {
  document.getElementById('btn-win-min')?.addEventListener('click', () => api?.windowMinimize());
  document.getElementById('btn-win-max')?.addEventListener('click', async () => {
    const maximized = await api?.windowMaximize();
    setMaximizedUi(!!maximized);
  });
  document.getElementById('btn-win-close')?.addEventListener('click', () => api?.windowClose());
  api?.onMaximizedChange?.((value) => setMaximizedUi(!!value));
  api?.windowIsMaximized?.().then((v) => setMaximizedUi(!!v));
}

/**
 * Splash 5s com mensagens rotativas (paridade TurboSpace).
 * @returns {Promise<void>}
 */
function runSplashSequence() {
  return new Promise((resolve) => {
    const splash = document.getElementById('splash');
    const bar = document.getElementById('splash-bar');
    const progress = document.getElementById('splash-progress');
    const msgEl = document.getElementById('splash-msg');
    const credit = document.getElementById('splash-credit');

    if (!splash || !bar || !msgEl) {
      resolve();
      return;
    }

    splash.classList.add('active');
    splash.classList.remove('hide');
    splash.setAttribute('aria-busy', 'true');
    splash.style.display = 'flex';

    if (credit) credit.textContent = t('splashCredit');

    const messages = pickLoadingSequence(state.locale, 4);
    let msgIndex = 0;
    msgEl.textContent = messages[0] || t('splashLoading');
    msgEl.classList.remove('is-out');

    const start = performance.now();

    const msgTimer = setInterval(() => {
      if (msgIndex >= messages.length - 1) return;
      msgEl.classList.add('is-out');
      setTimeout(() => {
        msgIndex += 1;
        msgEl.textContent = messages[msgIndex] || '';
        msgEl.classList.remove('is-out');
      }, 380);
    }, 1200);

    function finish() {
      clearInterval(msgTimer);
      bar.style.width = '100%';
      progress?.setAttribute('aria-valuenow', '100');
      splash.classList.add('hide');
      splash.setAttribute('aria-busy', 'false');
      setTimeout(() => {
        splash.classList.remove('active');
        splash.style.display = 'none';
        resolve();
      }, 380);
    }

    function tick(now) {
      const p = Math.min(1, (now - start) / SPLASH_DURATION_MS);
      const pct = Math.round(p * 100);
      bar.style.width = `${pct}%`;
      progress?.setAttribute('aria-valuenow', String(pct));
      if (p < 1) requestAnimationFrame(tick);
      else finish();
    }

    requestAnimationFrame(tick);
  });
}

function showView(id) {
  document.querySelectorAll('.view').forEach((v) => v.classList.remove('is-active'));
  document.getElementById(id)?.classList.add('is-active');
}

function toast(message) {
  const el = document.getElementById('toast');
  el.textContent = message;
  el.classList.add('is-visible');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => el.classList.remove('is-visible'), 3200);
}

function openModal(id) {
  document.getElementById(id)?.classList.add('is-open');
}

function closeModal(id) {
  document.getElementById(id)?.classList.remove('is-open');
}

function updateMetricsUI() {
  const m = state.metrics;
  if (!m) return;
  document.getElementById('metric-ram').textContent = `${m.ram.usedPercent}%`;
  document.getElementById('metric-procs').textContent = String(m.processCount);

  const ramDelta = document.getElementById('metric-ram-delta');
  const procDelta = document.getElementById('metric-procs-delta');
  if (state.metricsBeforeFocus && state.focusActive) {
    const dRam = state.metricsBeforeFocus.ram.usedPercent - m.ram.usedPercent;
    const dProc = state.metricsBeforeFocus.processCount - m.processCount;
    ramDelta.hidden = dRam === 0;
    procDelta.hidden = dProc === 0;
    if (dRam !== 0) {
      ramDelta.textContent = `${dRam > 0 ? '−' : '+'}${Math.abs(dRam)}% vs ${t('before')}`;
    }
    if (dProc !== 0) {
      procDelta.textContent = `${dProc > 0 ? '−' : '+'}${Math.abs(dProc)} vs ${t('before')}`;
    }
  } else {
    ramDelta.hidden = true;
    procDelta.hidden = true;
  }
}

function updateProfileIcon() {
  const img = document.getElementById('profile-icon');
  if (!img) return;
  img.src = profileIconPath(state.selectedProfileId);
  img.hidden = false;
  img.alt = '';
}

function updateLayoutMode() {
  const layout = document.getElementById('home-layout');
  const cards = document.getElementById('proc-cards');
  const tableWrap = document.getElementById('proc-table-wrap');
  const heading = document.getElementById('processes-heading');
  const details = document.getElementById('insights-details');
  const isAdvanced = state.usageMode === 'advanced';

  layout?.classList.toggle('is-advanced', isAdvanced);
  if (cards) cards.hidden = isAdvanced;
  if (tableWrap) tableWrap.hidden = !isAdvanced;
  if (heading) {
    heading.textContent = isAdvanced ? t('processesTitle') : t('processesTitleHeavy');
  }
  if (details && isAdvanced) {
    details.open = true;
  }
}

function updateFocusLabels() {
  const chip = document.getElementById('status-chip');
  const statusText = document.getElementById('status-text');
  const turboBtn = document.getElementById('btn-turbo');
  const modeLabel = document.getElementById('focus-mode-label');
  const profileLabel = document.getElementById('profile-label');
  const headline = document.getElementById('home-headline');
  const modeHint = document.getElementById('mode-hint');

  profileLabel.textContent = t(`profile_${state.selectedProfileId}`);
  modeLabel.textContent = `${t(state.focusKey)} · ${t('closeBehaviorShort')}`;
  headline.textContent = state.fpsFocus ? t('homeHeadlineGamer') : t('homeHeadline');
  modeHint.textContent =
    state.usageMode === 'advanced' ? t('modeHintAdvanced') : t('modeHintNormal');

  document.getElementById('btn-mode-normal')?.classList.toggle('is-active', state.usageMode === 'normal');
  document
    .getElementById('btn-mode-advanced')
    ?.classList.toggle('is-active', state.usageMode === 'advanced');

  if (state.focusActive) {
    chip.classList.add('is-on');
    statusText.textContent = t('statusOn');
    turboBtn.textContent = t('turboOff');
    turboBtn.classList.add('is-on');
  } else {
    chip.classList.remove('is-on');
    statusText.textContent = t('statusOff');
    turboBtn.textContent =
      state.usageMode === 'advanced'
        ? `${t('turboStrong')} · ${t(state.focusKey)}`
        : `${t('turbo')} · ${t(state.focusKey)}`;
    turboBtn.classList.remove('is-on');
  }
  updateProfileIcon();
}

function renderProfiles() {
  const grid = document.getElementById('profile-grid');
  grid.innerHTML = '';
  for (const id of PROFILE_IDS) {
    const meta = state.profiles.find((p) => p.id === id);
    const color = meta?.color || '#3dba8a';
    const soft = meta?.colorSoft || 'rgba(61,186,138,0.28)';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'profile-card' + (id === state.selectedProfileId ? ' is-selected' : '');
    btn.style.setProperty('--card-accent', color);
    btn.style.setProperty('--card-accent-soft', soft);
    btn.setAttribute('role', 'option');
    btn.setAttribute('aria-selected', id === state.selectedProfileId ? 'true' : 'false');
    btn.innerHTML = `
      <span class="check" aria-hidden="true">✓</span>
      <img class="profile-icon" src="${profileIconPath(id)}" alt="" />
      <strong>${t(`profile_${id}`)}</strong>
      <span class="desc">${t(`profileDesc_${id}`)}</span>
    `;
    btn.addEventListener('click', () => {
      state.selectedProfileId = id;
      applyTheme(id);
      renderProfiles();
      document.getElementById('btn-continue').disabled = false;
    });
    grid.appendChild(btn);
  }
}

function renderOptions() {
  const list = document.getElementById('options-list');
  if (!list) return;
  const defs = (state.turboOptionDefs || []).filter((d) =>
    d.modes.includes(state.usageMode)
  );
  list.innerHTML = '';
  for (const def of defs) {
    const id = `opt-${def.id}`;
    const row = document.createElement('label');
    row.className = 'opt-row';
    row.htmlFor = id;
    const checked = !!state.turboOptions[def.id];
    row.innerHTML = `<input type="checkbox" id="${id}" ${checked ? 'checked' : ''}/><span>${t(
      def.labelKey
    )}</span>`;
    row.querySelector('input').addEventListener('change', async (e) => {
      state.turboOptions = { ...state.turboOptions, [def.id]: e.target.checked };
      state.prefs = await api.savePrefs({ turboOptions: state.turboOptions });
    });
    list.appendChild(row);
  }
}

function safetyBadge(safety) {
  if (safety === 'safe') return `<span class="badge badge-safe">${t('safeYes')}</span>`;
  if (safety === 'protected') return `<span class="badge badge-protected">${t('safeNo')}</span>`;
  return `<span class="badge badge-unknown">${t('safeUnknown')}</span>`;
}

function fmtPct(v) {
  if (v == null || Number.isNaN(v)) return t('na');
  return `${Math.round(v * 10) / 10}%`;
}

function renderProcesses() {
  const body = document.getElementById('proc-body');
  const cards = document.getElementById('proc-cards');

  if (!state.processes.length) {
    if (body) {
      body.innerHTML = `<tr><td colspan="5" class="insight-empty">${t('insightsEmptyWait')}</td></tr>`;
    }
    if (cards) {
      cards.innerHTML = `<p class="insight-empty">${t('insightsEmptyWait')}</p>`;
    }
    return;
  }

  if (cards) {
    cards.innerHTML = state.processes
      .slice(0, 5)
      .map((p) => {
        const icon = p.iconDataUrl
          ? `<img src="${p.iconDataUrl}" alt="" />`
          : `<span class="proc-icon-fallback" aria-hidden="true"></span>`;
        return `<article class="proc-card">
          ${icon}
          <div>
            <strong>${p.name}</strong>
            <div class="meta">${fmtPct(p.ramPercent)} mem · ${fmtPct(p.cpuPercent)} CPU · ${fmtPct(p.gpuPercent)} GPU</div>
          </div>
          ${safetyBadge(p.safety)}
        </article>`;
      })
      .join('');
  }

  if (body) {
    body.innerHTML = state.processes
      .slice(0, 18)
      .map((p) => {
        const icon = p.iconDataUrl
          ? `<img src="${p.iconDataUrl}" alt="" />`
          : `<span class="proc-icon-fallback" aria-hidden="true"></span>`;
        return `<tr>
          <td><div class="proc-app">${icon}<span title="${p.name}">${p.name}</span></div></td>
          <td>${fmtPct(p.ramPercent)} <small style="color:var(--muted)">(${Math.round(p.memoryMb)}MB)</small></td>
          <td>${fmtPct(p.cpuPercent)}</td>
          <td>${fmtPct(p.gpuPercent)}</td>
          <td>${safetyBadge(p.safety)}</td>
        </tr>`;
      })
      .join('');
  }
}

function renderInsights() {
  const list = document.getElementById('insights-list');
  if (!list) return;
  if (!state.insights.length) {
    list.innerHTML = `<p class="insight-empty">${t('insightsEmptyWait')}</p>`;
    return;
  }
  list.innerHTML = '';
  for (const card of state.insights) {
    const el = document.createElement('article');
    el.className = 'insight';
    el.innerHTML = `<strong>${t(card.titleKey, card.titleParams || {})}</strong><p>${t(
      card.detailKey,
      card.titleParams || {}
    )}</p>`;
    list.appendChild(el);
  }
}

function renderSystemInfo(system) {
  if (!system) return;
  document.getElementById('hw-cpu').textContent = system.cpu || '—';
  const mem = system.memory || '—';
  document.getElementById('hw-mem').textContent = system.memoryType
    ? `${mem} · ${system.memoryType}`
    : mem;
  const gpuWrap = document.getElementById('hw-gpu-wrap');
  if (system.gpu) {
    gpuWrap.hidden = false;
    document.getElementById('hw-gpu').textContent = system.gpu;
  } else {
    gpuWrap.hidden = true;
  }
  const storage = system.storage || [];
  document.getElementById('hw-storage').textContent = storage.length
    ? storage.map((s) => s.label || `${s.kind} ${s.sizeLabel}`).join(' · ')
    : '—';
}

async function loadSystemInfo() {
  try {
    const system = await api.getSystemInfo();
    renderSystemInfo(system);
  } catch {
    /* best-effort */
  }
}

async function refreshProcesses() {
  const list = await api.listProcesses(state.selectedProfileId);
  state.processes = list || [];
  renderProcesses();
}

async function refreshMetrics() {
  const m = await api.getMetrics(state.selectedProfileId);
  state.metrics = m;
  state.processes = m.topByRam || [];
  updateMetricsUI();
  renderProcesses();
}

async function runAnalyze() {
  if (state.analyzing) return;
  state.analyzing = true;
  const btn = document.getElementById('btn-analyze');
  btn.disabled = true;
  btn.textContent = t('analyzing');
  try {
    const result = await api.analyze(state.selectedProfileId);
    state.insights = result.insights || [];
    state.metrics = result.metrics;
    state.processes = result.processes || result.metrics?.topByRam || [];
    updateMetricsUI();
    renderInsights();
    renderProcesses();
    if (state.usageMode === 'advanced') {
      const details = document.getElementById('insights-details');
      if (details) details.open = true;
    }
  } catch {
    toast(t('errorAnalyze'));
  } finally {
    state.analyzing = false;
    btn.disabled = false;
    btn.textContent = t('analyze');
  }
}

async function enableTurbo() {
  try {
    const result = await api.startFocus({
      profileId: state.selectedProfileId,
      usageMode: state.usageMode,
      turboOptions: state.turboOptions,
    });
    state.focusActive = true;
    state.metricsBeforeFocus = result.metricsBefore;
    state.metrics = {
      ram: result.metricsAfter.ram,
      processCount: result.metricsAfter.processCount,
    };
    updateFocusLabels();
    updateMetricsUI();
    const paused = result.paused?.length || 0;
    toast(
      paused
        ? state.fpsFocus
          ? t('focusAppliedGamer')
          : t('focusApplied')
        : t('nothingToPause')
    );
    await refreshProcesses();
  } catch {
    toast(t('errorFocus'));
  }
}

async function disableTurbo() {
  try {
    const result = await api.stopFocus('user');
    state.focusActive = false;
    state.metricsBeforeFocus = null;
    if (result.metricsAfter) state.metrics = result.metricsAfter;
    updateFocusLabels();
    updateMetricsUI();
    toast(t('focusRestored'));
    await refreshMetrics();
  } catch {
    toast(t('errorGeneric'));
  }
}

async function onTurboClick() {
  if (state.focusActive) {
    await disableTurbo();
    return;
  }
  if (!state.prefs?.focusCloseNoticeSeen) {
    openModal('modal-first-focus');
    return;
  }
  await enableTurbo();
}

async function setUsageMode(mode) {
  state.usageMode = mode;
  const defs = state.turboOptionDefs.filter((d) => d.modes.includes(mode));
  const next = {};
  for (const d of defs) {
    next[d.id] =
      state.turboOptions[d.id] ??
      (d.id === 'sync' ||
        d.id === 'updaters' ||
        (mode === 'advanced' && (d.id === 'social' || d.id === 'overlays')));
  }
  if (state.fpsFocus && mode === 'advanced') {
    next.browsers = state.turboOptions.browsers ?? true;
    next.overlays = true;
  }
  state.turboOptions = next;
  state.prefs = await api.savePrefs({ usageMode: mode, turboOptions: next });
  updateFocusLabels();
  updateLayoutMode();
  renderOptions();
  renderProcesses();
}

async function finishOnboarding() {
  const profile = await api.getProfile(state.selectedProfileId);
  state.focusKey = profile.focusKey;
  state.dockerAsk = !!profile.dockerAsk;
  state.fpsFocus = !!profile.fpsFocus;
  applyTheme(state.selectedProfileId);
  state.prefs = await api.savePrefs({
    profileId: state.selectedProfileId,
    onboardingDone: true,
    locale: state.locale,
    usageMode: state.usageMode,
    turboOptions: state.turboOptions,
  });
  updateFocusLabels();
  updateLayoutMode();
  renderOptions();
  showView('view-home');
  await refreshMetrics();
  loadSystemInfo();
  await runAnalyze();
}

function bindEvents() {
  document.getElementById('btn-continue').addEventListener('click', finishOnboarding);
  document.getElementById('btn-analyze').addEventListener('click', runAnalyze);
  document.getElementById('btn-turbo').addEventListener('click', onTurboClick);
  document.getElementById('btn-first-cancel').addEventListener('click', () => {
    closeModal('modal-first-focus');
  });
  document.getElementById('btn-first-confirm').addEventListener('click', async () => {
    state.prefs = await api.savePrefs({ focusCloseNoticeSeen: true });
    closeModal('modal-first-focus');
    await enableTurbo();
  });
  document.getElementById('btn-mode-normal').addEventListener('click', () => setUsageMode('normal'));
  document.getElementById('btn-mode-advanced').addEventListener('click', () => setUsageMode('advanced'));
  document.getElementById('btn-refresh-procs').addEventListener('click', refreshProcesses);
  document.getElementById('btn-log').addEventListener('click', () => api.openLogWindow());
  document.getElementById('btn-change-profile').addEventListener('click', () => {
    renderProfiles();
    document.getElementById('btn-continue').disabled = !state.selectedProfileId;
    showView('view-onboarding');
  });
  document.getElementById('btn-lang').addEventListener('click', async () => {
    state.locale = state.locale === 'pt-BR' ? 'en' : 'pt-BR';
    state.prefs = await api.savePrefs({ locale: state.locale });
    applyI18n();
  });
  document.getElementById('link-brand').addEventListener('click', (e) => {
    e.preventDefault();
    api.openExternal('https://dizodias.com');
  });
  document.getElementById('link-brand-onboarding')?.addEventListener('click', (e) => {
    e.preventDefault();
    api.openExternal('https://dizodias.com');
  });
  document.getElementById('btn-recovery-restore').addEventListener('click', async () => {
    await api.resolveRecovery('restore');
    closeModal('modal-recovery');
    toast(t('focusRestored'));
    await refreshMetrics();
  });
  document.getElementById('btn-recovery-discard').addEventListener('click', async () => {
    await api.resolveRecovery('discard');
    closeModal('modal-recovery');
  });
}

async function boot() {
  bindWindowControls();

  if (!api) {
    const msg = document.getElementById('splash-msg');
    if (msg) msg.textContent = 'API indisponível — abra com Electron (npm start).';
    return;
  }

  bindEvents();

  let bootState;
  try {
    bootState = await api.getState();
  } catch (err) {
    console.error(err);
    const msg = document.getElementById('splash-msg');
    if (msg) msg.textContent = 'Erro ao iniciar.';
    return;
  }

  state.prefs = bootState.prefs;
  state.profiles = bootState.profiles;
  state.turboOptionDefs = bootState.turboOptionDefs || [];
  state.focusActive = bootState.focusActive;
  state.locale = bootState.prefs?.locale || 'pt-BR';
  state.selectedProfileId = bootState.prefs?.profileId || 'common';
  state.usageMode = bootState.prefs?.usageMode === 'advanced' ? 'advanced' : 'normal';
  state.turboOptions = bootState.prefs?.turboOptions || {};
  if (!state.turboOptions || !Object.keys(state.turboOptions).length) {
    state.turboOptions = {
      sync: true,
      updaters: true,
      social: state.usageMode === 'advanced',
    };
  }
  state.metrics = bootState.metrics;
  state.version = bootState.version || '0.3.2';
  state.theme = bootState.theme;

  const profileMeta = bootState.profiles.find((p) => p.id === state.selectedProfileId);
  state.focusKey = profileMeta?.focusKey || 'focusCommon';
  state.dockerAsk = !!profileMeta?.dockerAsk;
  state.fpsFocus = !!profileMeta?.fpsFocus;

  applyTheme(state.selectedProfileId);

  // Splash 5s (mensagens no idioma do usuário) em paralelo com prep da UI
  const splashPromise = runSplashSequence();

  applyI18n();
  renderProfiles();
  renderOptions();
  updateMetricsUI();
  updateFocusLabels();
  updateLayoutMode();

  await splashPromise;

  if (bootState.recovery?.needsRestore) {
    showView(bootState.prefs?.onboardingDone ? 'view-home' : 'view-onboarding');
    openModal('modal-recovery');
    return;
  }

  if (bootState.prefs?.onboardingDone && bootState.prefs?.profileId) {
    showView('view-home');
    await refreshMetrics();
    loadSystemInfo();
  } else {
    document.getElementById('btn-continue').disabled = false;
    showView('view-onboarding');
    loadSystemInfo();
  }
}

boot().catch((err) => {
  console.error(err);
  const msg = document.getElementById('splash-msg');
  if (msg) msg.textContent = 'Erro ao iniciar.';
});
