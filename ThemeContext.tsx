import React, { createContext, useContext, useState } from 'react';

export const THEME = {
  // Light pastel purple & soft pink
  primary:      '#9b59b6',   // medium purple (readable)
  primaryLight: '#e8d5f5',   // very light purple
  primaryPale:  '#f5eeff',   // almost white purple
  accent:       '#e91e8c',   // soft pink
  accentLight:  '#fde8f3',   // very light pink
  accentPale:   '#fff0f9',   // almost white pink

  // Header - light but stylish
  header:       '#7c3aed',   // medium purple header
  headerText:   '#ffffff',
  headerSub:    '#e9d5ff',

  // Backgrounds
  background:   '#faf7ff',   // very light purple-white
  card:         '#ffffff',
  cardBorder:   '#ede9fe',

  // Text
  textPrimary:  '#3b0764',   // deep purple text
  textSecond:   '#7c3aed',   // medium purple
  textMuted:    '#a78bfa',   // light purple

  // Tab
  tabBg:        '#ffffff',
  tabActive:    '#9b59b6',
  tabInactive:  '#c4b5fd',
  muted:        '#c4b5fd',

  // Status
  success:      '#059669',
  warning:      '#d97706',
  error:        '#ef4444',
};

const ThemeContext = createContext<any>({ theme: THEME });

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme] = useState(THEME);
  return (
    <ThemeContext.Provider value={{ theme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
