export const palette = {
  navy: '#0B1B3F',
  indigo: '#2A3F9D',
  blue: '#2F6BFF',
  green: '#17A34A',
  amber: '#D97706',
  red: '#DC2626',
};

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
export const radius = { sm: 8, md: 12, lg: 20, pill: 999 };

const cyber = {
  bg: '#040A18', card: 'rgba(255,255,255,0.06)', text: '#EAF2FF', muted: '#8EA3C4', border: 'rgba(255,255,255,0.10)',
  primary: '#19D3A2', accent: '#38BDF8', success: '#2EE6A6', warning: '#FBBF24', danger: '#FF5D6C',
  successBg: 'rgba(46,230,166,0.14)', warningBg: 'rgba(251,191,36,0.14)', dangerBg: 'rgba(255,93,108,0.14)',
  onPrimary: '#03121A',
  gradTop: '#0B5D57', gradMid: '#06223F', gradBottom: '#040A18',
};
export const themes = { light: cyber, dark: cyber };
export type Theme = typeof themes.light;

/** The app uses a single dark "cyber" theme (matches the design reference). */
export function useTheme(): Theme {
  return cyber;
}

export type Tone = 'success' | 'warning' | 'danger' | 'neutral';

export function toneColors(t: Theme, tone: Tone) {
  switch (tone) {
    case 'success': return { fg: t.success, bg: t.successBg };
    case 'warning': return { fg: t.warning, bg: t.warningBg };
    case 'danger': return { fg: t.danger, bg: t.dangerBg };
    default: return { fg: t.muted, bg: t.border };
  }
}

export function predictionTone(p: 'spam' | 'suspicious' | 'ham'): Tone {
  return p === 'spam' ? 'danger' : p === 'suspicious' ? 'warning' : 'success';
}
export const predictionLabel = (p: 'spam' | 'suspicious' | 'ham') =>
  p === 'spam' ? 'Spam' : p === 'suspicious' ? 'Suspicious' : 'Safe';
