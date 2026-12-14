import React, { createContext, useContext, useEffect, useState } from 'react';

export type ThemePresetId = 'midnight' | 'navy' | 'forest';

export interface ThemePresetMeta {
  id: ThemePresetId;
  name: string;
  shortName: string;
  canvas: string;
  light: string;
  accent: string;
}

export const THEME_PRESETS: ThemePresetMeta[] = [
  {
    id: 'midnight',
    name: 'Black · White · Yellow',
    shortName: '50/25/25',
    canvas: '#0A0A0B',
    light: '#FFFFFF',
    accent: '#FACC15',
  },
  {
    id: 'navy',
    name: 'Navy · Ivory · Coral',
    shortName: 'Navy',
    canvas: '#101D38',
    light: '#FAF6EE',
    accent: '#FF6B5B',
  },
  {
    id: 'forest',
    name: 'Forest · Cream · Gold',
    shortName: 'Forest',
    canvas: '#14291E',
    light: '#F7F3E8',
    accent: '#F59E0B',
  },
];

const STORAGE_KEY = 'codepath_theme_preset_v1';

interface ThemeContextValue {
  theme: ThemePresetId;
  setTheme: (next: ThemePresetId) => void;
  cycleTheme: () => void;
  activePreset: ThemePresetMeta;
}

const FALLBACK_THEME_CONTEXT: ThemeContextValue = {
  theme: 'midnight',
  setTheme: () => {},
  cycleTheme: () => {},
  activePreset: THEME_PRESETS[0],
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemePresetId>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as ThemePresetId | null;
      if (saved === 'midnight' || saved === 'navy' || saved === 'forest') {
        return saved;
      }
    } catch {
      // ignore storage errors
    }
    return 'midnight';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const setTheme = (next: ThemePresetId) => {
    setThemeState(next);
  };

  const cycleTheme = () => {
    const idx = THEME_PRESETS.findIndex((p) => p.id === theme);
    const next = THEME_PRESETS[(idx + 1) % THEME_PRESETS.length];
    setThemeState(next.id);
  };

  const activePreset = THEME_PRESETS.find((p) => p.id === theme) ?? THEME_PRESETS[0];

  return (
    <ThemeContext.Provider value={{ theme, setTheme, cycleTheme, activePreset }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  return ctx ?? FALLBACK_THEME_CONTEXT;
}
