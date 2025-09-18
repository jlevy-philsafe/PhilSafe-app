// Composants de base Gluestack UI pour notre application
import React from 'react';
import { View, Text, ViewStyle, TextStyle } from 'react-native';
import { Pressable } from '@gluestack-ui/pressable';
import { Button } from '@gluestack-ui/button';
import { Switch } from '@gluestack-ui/switch';
import { Icon } from '@gluestack-ui/icon';
import { useThemeContext } from '@/context/ThemeContext';

// Types pour nos composants
interface BoxProps {
  children: React.ReactNode;
  style?: ViewStyle;
  backgroundColor?: string;
  padding?: number;
  margin?: number;
  borderRadius?: number;
  flex?: number;
  flexDirection?: 'row' | 'column';
  alignItems?: 'flex-start' | 'flex-end' | 'center' | 'stretch' | 'baseline';
  justifyContent?: 'flex-start' | 'flex-end' | 'center' | 'space-between' | 'space-around' | 'space-evenly';
}

interface GTextProps {
  children: React.ReactNode;
  style?: TextStyle;
  fontSize?: number;
  fontWeight?: string;
  color?: string;
  textAlign?: 'left' | 'center' | 'right';
}

// Component Box (remplace View avec style Gluestack)
export const Box: React.FC<BoxProps> = ({
  children,
  style,
  backgroundColor,
  padding,
  margin,
  borderRadius,
  flex,
  flexDirection,
  alignItems,
  justifyContent,
  ...props
}) => {
  const { colors } = useThemeContext();

  const boxStyle: ViewStyle = {
    backgroundColor: backgroundColor || colors.surface,
    padding,
    margin,
    borderRadius,
    flex,
    flexDirection,
    alignItems,
    justifyContent,
    ...style,
  };

  return (
    <View style={boxStyle} {...props}>
      {children}
    </View>
  );
};

// Component HStack (Layout horizontal)
export const HStack: React.FC<BoxProps & { gap?: number }> = ({ children, gap = 8, ...props }) => {
  const childrenArray = React.Children.toArray(children);

  return (
    <Box flexDirection="row" alignItems="center" {...props}>
      {childrenArray.map((child, index) => (
        <React.Fragment key={index}>
          {child}
          {index < childrenArray.length - 1 && <View style={{ width: gap }} />}
        </React.Fragment>
      ))}
    </Box>
  );
};

// Component VStack (Layout vertical)
export const VStack: React.FC<BoxProps & { gap?: number }> = ({ children, gap = 8, ...props }) => {
  const childrenArray = React.Children.toArray(children);

  return (
    <Box flexDirection="column" {...props}>
      {childrenArray.map((child, index) => (
        <React.Fragment key={index}>
          {child}
          {index < childrenArray.length - 1 && <View style={{ height: gap }} />}
        </React.Fragment>
      ))}
    </Box>
  );
};

// Component GText (Text avec thème)
export const GText: React.FC<GTextProps> = ({
  children,
  style,
  fontSize = 14,
  fontWeight = 'normal',
  color,
  textAlign = 'left',
  ...props
}) => {
  const { colors } = useThemeContext();

  const textStyle: TextStyle = {
    fontSize,
    fontWeight,
    color: color || colors.text,
    textAlign,
    ...style,
  };

  return (
    <Text style={textStyle} {...props}>
      {children}
    </Text>
  );
};

// Component Badge simple
interface BadgeProps {
  children: React.ReactNode;
  variant?: 'primary' | 'success' | 'warning' | 'error' | 'secondary';
  size?: 'sm' | 'md' | 'lg';
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'primary',
  size = 'md'
}) => {
  const { colors } = useThemeContext();

  const getVariantStyle = () => {
    switch (variant) {
      case 'success':
        return { backgroundColor: '#D1FAE5', color: '#10B981' };
      case 'warning':
        return { backgroundColor: '#FEF3C7', color: '#F59E0B' };
      case 'error':
        return { backgroundColor: '#FEE2E2', color: '#EF4444' };
      case 'secondary':
        return { backgroundColor: colors.surfaceSecondary, color: colors.textSecondary };
      default:
        return { backgroundColor: colors.primaryLight, color: colors.primary };
    }
  };

  const getSizeStyle = () => {
    switch (size) {
      case 'sm':
        return { paddingHorizontal: 8, paddingVertical: 2, fontSize: 10 };
      case 'lg':
        return { paddingHorizontal: 16, paddingVertical: 6, fontSize: 16 };
      default:
        return { paddingHorizontal: 12, paddingVertical: 4, fontSize: 12 };
    }
  };

  const variantStyle = getVariantStyle();
  const sizeStyle = getSizeStyle();

  return (
    <Box
      style={{
        backgroundColor: variantStyle.backgroundColor,
        borderRadius: 16,
        ...sizeStyle,
      }}
    >
      <GText
        style={{
          color: variantStyle.color,
          fontSize: sizeStyle.fontSize,
          fontWeight: '500',
        }}
      >
        {children}
      </GText>
    </Box>
  );
};

// Exports des composants Gluestack UI originaux pour usage futur
// export { Pressable as GPressable, Button as GButton, Switch as GSwitch, Icon as GIcon };
export type { BoxProps, GTextProps, BadgeProps };