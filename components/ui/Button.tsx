import { ActivityIndicator, Pressable, StyleProp, StyleSheet, Text, ViewStyle } from "react-native";
import type { GestureResponderEvent } from "react-native";

import { uiColors, uiRadius, uiShadows, uiSpacing, uiTypography } from "./theme";

type ButtonVariant = "primary" | "secondary" | "danger";

type ButtonProps = {
  title: string;
  onPress?: (event: GestureResponderEvent) => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

const variantStyles: Record<
  ButtonVariant,
  { backgroundColor: string; pressedColor: string; textColor: string }
> = {
  primary: {
    backgroundColor: uiColors.primary,
    pressedColor: uiColors.primaryPressed,
    textColor: uiColors.white,
  },
  secondary: {
    backgroundColor: uiColors.secondary,
    pressedColor: uiColors.secondaryPressed,
    textColor: uiColors.text,
  },
  danger: {
    backgroundColor: uiColors.danger,
    pressedColor: uiColors.dangerPressed,
    textColor: uiColors.white,
  },
};

export function Button({
  title,
  onPress,
  variant = "primary",
  loading = false,
  disabled = false,
  style,
}: ButtonProps) {
  const isDisabled = disabled || loading;
  const colors = variantStyles[variant];

  return (
    <Pressable
      accessibilityRole="button"
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        variant !== "secondary" && !isDisabled ? styles.elevated : null,
        variant === "secondary" ? styles.secondaryBorder : null,
        {
          backgroundColor: isDisabled
            ? uiColors.disabled
            : pressed
              ? colors.pressedColor
              : colors.backgroundColor,
          transform: [{ translateY: pressed && !isDisabled ? 1 : 0 }],
          opacity: isDisabled ? 0.72 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={colors.textColor} />
      ) : (
        <Text style={[styles.text, { color: colors.textColor }]}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    borderRadius: uiRadius.md,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: uiSpacing.lg,
    paddingVertical: 13,
  },
  elevated: {
    ...uiShadows.soft,
  },
  secondaryBorder: {
    borderWidth: 1,
    borderColor: uiColors.borderStrong,
  },
  text: {
    ...uiTypography.action,
  },
});
