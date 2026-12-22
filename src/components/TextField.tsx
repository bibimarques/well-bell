import { useState } from 'react';
import { TextInput, View, type TextInputProps } from 'react-native';

import { useTheme, withAlpha } from '@/theme';

import { AppText } from './AppText';

type TextFieldProps = TextInputProps & {
  label: string;
  error?: string | null;
};

/** Campo de texto de vidro. A borda acende em rosa enquanto a pessoa escreve. */
export function TextField({ label, error, style, onFocus, onBlur, ...rest }: TextFieldProps) {
  const { colors, spacing, radius, typography } = useTheme();
  const [focused, setFocused] = useState(false);

  return (
    <View style={{ gap: spacing.sm }}>
      <AppText variant="label" color="textMuted">
        {label}
      </AppText>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={withAlpha(colors.textMuted, 0.7)}
        onFocus={(event) => {
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
        style={[
          {
            fontFamily: typography.body.fontFamily,
            fontSize: typography.body.fontSize,
            color: colors.text,
            backgroundColor: colors.glassStrong,
            borderColor: error ? colors.error : focused ? colors.primary : colors.glassBorder,
            borderWidth: 1,
            borderRadius: radius.lg,
            paddingHorizontal: spacing.lg,
            paddingVertical: spacing.md,
            minHeight: 52,
            boxShadow: focused ? `0 0 0 4px ${withAlpha(colors.primary, 0.12)}` : undefined,
          },
          style,
        ]}
        {...rest}
      />
      {error ? (
        <AppText variant="caption" color="error">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}
