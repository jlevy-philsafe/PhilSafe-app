import { config } from '@gluestack-ui/config';

// Configuration personnalisée pour PhilSafe basée sur votre système de thème existant
export const gluestackUIConfig = {
  ...config,
  tokens: {
    ...config.tokens,
    colors: {
      ...config.tokens.colors,
      // Couleurs personnalisées PhilSafe
      primary: {
        50: '#EFF6FF',
        100: '#DBEAFE',
        200: '#BFDBFE',
        300: '#93C5FD',
        400: '#60A5FA',
        500: '#3B82F6', // Primary color from your theme
        600: '#2563EB',
        700: '#1D4ED8',
        800: '#1E40AF',
        900: '#1E3A8A',
      },
      success: {
        50: '#ECFDF5',
        100: '#D1FAE5',
        200: '#A7F3D0',
        300: '#6EE7B7',
        400: '#34D399',
        500: '#10B981', // Success color from your theme
        600: '#059669',
        700: '#047857',
        800: '#065F46',
        900: '#064E3B',
      },
      warning: {
        50: '#FFFBEB',
        100: '#FEF3C7',
        200: '#FDE68A',
        300: '#FCD34D',
        400: '#FBBF24',
        500: '#F59E0B', // Warning color from your theme
        600: '#D97706',
        700: '#B45309',
        800: '#92400E',
        900: '#78350F',
      },
      error: {
        50: '#FEF2F2',
        100: '#FEE2E2',
        200: '#FECACA',
        300: '#FCA5A5',
        400: '#F87171',
        500: '#EF4444', // Error color from your theme
        600: '#DC2626',
        700: '#B91C1C',
        800: '#991B1B',
        900: '#7F1D1D',
      },
      // Couleurs pour thème sombre et clair
      light: {
        50: '#FFFFFF',
        100: '#F8FAFC',
        200: '#F1F5F9',
        300: '#E2E8F0',
        400: '#CBD5E1',
        500: '#94A3B8',
        600: '#64748B',
        700: '#475569',
        800: '#334155',
        900: '#1E293B',
      },
      dark: {
        50: '#1E293B',
        100: '#334155',
        200: '#475569',
        300: '#64748B',
        400: '#94A3B8',
        500: '#CBD5E1',
        600: '#E2E8F0',
        700: '#F1F5F9',
        800: '#F8FAFC',
        900: '#FFFFFF',
      },
    },
  },
};

export type Config = typeof gluestackUIConfig;