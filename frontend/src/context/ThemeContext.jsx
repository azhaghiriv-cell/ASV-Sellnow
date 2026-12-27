import { createContext, useContext, useEffect, useState } from 'react';

const THEME_STORAGE_KEY = 'asv_theme';
const ACCENT_STORAGE_KEY = 'asv_accent';

export const ACCENT_OPTIONS = [
  { id: 'blue', label: 'Ocean Blue', swatch: '#3B82F6', hint: 'Default blue' },
  { id: 'lime', label: 'Lime Green', swatch: '#97C353', hint: 'Fresh olive' },
  { id: 'gold', label: 'Golden Yellow', swatch: '#FACC15', hint: 'Warm gold' },
  { id: 'orange', label: 'Sunset Orange', swatch: '#F97316', hint: 'Bold orange' },
];

const VALID_ACCENTS = new Set(ACCENT_OPTIONS.map((o) => o.id));
const ThemeContext = createContext(null);

function getInitialTheme() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Ignore storage access errors
  }
  return 'light';
}

function getInitialAccent() {
  try {
    const saved = localStorage.getItem(ACCENT_STORAGE_KEY);
    if (saved && VALID_ACCENTS.has(saved)) return saved;
  } catch {
    // Ignore storage access errors
  }
  return 'blue';
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(getInitialTheme);
  const [accent, setAccentState] = useState(getInitialAccent);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage access errors
    }
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-accent', accent);
    try {
      localStorage.setItem(ACCENT_STORAGE_KEY, accent);
    } catch {
      // Ignore storage access errors
    }
  }, [accent]);

  const setTheme = (next) => {
    setThemeState(next === 'dark' ? 'dark' : 'light');
  };

  const toggleTheme = () => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const setAccent = (next) => {
    if (VALID_ACCENTS.has(next)) {
      setAccentState(next);
    }
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        isDark: theme === 'dark',
        setTheme,
        toggleTheme,
        accent,
        setAccent,
        accentOptions: ACCENT_OPTIONS,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}
