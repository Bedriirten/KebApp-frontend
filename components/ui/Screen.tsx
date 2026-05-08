import type { ReactNode } from "react";
import { ScrollView, StyleProp, StyleSheet, View, ViewStyle } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { uiColors, uiSpacing } from "./theme";

type ScreenProps = {
  children: ReactNode;
  scrollable?: boolean;
  padded?: boolean;
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
};

function BackgroundAccents() {
  return (
    <>
      <View pointerEvents="none" style={[styles.accentBlob, styles.topBlob]} />
      <View pointerEvents="none" style={[styles.accentBlob, styles.bottomBlob]} />
    </>
  );
}

export function Screen({
  children,
  scrollable = false,
  padded = true,
  style,
  contentContainerStyle,
}: ScreenProps) {
  const wrapperStyles = [styles.safeArea, style];
  const innerStyles = [padded && styles.contentPadding, contentContainerStyle];

  if (scrollable) {
    return (
      <SafeAreaView style={wrapperStyles}>
        <BackgroundAccents />
        <ScrollView
          contentContainerStyle={innerStyles}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={wrapperStyles}>
      <BackgroundAccents />
      <View style={[styles.fill, innerStyles]}>{children}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: uiColors.background,
    overflow: "hidden",
  },
  fill: {
    flex: 1,
  },
  contentPadding: {
    padding: uiSpacing.md,
  },
  accentBlob: {
    position: "absolute",
    width: 180,
    height: 180,
    borderRadius: 90,
    opacity: 0.28,
  },
  topBlob: {
    top: -90,
    right: -70,
    backgroundColor: uiColors.primarySoft,
  },
  bottomBlob: {
    left: -110,
    bottom: -110,
    backgroundColor: uiColors.amberSoft,
  },
});
