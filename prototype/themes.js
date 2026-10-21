(function () {
  const THEMES = {
    default: {
      label: 'Default',
      palette: {
        'bg-top': '#071021',
        'bg-bottom': '#0f1720',
        'panel-bg': 'rgba(255,255,255,0.02)',
        'surface': '#121d2d',
        'surface-strong': '#1a2a3b',
        'text-primary': '#e6eef6',
        'text-muted': '#93c5fd',
        'accent': '#7dd3fc',
        'accent-strong': '#7c9cff',
        'accent-soft': 'rgba(125, 211, 252, 0.18)',
        'objective-border': 'rgba(125,211,252,0.18)',
        'objective-shadow': 'rgba(2,6,23,0.18)',
        'card-border': 'rgba(15,23,42,0.18)',
        'chip-bg': 'rgba(255,255,255,0.12)',
        'chip-border': 'rgba(148,163,184,0.34)',
        'chip-text': '#edf6ff'
      }
    },
    ember: {
      label: 'Ember',
      palette: {
        'bg-top': '#140b09',
        'bg-bottom': '#2b1612',
        'panel-bg': 'rgba(255,255,255,0.02)',
        'surface': '#2d1d1a',
        'surface-strong': '#3d261f',
        'text-primary': '#fff1e8',
        'text-muted': '#f7c7a9',
        'accent': '#ff9f66',
        'accent-strong': '#ff7b54',
        'accent-soft': 'rgba(255, 159, 102, 0.18)',
        'objective-border': 'rgba(255,159,102,0.22)',
        'objective-shadow': 'rgba(24,10,8,0.28)',
        'card-border': 'rgba(74,35,22,0.26)',
        'chip-bg': 'rgba(255,238,224,0.12)',
        'chip-border': 'rgba(255,191,157,0.34)',
        'chip-text': '#fff7f3'
      }
    },
    moon: {
      label: 'Moon',
      palette: {
        'bg-top': '#0a1020',
        'bg-bottom': '#171b2a',
        'panel-bg': 'rgba(255,255,255,0.02)',
        'surface': '#171d2c',
        'surface-strong': '#232d42',
        'text-primary': '#edf2ff',
        'text-muted': '#b9c4ff',
        'accent': '#a78bfa',
        'accent-strong': '#8b5cf6',
        'accent-soft': 'rgba(167, 139, 250, 0.18)',
        'objective-border': 'rgba(167,139,250,0.22)',
        'objective-shadow': 'rgba(15,15,28,0.28)',
        'card-border': 'rgba(56,51,86,0.26)',
        'chip-bg': 'rgba(255,255,255,0.1)',
        'chip-border': 'rgba(189,197,255,0.34)',
        'chip-text': '#f5f3ff'
      }
    },
    forest: {
      label: 'Forest',
      palette: {
        'bg-top': '#071812',
        'bg-bottom': '#0f261f',
        'panel-bg': 'rgba(255,255,255,0.02)',
        'surface': '#122b26',
        'surface-strong': '#163a32',
        'text-primary': '#edfdf6',
        'text-muted': '#a7f3d0',
        'accent': '#4ade80',
        'accent-strong': '#22c55e',
        'accent-soft': 'rgba(74, 222, 128, 0.18)',
        'objective-border': 'rgba(74,222,128,0.22)',
        'objective-shadow': 'rgba(5,20,12,0.26)',
        'card-border': 'rgba(25,58,46,0.28)',
        'chip-bg': 'rgba(255,255,255,0.12)',
        'chip-border': 'rgba(139,214,175,0.3)',
        'chip-text': '#f0fdf4'
      }
    },
    steampunk: {
      label: 'Steampunk',
      palette: {
        'bg-top': '#120d09',
        'bg-bottom': '#21170f',
        'panel-bg': 'rgba(255,255,255,0.02)',
        'surface': '#2d2218',
        'surface-strong': '#3a2f22',
        'text-primary': '#f7f0dd',
        'text-muted': '#f3bf77',
        'accent': '#f59e0b',
        'accent-strong': '#d97706',
        'accent-soft': 'rgba(245, 158, 11, 0.18)',
        'objective-border': 'rgba(245,158,11,0.25)',
        'objective-shadow': 'rgba(30,18,8,0.3)',
        'card-border': 'rgba(89,58,20,0.28)',
        'chip-bg': 'rgba(255,243,196,0.12)',
        'chip-border': 'rgba(245,158,11,0.38)',
        'chip-text': '#fff7eb'
      }
    },
    occult: {
      label: 'Occult',
      palette: {
        'bg-top': '#090b12',
        'bg-bottom': '#171426',
        'panel-bg': 'rgba(255,255,255,0.02)',
        'surface': '#201c30',
        'surface-strong': '#2a2340',
        'text-primary': '#f1ebff',
        'text-muted': '#b9a9ff',
        'accent': '#8b5cf6',
        'accent-strong': '#7c3aed',
        'accent-soft': 'rgba(139, 92, 246, 0.18)',
        'objective-border': 'rgba(166, 130, 255, 0.25)',
        'objective-shadow': 'rgba(9, 10, 18, 0.34)',
        'card-border': 'rgba(60,49,92,0.3)',
        'chip-bg': 'rgba(255,255,255,0.08)',
        'chip-border': 'rgba(180,150,255,0.36)',
        'chip-text': '#f5f3ff'
      }
    }
  };

  function applyTheme(themeName) {
    const root = document.documentElement;
    const theme = THEMES[themeName] || THEMES.default;

    Object.entries(theme.palette).forEach(([key, value]) => {
      root.style.setProperty(`--${key}`, value);
    });

    const select = document.getElementById('theme-select');
    if(select) select.value = themeName;

    document.body.dataset.theme = themeName;
    return theme;
  }

  window.ThemeManager = { THEMES, applyTheme };
})();
