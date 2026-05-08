import { useCallback } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";

import { Button, Card, Screen } from "../../components/ui";
import { useAuthStore } from "../../store/authStore";

export default function CustomerHomeScreen() {
  const router = useRouter();
  const logout = useAuthStore((state) => state.logout);
  const confirmLogout = useCallback(() => {
    Alert.alert("Çıkış", "Çıkmak istediğinize emin misiniz?", [
      { text: "Hayır", style: "cancel" },
      { text: "Evet", style: "destructive", onPress: logout },
    ]);
  }, [logout]);

  return (
    <Screen scrollable contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View style={styles.headerTextBlock}>
            <Text style={styles.eyebrow}>CUSTOMER PANEL</Text>
            <Text style={styles.title}>KebApp</Text>
          </View>
          <Button
            title="Çıkış"
            variant="secondary"
            onPress={confirmLogout}
            style={styles.logoutButton}
          />
        </View>
        <Text style={styles.subtitle}>
          Restoranları keşfet, sepetini hazırla ve siparişlerini takip et.
        </Text>
      </View>

      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>Hızlı Aksiyonlar</Text>
        <View style={styles.actions}>
          <Button
            title="Restoranları Gör"
            onPress={() => router.push("/(customer)/restaurants")}
          />
          <Button
            title="Siparişlerim"
            variant="secondary"
            onPress={() => router.push("/(customer)/orders")}
          />
        </View>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 16,
    gap: 16,
  },
  header: {
    gap: 6,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
  },
  headerTextBlock: {
    flex: 1,
    gap: 6,
  },
  logoutButton: {
    minHeight: 36,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: "700",
    color: "#b7202d",
    letterSpacing: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#1f1f1f",
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: "#6b675f",
  },
  card: {
    gap: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#222",
  },
  actions: {
    gap: 10,
  },
});
