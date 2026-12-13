// Abstracted Theme & Layout Registry (8 flagship skins × 3 structural layout modes)

const THEME_REGISTRY: ThemeDefinition[] = [
  {
    id: 'swiss',
    label: '🇨🇭 瑞士金融极简',
    isDark: false,
    defaultLayout: 'classic',
    chartColors: {
      primary: '#2563eb',
      secondary: '#0d9488',
      positive: '#059669',
      warning: '#d97706',
      danger: '#dc2626',
      purple: '#7c3aed',
      palette: [
        '#2563eb', '#0d9488', '#f59e0b', '#7c3aed', '#ec4899', '#06b6d4', '#ef4444',
        '#84cc16', '#f97316', '#64748b', '#14b8a6', '#a855f7', '#0ea5e9', '#6366f1',
        '#eab308', '#d946ef', '#22c55e', '#f43f5e', '#0284c7', '#475569', '#78716c'
      ],
      text: '#0f172a',
      mutedText: '#64748b',
      grid: 'rgba(148, 163, 184, 0.22)',
      border: '#ffffff'
    }
  },
  {
    id: 'glass-light',
    label: '🫧 浅色液态毛玻璃',
    isDark: false,
    defaultLayout: 'bento',
    chartColors: {
      primary: '#3b82f6',
      secondary: '#0ea5e9',
      positive: '#10b981',
      warning: '#f59e0b',
      danger: '#f43f5e',
      purple: '#8b5cf6',
      palette: [
        '#3b82f6', '#8b5cf6', '#10b981', '#0ea5e9', '#f59e0b', '#ec4899', '#f43f5e',
        '#14b8a6', '#6366f1', '#f97316', '#06b6d4', '#84cc16', '#a855f7', '#22c55e',
        '#eab308', '#d946ef', '#0284c7', '#64748b', '#94a3b8', '#475569', '#78716c'
      ],
      text: '#0f172a',
      mutedText: '#475569',
      grid: 'rgba(100, 116, 139, 0.16)',
      border: 'rgba(255, 255, 255, 0.85)'
    }
  },
  {
    id: 'glass-dark',
    label: '🌌 暗黑极光毛玻璃',
    isDark: true,
    defaultLayout: 'bento',
    chartColors: {
      primary: '#38bdf8',
      secondary: '#2dd4bf',
      positive: '#34d399',
      warning: '#fbbf24',
      danger: '#fb7185',
      purple: '#a78bfa',
      palette: [
        '#38bdf8', '#a78bfa', '#34d399', '#fbbf24', '#fb7185', '#2dd4bf', '#60a5fa',
        '#f472b6', '#818cf8', '#fb923c', '#22d3ee', '#a3e635', '#c084fc', '#4ade80',
        '#facc15', '#e879f9', '#67e8f9', '#94a3b8', '#cbd5e1', '#64748b', '#78716c'
      ],
      text: '#f1f5f9',
      mutedText: '#94a3b8',
      grid: 'rgba(148, 163, 184, 0.16)',
      border: 'rgba(15, 23, 42, 0.7)'
    }
  },
  {
    id: 'linear-dark',
    label: '🖤 极简线性暗黑',
    isDark: true,
    defaultLayout: 'editorial',
    chartColors: {
      primary: '#6366f1',
      secondary: '#22d3ee',
      positive: '#10b981',
      warning: '#f59e0b',
      danger: '#f43f5e',
      purple: '#a78bfa',
      palette: [
        '#6366f1', '#10b981', '#f59e0b', '#22d3ee', '#a78bfa', '#f43f5e', '#3b82f6',
        '#14b8a6', '#fb923c', '#ec4899', '#818cf8', '#34d399', '#facc15', '#60a5fa',
        '#c084fc', '#e879f9', '#4ade80', '#94a3b8', '#64748b', '#475569', '#52525b'
      ],
      text: '#e2e8f0',
      mutedText: '#94a3b8',
      grid: 'rgba(148, 163, 184, 0.14)',
      border: '#131722'
    }
  },
  {
    id: 'muji-paper',
    label: '📜 日系无印纸感',
    isDark: false,
    defaultLayout: 'classic',
    chartColors: {
      primary: '#c25e3e',
      secondary: '#6b8068',
      positive: '#5a7a5c',
      warning: '#c79a44',
      danger: '#a84438',
      purple: '#7e6a7c',
      palette: [
        '#c25e3e', '#6b8068', '#c79a44', '#7e6a7c', '#8c6d53', '#5f7e8a', '#a84438',
        '#95a06b', '#b57b52', '#7d746b', '#5a7a5c', '#9c8370', '#6d8299', '#c48d69',
        '#8a7968', '#a3899d', '#748e76', '#b8685c', '#697882', '#9e958a', '#594e45'
      ],
      text: '#2c241e',
      mutedText: '#7a6c5e',
      grid: 'rgba(122, 108, 94, 0.18)',
      border: '#fffdf9'
    }
  },
  {
    id: 'ft-ledger',
    label: '📰 复古财经报刊',
    isDark: false,
    defaultLayout: 'editorial',
    chartColors: {
      primary: '#0d7680',
      secondary: '#990f3d',
      positive: '#09825d',
      warning: '#c46c0a',
      danger: '#990f3d',
      purple: '#593380',
      palette: [
        '#0d7680', '#990f3d', '#0f5499', '#c46c0a', '#09825d', '#593380', '#cc0000',
        '#5d6c37', '#a65e2e', '#4f7c8a', '#7c2d4a', '#2e6b5e', '#b37a00', '#3d5a80',
        '#8a4f7d', '#9e4747', '#3f6a4d', '#6c6c6c', '#8e7b6b', '#4d4845', '#b59d8a'
      ],
      text: '#1f1916',
      mutedText: '#665b53',
      grid: 'rgba(102, 91, 83, 0.2)',
      border: '#fff9f4'
    }
  },
  {
    id: 'nordic-sage',
    label: '🌲 北欧森林森系',
    isDark: false,
    defaultLayout: 'classic',
    chartColors: {
      primary: '#1b4332',
      secondary: '#40916c',
      positive: '#2d6a4f',
      warning: '#d97706',
      danger: '#b45309',
      purple: '#52796f',
      palette: [
        '#1b4332', '#40916c', '#d97706', '#52796f', '#74c69d', '#2d6a4f', '#b45309',
        '#84a98c', '#354f52', '#ca8a04', '#588157', '#a3b18a', '#3a5a40', '#606c38',
        '#bc6c25', '#dda15e', '#2f3e46', '#6b705c', '#4a7c59', '#95d5b2', '#344e41'
      ],
      text: '#1b2b22',
      mutedText: '#55695c',
      grid: 'rgba(64, 145, 108, 0.16)',
      border: '#ffffff'
    }
  },
  {
    id: 'neo-brutal',
    label: '⚡ 新粗野主义波普',
    isDark: false,
    defaultLayout: 'bento',
    chartColors: {
      primary: '#2563eb',
      secondary: '#10b981',
      positive: '#16a34a',
      warning: '#f59e0b',
      danger: '#f43f5e',
      purple: '#9333ea',
      palette: [
        '#2563eb', '#facc15', '#10b981', '#f43f5e', '#9333ea', '#06b6d4', '#fb923c',
        '#84cc16', '#ec4899', '#3b82f6', '#14b8a6', '#a855f7', '#eab308', '#22c55e',
        '#ef4444', '#6366f1', '#0ea5e9', '#d946ef', '#111111', '#475569', '#64748b'
      ],
      text: '#111111',
      mutedText: '#374151',
      grid: 'rgba(17, 17, 17, 0.15)',
      border: '#111111'
    }
  }
];

const LAYOUT_OPTIONS: Array<{ id: ThemeLayoutMode; label: string }> = [
  { id: 'classic', label: '📐 经典平衡' },
  { id: 'bento', label: '🧩 Bento 磁贴' },
  { id: 'editorial', label: '📰 紧凑报刊' }
];

const THEME_STORAGE_KEY = 'hl_theme';
const LAYOUT_STORAGE_KEY = 'hl_layout';

let currentThemeId = 'swiss';
let currentLayoutMode: ThemeLayoutMode = 'classic';
let themeRerenderHook: (() => void) | null = null;

function registerThemeRerenderHook(fn: () => void): void {
  themeRerenderHook = fn;
}

function getThemeById(themeId: string): ThemeDefinition {
  return THEME_REGISTRY.find(t => t.id === themeId) || THEME_REGISTRY[0];
}

function getActiveTheme(): ThemeDefinition {
  return getThemeById(currentThemeId);
}

function getActiveLayout(): ThemeLayoutMode {
  return currentLayoutMode;
}

function syncChartDefaults(theme: ThemeDefinition): void {
  if (typeof Chart === 'undefined' || !Chart.defaults) return;
  Chart.defaults.color = theme.chartColors.mutedText;
  Chart.defaults.borderColor = theme.chartColors.grid;
  if (Chart.defaults.plugins && Chart.defaults.plugins.legend && Chart.defaults.plugins.legend.labels) {
    Chart.defaults.plugins.legend.labels.color = theme.chartColors.text;
  }
}

function applyTheme(themeId: string, overrideLayout?: ThemeLayoutMode, skipRerender = false): void {
  const theme = getThemeById(themeId);
  const layout: ThemeLayoutMode = overrideLayout || theme.defaultLayout;
  currentThemeId = theme.id;
  currentLayoutMode = layout;

  document.documentElement.dataset.theme = theme.id;
  document.documentElement.dataset.layout = layout;

  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme.id);
    localStorage.setItem(LAYOUT_STORAGE_KEY, layout);
  } catch (_) {
    // Ignore storage errors in restricted environments
  }

  const themeSelect = document.getElementById('themeSelect') as HTMLSelectElement | null;
  if (themeSelect && themeSelect.value !== theme.id) themeSelect.value = theme.id;
  const layoutSelect = document.getElementById('layoutSelect') as HTMLSelectElement | null;
  if (layoutSelect && layoutSelect.value !== layout) layoutSelect.value = layout;

  syncChartDefaults(theme);

  if (!skipRerender && themeRerenderHook) {
    themeRerenderHook();
  }
}

function initThemeControls(): void {
  const themeSelect = document.getElementById('themeSelect') as HTMLSelectElement | null;
  if (themeSelect) {
    themeSelect.innerHTML = THEME_REGISTRY.map(t => `<option value="${t.id}">${t.label}</option>`).join('');
  }
  const layoutSelect = document.getElementById('layoutSelect') as HTMLSelectElement | null;
  if (layoutSelect) {
    layoutSelect.innerHTML = LAYOUT_OPTIONS.map(l => `<option value="${l.id}">${l.label}</option>`).join('');
  }

  let savedTheme = 'swiss';
  let savedLayout: ThemeLayoutMode | undefined;
  try {
    const t = localStorage.getItem(THEME_STORAGE_KEY);
    if (t && THEME_REGISTRY.some(x => x.id === t)) savedTheme = t;
    const l = localStorage.getItem(LAYOUT_STORAGE_KEY);
    if (l === 'classic' || l === 'bento' || l === 'editorial') savedLayout = l;
  } catch (_) {}

  applyTheme(savedTheme, savedLayout, true);

  if (themeSelect) {
    themeSelect.addEventListener('change', () => {
      const next = getThemeById(themeSelect.value);
      applyTheme(next.id, next.defaultLayout);
    });
  }
  if (layoutSelect) {
    layoutSelect.addEventListener('change', () => {
      const val = layoutSelect.value;
      if (val === 'classic' || val === 'bento' || val === 'editorial') {
        applyTheme(currentThemeId, val);
      }
    });
  }
}
