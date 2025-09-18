import React from 'react';
import { StyledProvider } from '@gluestack-style/react';
import { gluestackUIConfig } from '@/config/gluestack-ui.config';
import { useThemeContext } from '@/context/ThemeContext';

interface GluestackProviderProps {
  children: React.ReactNode;
}

export const GluestackProvider: React.FC<GluestackProviderProps> = ({ children }) => {
  const { isDark } = useThemeContext();

  // Configuration du thème basée sur votre ThemeContext
  const themeConfig = {
    ...gluestackUIConfig,
    tokens: {
      ...gluestackUIConfig.tokens,
      colors: {
        ...gluestackUIConfig.tokens.colors,
        // Mappage dynamique basé sur le thème actuel
        background: isDark ? '#1E293B' : '#FFFFFF',
        surface: isDark ? '#334155' : '#F8FAFC',
        surfaceSecondary: isDark ? '#475569' : '#F1F5F9',
        text: isDark ? '#FFFFFF' : '#1E293B',
        textSecondary: isDark ? '#CBD5E1' : '#64748B',
        textTertiary: isDark ? '#94A3B8' : '#94A3B8',
        border: isDark ? '#475569' : '#E2E8F0',
        borderLight: isDark ? '#64748B' : '#F1F5F9',
        shadow: isDark ? '#000000' : '#64748B',
        primary: '#3B82F6',
        primaryLight: '#DBEAFE',
        successLight: '#D1FAE5',
      },
    },
  };

  return (
    <StyledProvider config={themeConfig}>
      {children}
    </StyledProvider>
  );
};