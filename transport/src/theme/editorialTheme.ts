export { EditorialHoverCard } from './EditorialHoverCard';

/**
 * TrackMarg — Light Editorial SaaS Design System Tokens
 * Derived cleanly from new_ui/stitch_fleet_manager_ui_redesign/trackmarg_design_system.md
 */
export const EDITORIAL_TOKENS = {
  canvas: '#F8FAFC',
  onCanvas: '#0F213E',
  surface: '#FFFFFF',
  onSurface: '#0F213E',
  surfaceSubtle: '#F1F5F9',
  onSurfaceSubtle: '#38485D',
  border: '#E2E8F0',
  borderStrong: '#CBD5E1',
  navy: '#0F213E',
  onNavy: '#FFFFFF',
  mutedSlate: '#64748B',
  orange: '#F97316',
  orangeHover: '#EA580C',
  orangeInk: '#0F213E',
  orangeTint: '#FFEEDE',
  onOrangeTint: '#472A00',
  emerald: '#10B981',
  emeraldTint: '#BEFFDB',
  onEmeraldTint: '#005236',
  error: '#B91A24',
  errorTint: '#FFEDEB',
  onErrorTint: '#930013',
  cardShadow: '0 1px 2px 0 rgba(15, 23, 42, 0.04)',
  hoverShadow: '0 8px 20px -6px rgba(15, 33, 62, 0.1)',
} as const;

export const FONT_HEADLINE = '"Jost", "Instrument Sans", sans-serif';
export const FONT_UI = '"Instrument Sans", system-ui, -apple-system, sans-serif';
export const FONT_MONO = '"Source Code Pro", ui-monospace, monospace';

export const SIDEBAR_EXPANDED_WIDTH = 240;
export const SIDEBAR_COLLAPSED_WIDTH = 68;

export const tabularNumsSx = {
  fontVariantNumeric: 'tabular-nums' as const,
};

export const editorialCardSx = (isDark = false) => ({
  borderRadius: '12px',
  bgcolor: isDark ? '#111C33' : EDITORIAL_TOKENS.surface,
  border: `1px solid ${isDark ? '#1E293B' : EDITORIAL_TOKENS.border}`,
  boxShadow: isDark ? 'none' : EDITORIAL_TOKENS.cardShadow,
  transition: 'transform 150ms ease-out, box-shadow 150ms ease-out, border-color 150ms ease-out',
});

export const primaryOrangeBtnSx = {
  bgcolor: EDITORIAL_TOKENS.orange,
  color: EDITORIAL_TOKENS.orangeInk,
  fontFamily: FONT_UI,
  fontWeight: 700,
  borderRadius: '8px',
  textTransform: 'none' as const,
  boxShadow: EDITORIAL_TOKENS.cardShadow,
  '&:hover': {
    bgcolor: EDITORIAL_TOKENS.orangeHover,
    color: EDITORIAL_TOKENS.orangeInk,
    boxShadow: '0 4px 12px rgba(249, 115, 22, 0.28)',
  },
};

export const secondaryNavyOutlineBtnSx = (isDark = false) => ({
  borderColor: isDark ? '#334155' : EDITORIAL_TOKENS.border,
  bgcolor: isDark ? 'transparent' : EDITORIAL_TOKENS.surface,
  color: isDark ? '#E2E8F0' : EDITORIAL_TOKENS.navy,
  fontFamily: FONT_UI,
  fontWeight: 600,
  borderRadius: '8px',
  textTransform: 'none' as const,
  '&:hover': {
    borderColor: isDark ? '#64748B' : EDITORIAL_TOKENS.navy,
    bgcolor: isDark ? 'rgba(255,255,255,0.05)' : EDITORIAL_TOKENS.surfaceSubtle,
  },
});

export type BadgeTone = 'emerald' | 'orange' | 'error' | 'navy' | 'subtle';

export const editorialBadgeSx = (tone: BadgeTone, isDark = false): {
  bgcolor: string;
  color: string;
  fontWeight: number;
  borderRadius: string;
  border?: string;
} => {
  if (isDark) {
    switch (tone) {
      case 'emerald':
        return { bgcolor: 'rgba(16,185,129,0.16)', color: '#34D399', fontWeight: 700, borderRadius: '9999px' };
      case 'orange':
        return { bgcolor: 'rgba(249,115,22,0.18)', color: '#FB923C', fontWeight: 700, borderRadius: '9999px' };
      case 'error':
        return { bgcolor: 'rgba(185,26,36,0.22)', color: '#FCA5A5', fontWeight: 700, borderRadius: '9999px' };
      case 'navy':
        return { bgcolor: 'rgba(255,255,255,0.12)', color: '#F8FAFC', fontWeight: 700, borderRadius: '9999px' };
      default:
        return { bgcolor: 'rgba(148,163,184,0.16)', color: '#CBD5E1', fontWeight: 600, borderRadius: '9999px' };
    }
  }
  switch (tone) {
    case 'emerald':
      return { bgcolor: EDITORIAL_TOKENS.emeraldTint, color: EDITORIAL_TOKENS.onEmeraldTint, fontWeight: 700, borderRadius: '9999px' };
    case 'orange':
      return { bgcolor: EDITORIAL_TOKENS.orangeTint, color: EDITORIAL_TOKENS.onOrangeTint, fontWeight: 700, borderRadius: '9999px' };
    case 'error':
      return { bgcolor: EDITORIAL_TOKENS.errorTint, color: EDITORIAL_TOKENS.onErrorTint, fontWeight: 700, borderRadius: '9999px' };
    case 'navy':
      return { bgcolor: EDITORIAL_TOKENS.navy, color: EDITORIAL_TOKENS.onNavy, fontWeight: 700, borderRadius: '9999px' };
    default:
      return {
        bgcolor: EDITORIAL_TOKENS.surfaceSubtle,
        color: EDITORIAL_TOKENS.onSurfaceSubtle,
        border: `1px solid ${EDITORIAL_TOKENS.border}`,
        fontWeight: 600,
        borderRadius: '9999px',
      };
  }
};
