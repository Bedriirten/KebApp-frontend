import { StyleSheet, Text, View } from "react-native";

import { uiColors, uiRadius, uiTypography } from "./theme";

type BadgeVariant = "pending" | "preparing" | "ready" | "delivered" | "cancelled";

type BadgeProps = {
  variant: BadgeVariant;
  label?: string;
};

const badgeMap: Record<
  BadgeVariant,
  { label: string; backgroundColor: string; textColor: string }
> = {
  pending: {
    label: "Beklemede",
    backgroundColor: uiColors.warningBg,
    textColor: uiColors.warningText,
  },
  preparing: {
    label: "Hazırlanıyor",
    backgroundColor: uiColors.infoBg,
    textColor: uiColors.infoText,
  },
  ready: {
    label: "Hazır",
    backgroundColor: uiColors.infoBg,
    textColor: uiColors.infoText,
  },
  delivered: {
    label: "Teslim edildi",
    backgroundColor: uiColors.successBg,
    textColor: uiColors.successText,
  },
  cancelled: {
    label: "İptal edildi",
    backgroundColor: uiColors.errorBg,
    textColor: uiColors.errorText,
  },
};

export function Badge({ variant, label }: BadgeProps) {
  const config = badgeMap[variant];

  return (
    <View style={[styles.container, { backgroundColor: config.backgroundColor }]}>
      <Text style={[styles.label, { color: config.textColor }]}>{label ?? config.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: "flex-start",
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: uiRadius.pill,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.55)",
  },
  label: {
    ...uiTypography.caption,
    fontWeight: "800",
  },
});
