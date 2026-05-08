import { StyleSheet, Text, View } from "react-native";

import { uiColors, uiRadius, uiShadows, uiSpacing, uiTypography } from "./theme";

type EmptyStateProps = {
  title: string;
  message?: string;
  icon?: string;
};

export function EmptyState({ title, message, icon }: EmptyStateProps) {
  return (
    <View style={styles.container}>
      {icon ? (
        <View style={styles.iconBubble}>
          <Text style={styles.icon}>{icon}</Text>
        </View>
      ) : null}
      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    marginVertical: uiSpacing.md,
    paddingVertical: uiSpacing.xxl,
    paddingHorizontal: uiSpacing.lg,
    borderRadius: uiRadius.xxl,
    borderWidth: 1,
    borderColor: uiColors.border,
    backgroundColor: uiColors.surface,
    ...uiShadows.soft,
  },
  iconBubble: {
    width: 66,
    height: 66,
    borderRadius: uiRadius.pill,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: uiSpacing.sm,
    backgroundColor: uiColors.primarySoft,
    borderWidth: 1,
    borderColor: uiColors.white,
  },
  icon: {
    fontSize: 30,
  },
  title: {
    ...uiTypography.sectionTitle,
    color: uiColors.text,
    textAlign: "center",
  },
  message: {
    marginTop: uiSpacing.xs,
    ...uiTypography.body,
    color: uiColors.textMuted,
    textAlign: "center",
  },
});
