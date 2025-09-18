import React from 'react';
import { Sun, Moon, Monitor } from 'lucide-react-native';
import { useThemeContext } from '@/context/ThemeContext';
import { Theme } from '@/hooks/useTheme';
import { Box, HStack, GText } from '@/components/ui/GluestackComponents';
import { TouchableOpacity } from 'react-native';

export default function ThemeToggleGluestack() {
  const { theme, setTheme, colors } = useThemeContext();

  const themeOptions: { value: Theme; label: string; icon: React.ReactNode }[] = [
    {
      value: 'light',
      label: 'Clair',
      icon: <Sun size={20} color={theme === 'light' ? colors.primary : colors.textTertiary} />
    },
    {
      value: 'dark',
      label: 'Sombre',
      icon: <Moon size={20} color={theme === 'dark' ? colors.primary : colors.textTertiary} />
    },
    {
      value: 'system',
      label: 'Système',
      icon: <Monitor size={20} color={theme === 'system' ? colors.primary : colors.textTertiary} />
    }
  ];

  return (
    <Box
      backgroundColor={colors.surface}
      borderRadius={12}
      padding={4}
      style={{
        borderWidth: 1,
        borderColor: colors.border,
      }}
    >
      <HStack>
        {themeOptions.map((option) => (
          <TouchableOpacity
            key={option.value}
            onPress={() => setTheme(option.value)}
            style={{
              flex: 1,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              paddingVertical: 8,
              paddingHorizontal: 12,
              borderRadius: 8,
              backgroundColor: theme === option.value ? colors.primaryLight : 'transparent',
            }}
          >
            {option.icon}
            <GText
              fontSize={14}
              fontWeight={theme === option.value ? '600' : '500'}
              color={theme === option.value ? colors.primary : colors.textTertiary}
              style={{ marginLeft: 6 }}
            >
              {option.label}
            </GText>
          </TouchableOpacity>
        ))}
      </HStack>
    </Box>
  );
}