import { useState } from "react";
import { StyleProp, StyleSheet, Text, TextInput, TextInputProps, View, ViewStyle } from "react-native";

import { uiColors, uiRadius, uiSpacing, uiTypography } from "./theme";

type InputProps = {
  label?: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  error?: string | null;
  containerStyle?: StyleProp<ViewStyle>;
} & Omit<TextInputProps, "style" | "value" | "onChangeText" | "placeholder">;

export function Input({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  containerStyle,
  onBlur,
  onFocus,
  ...textInputProps
}: InputProps) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={[styles.container, containerStyle]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput
        {...textInputProps}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={uiColors.textSoft}
        onBlur={(event) => {
          setIsFocused(false);
          onBlur?.(event);
        }}
        onFocus={(event) => {
          setIsFocused(true);
          onFocus?.(event);
        }}
        style={[
          styles.input,
          isFocused ? styles.inputFocused : null,
          error ? styles.inputError : null,
        ]}
      />
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: uiSpacing.xs,
  },
  label: {
    ...uiTypography.caption,
    fontWeight: "700",
    color: uiColors.text,
  },
  input: {
    minHeight: 52,
    borderRadius: uiRadius.md,
    borderWidth: 1,
    borderColor: uiColors.border,
    backgroundColor: uiColors.inputBackground,
    paddingHorizontal: uiSpacing.md,
    fontSize: 15,
    color: uiColors.text,
  },
  inputFocused: {
    borderColor: uiColors.primary,
    backgroundColor: uiColors.white,
    shadowColor: uiColors.primaryDark,
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    elevation: 2,
  },
  inputError: {
    borderColor: uiColors.danger,
    backgroundColor: uiColors.dangerSoft,
  },
  errorText: {
    ...uiTypography.caption,
    color: uiColors.danger,
  },
});
