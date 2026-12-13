// Abstracted Theme & Layout Registry (12 independent skins × 5 user-scenario groups × 3 layouts)

const THEME_REGISTRY: ThemeDefinition[] = [
  // 1. ☀️ 日常清晰
  {
    id: 'swiss',
    label: '🇨🇭 瑞士金融极简',
    group: '☀️ 日常清晰',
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
    id: 'notion-doc',
    label: '📄 Notion 极简文档',
    group: '☀️ 日常清晰',
    isDark: false,
    defaultLayout: 'editorial',
    chartColors: {
      primary: '#2383e2',
      secondary: '#448361',
      positive: '#448361',
      warning: '#d9730d',
      danger: '#d44c47',
      purple: '#9065b0',
      palette: [
        '#2383e2', '#448361', '#d9730d', '#9065b0', '#c14c8a', '#787774', '#d44c47',
        '#0f7b6c', '#cb912f', '#337ea9', '#9f6b53', '#64473a', '#4c7c9a', '#8c8c88',
        '#5b8c5a', '#b36b88', '#4f6d9a', '#a17c42', '#706f6b', '#525250', '#9b9a97'
      ],
      text: '#37352f',
      mutedText: '#787774',
      grid: 'rgba(55, 53, 47, 0.09)',
      border: '#ffffff'
    }
  },
  {
    id: 'glass-light',
    label: '🫧 浅色液态毛玻璃',
    group: '☀️ 日常清晰',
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

  // 2. 🏡 居家生活
  {
    id: 'morandi-clay',
    label: '🧸 莫兰迪奶油轻奢',
    group: '🏡 居家生活',
    isDark: false,
    defaultLayout: 'bento',
    chartColors: {
      primary: '#b57272',
      secondary: '#6b859e',
      positive: '#6d8a78',
      warning: '#c79a6d',
      danger: '#a85a5a',
      purple: '#8c7a91',
      palette: [
        '#b57272', '#6d8a78', '#6b859e', '#c79a6d', '#8c7a91', '#9c8b7e', '#7d9b94',
        '#c48f85', '#87967a', '#7c8ca3', '#b3a394', '#a3899d', '#738f8c', '#c2a67a',
        '#967e78', '#78868f', '#8fa391', '#b89494', '#6f7c8a', '#a89f96', '#8a7b72'
      ],
      text: '#3b332d',
      mutedText: '#7f7268',
      grid: 'rgba(127, 114, 104, 0.16)',
      border: '#fffdf9'
    }
  },
  {
    id: 'hobonichi',
    label: '📓 手账点阵笔记',
    group: '🏡 居家生活',
    isDark: false,
    defaultLayout: 'classic',
    chartColors: {
      primary: '#3a6b5c',
      secondary: '#d97757',
      positive: '#4f8a5b',
      warning: '#d4a017',
      danger: '#c2544a',
      purple: '#7b6c9e',
      palette: [
        '#3a6b5c', '#d97757', '#d4a017', '#7b6c9e', '#5b8fb9', '#4f8a5b', '#c2544a',
        '#8c9f5e', '#d68c72', '#6e7e99', '#a67c52', '#8e6d8f', '#5c9189', '#c9a64d',
        '#7d7468', '#a85d63', '#6b8c6f', '#b8836c', '#5b728c', '#998d7e', '#61574c'
      ],
      text: '#2b2620',
      mutedText: '#6f6559',
      grid: 'rgba(111, 101, 89, 0.18)',
      border: '#fffef9'
    }
  },
  {
    id: 'nordic-sage',
    label: '🌲 北欧森林森系',
    group: '🏡 居家生活',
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

  // 3. 📰 报刊专注
  {
    id: 'ft-ledger',
    label: '📰 复古财经报刊',
    group: '📰 报刊专注',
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
    id: 'eink-mono',
    label: '🖋️ 极简黑白墨水屏',
    group: '📰 报刊专注',
    isDark: false,
    defaultLayout: 'editorial',
    chartColors: {
      primary: '#111111',
      secondary: '#404040',
      positive: '#262626',
      warning: '#525252',
      danger: '#171717',
      purple: '#737373',
      palette: [
        '#111111', '#404040', '#737373', '#262626', '#8f8f8f', '#525252', '#a3a3a3',
        '#333333', '#b5b5b5', '#5c5c5c', '#6e6e6e', '#1f1f1f', '#999999', '#4a4a4a',
        '#c2c2c2', '#666666', '#2e2e2e', '#808080', '#adadad', '#3b3b3b', '#949494'
      ],
      text: '#111111',
      mutedText: '#525252',
      grid: 'rgba(17, 17, 17, 0.14)',
      border: '#ffffff'
    }
  },

  // 4. 🌙 夜间暗黑
  {
    id: 'linear-dark',
    label: '🖤 极简线性暗黑',
    group: '🌙 夜间暗黑',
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
    id: 'glass-dark',
    label: '🌌 暗黑极光毛玻璃',
    group: '🌙 夜间暗黑',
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

  // 5. 🎨 个性出圈
  {
    id: 'neo-brutal',
    label: '⚡ 新粗野主义波普',
    group: '🎨 个性出圈',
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
  },
  {
    id: 'retro-mac',
    label: '🖥️ 复古经典 Mac OS',
    group: '🎨 个性出圈',
    isDark: false,
    defaultLayout: 'classic',
    chartColors: {
      primary: '#333399',
      secondary: '#006666',
      positive: '#226622',
      warning: '#996600',
      danger: '#990000',
      purple: '#663366',
      palette: [
        '#333399', '#6666cc', '#006666', '#996600', '#990000', '#663366', '#444444',
        '#336699', '#226622', '#777777', '#5555aa', '#aa5500', '#008888', '#888888',
        '#445588', '#668844', '#884466', '#222222', '#999999', '#556677', '#333333'
      ],
      text: '#111111',
      mutedText: '#444444',
      grid: 'rgba(0, 0, 0, 0.14)',
      border: '#222222'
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
  const normalized = themeId === 'muji-paper' ? 'hobonichi' : themeId;
  return THEME_REGISTRY.find(t => t.id === normalized) || THEME_REGISTRY[0];
}

function getActiveTheme(): ThemeDefinition {
  return getThemeById(currentThemeId);
}

function getActiveLayout(): ThemeLayoutMode {
  return currentLayoutMode;
}

function renderGroupedThemeOptionsHtml(): string {
  const groups: string[] = [];
  THEME_REGISTRY.forEach(t => {
    if (!groups.includes(t.group)) groups.push(t.group);
  });
  return groups.map(group => {
    const opts = THEME_REGISTRY
      .filter(t => t.group === group)
      .map(t => `<option value="${t.id}">${t.label}</option>`)
      .join('');
    return `<optgroup label="${group}">${opts}</optgroup>`;
  }).join('');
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
  const resetBtn = document.getElementById('resetThemeBtn') as HTMLButtonElement | null;
  if (resetBtn) {
    const isDefault = theme.id === 'swiss' && layout === 'classic';
    resetBtn.disabled = isDefault;
    resetBtn.textContent = isDefault ? '当前为默认' : '恢复默认';
  }

  syncChartDefaults(theme);

  if (!skipRerender && themeRerenderHook) {
    themeRerenderHook();
  }
}

function initThemeControls(): void {
  const themeSelect = document.getElementById('themeSelect') as HTMLSelectElement | null;
  if (themeSelect) {
    themeSelect.innerHTML = renderGroupedThemeOptionsHtml();
  }
  const layoutSelect = document.getElementById('layoutSelect') as HTMLSelectElement | null;
  if (layoutSelect) {
    layoutSelect.innerHTML = LAYOUT_OPTIONS.map(l => `<option value="${l.id}">${l.label}</option>`).join('');
  }

  let savedTheme = 'swiss';
  let savedLayout: ThemeLayoutMode | undefined;
  let queryThemeApplied = false;
  try {
    const queryTheme = new URLSearchParams(window.location.search).get('theme');
    if (queryTheme) {
      const normalizedQ = queryTheme === 'muji-paper' ? 'hobonichi' : queryTheme;
      if (THEME_REGISTRY.some(x => x.id === normalizedQ)) {
        savedTheme = normalizedQ;
        queryThemeApplied = true;
      }
    }
    if (!queryThemeApplied) {
      const t = localStorage.getItem(THEME_STORAGE_KEY);
      if (t) {
        const normalized = t === 'muji-paper' ? 'hobonichi' : t;
        if (THEME_REGISTRY.some(x => x.id === normalized)) savedTheme = normalized;
      }
    }
    const l = localStorage.getItem(LAYOUT_STORAGE_KEY);
    if (!queryThemeApplied && (l === 'classic' || l === 'bento' || l === 'editorial')) savedLayout = l;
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

  const wrap = document.getElementById('appearanceWrap');
  const toggleBtn = document.getElementById('appearanceBtn');
  const popover = document.getElementById('appearancePopover');
  const resetBtn = document.getElementById('resetThemeBtn');

  if (wrap && toggleBtn && popover) {
    const setOpen = (open: boolean) => {
      popover.classList.toggle('open', open);
      popover.setAttribute('aria-hidden', open ? 'false' : 'true');
      toggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    toggleBtn.addEventListener('click', e => {
      e.stopPropagation();
      setOpen(!popover.classList.contains('open'));
    });
    document.addEventListener('click', e => {
      if (popover.classList.contains('open') && !wrap.contains(e.target as Node)) {
        setOpen(false);
      }
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && popover.classList.contains('open')) {
        setOpen(false);
      }
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      applyTheme('swiss', 'classic');
    });
  }
}
