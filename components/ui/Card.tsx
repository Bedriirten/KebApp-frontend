import type { ReactNode } from "react";
import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";

import { uiColors, uiRadius, uiShadows, uiSpacing } from "./theme";

type CardProps = {
  children: ReactNode;
  padded?: boolean;
  elevated?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Card({
  children,
  padded = true,
  elevated = true,
  style,
}: CardProps) {
  return (
    <View style={[styles.base, padded && styles.padded, elevated && styles.elevated, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: uiColors.surfaceElevated,
    borderRadius: uiRadius.xl,
    borderWidth: 1,
    borderColor: uiColors.border,
  },
  padded: {
    padding: uiSpacing.lg,
  },
  elevated: {
    ...uiShadows.soft,
  },
});
