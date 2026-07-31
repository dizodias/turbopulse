export default {
  appName: 'TurboPulse',
  tagline: 'Lighten your PC for this session.',
  suite: 'Dizodias Turbo Suite',
  splashLoading: 'Preparing…',
  splashCredit: 'a dizodias digital engineering software',
  versionLabel: 'v{version}',
  winMin: 'Minimize',
  winMax: 'Maximize',
  winRestore: 'Restore',
  winClose: 'Close',

  onboardingStep: 'Step 1 · Choose how you use this PC',
  onboardingTitle: 'How do you use this PC?',
  onboardingHint:
    'Pick a profile. Suggestions and app color adapt — you can change later.',
  continue: 'Continue',
  changeProfile: 'Change profile',

  profile_common: 'Everyday use',
  profile_developer: 'Developer',
  profile_civil: 'Civil engineering',
  profile_mechanical: 'Mechanical engineering',
  profile_dental: 'Clinic / dental',
  profile_designer: 'Graphic design',
  profile_video: 'Video editing',
  profile_gamer: 'Gaming',

  profileDesc_common: 'Everyday use: lighten the PC without jargon.',
  profileDesc_developer:
    'For coding: quieter cloud sync and updates without disturbing your editor and terminal.',
  profileDesc_civil:
    'For construction and drafting: prioritize CAD/BIM; quiet meetings and cloud.',
  profileDesc_mechanical:
    'For mechanical CAD: SolidWorks, Inventor or Fusion first.',
  profileDesc_dental:
    'For clinic work: quiet social noise — we never touch patient data.',
  profileDesc_designer:
    'For creative work: Photoshop, Illustrator and Figma first.',
  profileDesc_video:
    'For editing: Premiere, Resolve and After Effects get machine priority.',
  profileDesc_gamer:
    'For gaming: boost performance — pause browsers, cloud sync and overlays.',

  focusDeveloper: 'Code Mode',
  focusCivil: 'Project Mode',
  focusMechanical: 'Project Mode',
  focusDental: 'Clinic Mode',
  focusDesigner: 'Create Mode',
  focusVideo: 'Edit Mode',
  focusCommon: 'Light Mode',
  focusGamer: 'Performance Mode',

  homeHeadline: 'Lighten the PC for this session',
  homeHeadlineGamer: 'Improve gaming performance',
  statusOff: 'Boost off',
  statusOn: 'Boost on for this session',
  closeBehavior:
    'When you close TurboPulse, everything returns to normal. Changes are session-only.',
  closeBehaviorShort: 'On close: returns to normal',

  modeNormal: 'Simple',
  modeAdvanced: 'Full',
  modeHintNormal: 'Few options and a balanced boost.',
  modeHintAdvanced: 'More options and a stronger boost.',

  optSync: 'Pause cloud sync (OneDrive, Dropbox…)',
  optUpdaters: 'Pause automatic updates',
  optSocial: 'Pause chat / social (Teams, Discord…)',
  optBrowsers: 'Pause browsers',
  optOverlays: 'Pause on-screen overlays (Game Bar…)',
  optSearch: 'Pause Windows file indexing',
  optRgb: 'Pause RGB / peripheral software',
  optDocker: 'Pause Docker Desktop',

  analyze: 'Analyze PC',
  analyzing: 'Analyzing…',
  turbo: 'Boost now',
  turboStrong: 'Full boost',
  turboOff: 'Turn boost off',
  openLog: 'Log',
  refreshProcs: 'Refresh',
  processesTitle: 'Open programs',
  processesTitleHeavy: 'Heaviest right now',
  processesHint: 'See usage and what is safe to pause.',
  colApp: 'Program',
  colRam: 'Memory',
  colCpu: 'CPU',
  colGpu: 'GPU',
  colSafe: 'During boost',
  safeYes: 'Safe to pause',
  safeNo: 'Leave alone',
  safeUnknown: 'Keep as is',
  na: '—',

  sessionLog: 'Session history',
  language: 'PT',

  ram: 'Memory in use',
  processes: 'Programs',
  before: 'before',
  after: 'after',

  insightsTitle: 'What we found',
  insightsEmptyWait: 'Tap Analyze PC or Boost now.',
  optionsTitle: 'What can be paused',

  firstFocusTitle: 'Before you continue',
  firstFocusBody:
    'Boost only lasts while TurboPulse is open. Closing restores normal. Nothing is permanent unless you opt in later.',
  firstFocusConfirm: 'Got it, boost',
  cancel: 'Cancel',

  focusApplied: 'Done — the PC feels lighter. Go work.',
  focusAppliedGamer: 'Performance mode on. Have a good match.',
  focusRestored: 'Changes undone. Everything is back to normal.',
  nothingToPause: 'Little to pause right now — the PC is relatively calm.',

  recoveryTitle: 'Previous session interrupted',
  recoveryBody:
    'The app closed while boost was on. Undo the previous session changes?',
  recoveryRestore: 'Undo changes',
  recoveryDiscard: 'Dismiss',

  dockerAsk: 'Pause Docker Desktop for this session?',
  dockerKeep: 'Keep Docker',
  dockerPause: 'Pause Docker',

  logWindowTitle: 'Optimization log',
  logEmpty: 'Nothing here yet. Use Boost now to see what changes.',
  logLive: 'Live',
  close: 'Close',
  brandLink: 'dizodias.com',

  specsTitle: 'My specs',
  lblCpu: 'Processor',
  lblMem: 'Memory',
  lblGpu: 'Graphics',
  lblStorage: 'Storage',

  insightHeavyProcess: '{name} is using about {mb} MB',
  insightRadarProcess: '{name} is on your profile radar (~{mb} MB)',
  insightProcessDetail: 'Boost can ease this for the session.',
  insightProcessProtected: 'Protected — we won’t suggest ending it.',
  insightStartup: '{count} startup programs stand out',
  insightStartupDetail: 'Permanent changes only with explicit opt-in.',
  insightRamPressure: 'Memory at {percent}% — the PC may be under pressure',
  insightRamPressureDetail: 'Boost reduces cloud sync and automatic updates.',
  insightProcessPressure: '{count} background programs',
  insightProcessPressureDetail: 'Many small programs add up. Boost helps.',
  insightDentalTrust: 'Your clinical data is not modified',
  insightDentalTrustDetail: 'We don’t delete files or access patient records.',
  insightEmpty: 'Nothing critical for your profile',
  insightEmptyDetail: 'Switch to Full mode for more control.',

  errorGeneric: 'Something went wrong. Try again.',
  errorAnalyze: 'Could not finish the analysis.',
  errorFocus: 'Could not turn boost on.',
};
