import { Text, type TextProps } from 'react-native';

import { useTheme, type ThemeColors, type typography } from '@/theme';

type AppTextProps = TextProps & {
  variant?: keyof typeof typography;
  color?: keyof ThemeColors;
  align?: 'left' | 'center' | 'right';
};

export function AppText({ variant = 'body', color = 'text', align, style, ...rest }: AppTextProps) {
  const theme = useTheme();
  return (
    <Text
      style={[theme.typography[variant], { color: theme.colors[color], textAlign: align }, style]}
      {...rest}
    />
  );
}
