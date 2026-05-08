import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import { uiColors, uiRadius, uiShadows, uiSpacing, uiTypography } from "./theme";

type LoadingStateProps = {
  message?: string;
  fullScreen?: boolean;
};

export function LoadingState({
  message = "Yükleniyor...",
  fullScreen = true,
}: LoadingStateProps) {
  return (
    <View style={[styles.container, !fullScreen && styles.inlineContainer]}>
      <View style={styles.spinnerBubble}>
        <ActivityIndicator size="large" color={uiColors.primary} />
      </View>
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: uiSpacing.xl,
    backgroundColor: uiColors.background,
  },
  inlineContainer: {
    flex: 0,
    backgroundColor: "transparent",
    padding: uiSpacing.md,
  },
  spinnerBubble: {
    width: 62,
    height: 62,
    borderRadius: uiRadius.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: uiColors.surfaceElevated,
    borderWidth: 1,
    borderColor: uiColors.border,
    ...uiShadows.soft,
  },
  message: {
    marginTop: uiSpacing.md,
    ...uiTypography.body,
    color: uiColors.textMuted,
    textAlign: "center",
  },
});
