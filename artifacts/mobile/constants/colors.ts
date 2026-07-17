/**
 * Qeema Brand Color Palette — Light Theme (Trust & Security)
 * Mint green (#10B981) + Navy (#0F172A) + Off-white (#F8FAFC)
 */

const colors = {
  light: {
    // Backgrounds
    background: '#F8FAFC',
    card: '#FFFFFF',
    cardForeground: '#0F172A',

    // Primary — Mint green (trust, optimism)
    primary: '#10B981',
    primaryForeground: '#FFFFFF',
    primaryLight: '#D1FAE5',
    primaryDark: '#059669',
    primaryMid: '#34D399',

    // Text — Deep navy (security, institution)
    text: '#0F172A',
    textSecondary: '#475569',
    textMuted: '#94A3B8',

    // Gold accent — only for specific highlights
    gold: '#F59E0B',
    goldLight: '#FEF3C7',
    goldDark: '#D97706',

    // Surfaces
    surface: '#F1F5F9',
    surfaceBorder: '#E2E8F0',
    border: '#E2E8F0',

    // Status
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    info: '#3B82F6',

    // Tint (for icon tabs etc)
    tint: '#10B981',

    // Aliases used by ErrorFallback / not-found
    foreground: '#0F172A',
    mutedForeground: '#94A3B8',
  },
  radius: 20,
};

export default colors;
