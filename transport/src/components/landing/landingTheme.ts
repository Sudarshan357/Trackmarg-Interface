export interface LandingTokens {
  isDark: boolean;
  pageBg: string;
  navBg: string;
  surface: string;
  elevatedSurface: string;
  subtleSurface: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  accent: string;
  accentHover: string;
  accentText: string;
  accentSoft: string;
  accentBorder: string;
  accentContrast: string;
  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  danger: string;
  dangerSoft: string;
  info: string;
  mutedBar: string;
  stageShadow: string;
}

/**
 * Shared Day/Night design tokens for the TrackMarg landing showcase.
 * Night mode uses deep obsidian (`#090D16`); Day mode uses crisp slate/white (`#F8FAFC` / `#FFFFFF`);
 * both share `#F97316` orange primary accents.
 */
export function getLandingTokens(mode: 'light' | 'dark'): LandingTokens {
  const isDark = mode === 'dark';

  if (isDark) {
    return {
      isDark: true,
      pageBg: '#090D16',
      navBg: 'rgba(9, 13, 22, 0.84)',
      surface: '#0F1624',
      elevatedSurface: '#151E30',
      subtleSurface: 'rgba(255, 255, 255, 0.035)',
      border: 'rgba(148, 163, 184, 0.16)',
      textPrimary: '#F8FAFC',
      textSecondary: '#94A3B8',
      accent: '#F97316',
      accentHover: '#EA580C',
      accentText: '#FB923C',
      accentSoft: 'rgba(249, 115, 22, 0.14)',
      accentBorder: 'rgba(249, 115, 22, 0.35)',
      accentContrast: '#FFFFFF',
      success: '#10B981',
      successSoft: 'rgba(16, 185, 129, 0.14)',
      warning: '#F59E0B',
      warningSoft: 'rgba(245, 158, 11, 0.15)',
      danger: '#EF4444',
      dangerSoft: 'rgba(239, 68, 68, 0.14)',
      info: '#38BDF8',
      mutedBar: 'rgba(148, 163, 184, 0.24)',
      stageShadow: '0 32px 72px rgba(0, 0, 0, 0.65)',
    };
  }

  return {
    isDark: false,
    pageBg: '#F8FAFC',
    navBg: 'rgba(248, 250, 252, 0.88)',
    surface: '#FFFFFF',
    elevatedSurface: '#F1F5F9',
    subtleSurface: 'rgba(15, 23, 42, 0.035)',
    border: '#E2E8F0',
    textPrimary: '#0F172A',
    textSecondary: '#475569',
    accent: '#F97316',
    accentHover: '#EA580C',
    accentText: '#EA580C',
    accentSoft: 'rgba(249, 115, 22, 0.1)',
    accentBorder: 'rgba(249, 115, 22, 0.32)',
    accentContrast: '#FFFFFF',
    success: '#059669',
    successSoft: 'rgba(5, 150, 105, 0.1)',
    warning: '#D97706',
    warningSoft: 'rgba(217, 119, 6, 0.12)',
    danger: '#DC2626',
    dangerSoft: 'rgba(220, 38, 38, 0.1)',
    info: '#0284C7',
    mutedBar: 'rgba(100, 116, 139, 0.2)',
    stageShadow: '0 28px 64px rgba(15, 23, 42, 0.10)',
  };
}
