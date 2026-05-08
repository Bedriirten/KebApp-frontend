import { StyleSheet, Text, View } from "react-native";

import { Button } from "./Button";
import { uiColors, uiRadius, uiShadows, uiSpacing, uiTypography } from "./theme";

type ErrorStateProps = {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
  fullScreen?: boolean;
};

export function ErrorState({
  title = "Bir sorun oluştu",
  message,
  onRetry,
  retryLabel = "Tekrar dene",
  fullScreen = true,
}: ErrorStateProps) {
  return (
    <View style={[styles.container, !fullScreen && styles.inlineContainer]}>
      <View style={styles.contentCard}>
        <View style={styles.iconBubble}>
          <Text style={styles.icon}>!</Text>
        </View>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.message}>{message}</Text>
        {onRetry ? <Button title={retryLabel} onPress={onRetry} style={styles.button} /> : null}
      </View>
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
    padding: 0,
    alignItems: "stretch",
  },
  contentCard: {
    width: "100%",
    alignItems: "center",
    padding: uiSpacing.xl,
    borderRadius: uiRadius.xxl,
    borderWidth: 1,
    borderColor: uiColors.errorBg,
    backgroundColor: uiColors.surfaceElevated,
    ...uiShadows.soft,
  },
  iconBubble: {
    width: 48,
    height: 48,
    borderRadius: uiRadius.pill,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: uiSpacing.sm,
    backgroundColor: uiColors.dangerSoft,
  },
  icon: {
    fontSize: 24,
    fontWeight: "900",
    color: uiColors.danger,
  },
  title: {
    ...uiTypography.sectionTitle,
    color: uiColors.danger,
    textAlign: "center",
  },
  message: {
    marginTop: uiSpacing.xs,
    ...uiTypography.body,
    color: uiColors.textMuted,
    textAlign: "center",
  },
  button: {
    marginTop: uiSpacing.md,
    minWidth: 150,
    alignSelf: "center",
  },
});
