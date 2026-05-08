import { useCallback } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import { Href, useRouter } from "expo-router";

import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  Screen,
} from "../../components/ui";
import { useOwnerDashboard } from "../../hooks/useOwnerDashboard";
import { useAuthStore } from "../../store/authStore";

function formatCurrency(value: number) {
  return `${value.toFixed(2)} TL`;
}

export default function OwnerHomeScreen() {
  const router = useRouter();
  const ownerRestaurantsRoute = "/(owner)/restaurants" as Href;
  const logout = useAuthStore((state) => state.logout);
  const confirmLogout = useCallback(() => {
    Alert.alert("Çıkış", "Çıkmak istediğinize emin misiniz?", [
      { text: "Hayır", style: "cancel" },
      { text: "Evet", style: "destructive", onPress: logout },
    ]);
  }, [logout]);
  const {
    isLoading,
    error,
    dashboardData,
    primaryRestaurant,
    loadDashboard,
  } = useOwnerDashboard();

  if (isLoading) {
    return (
      <Screen padded={false}>
        <LoadingState message="Owner dashboard hazırlanıyor..." />
      </Screen>
    );
  }

  if (error) {
    return (
      <Screen padded={false}>
        <ErrorState message={error} onRetry={loadDashboard} />
      </Screen>
    );
  }

  if (!dashboardData || dashboardData.restaurants.length === 0) {
    return (
      <Screen scrollable contentContainerStyle={styles.emptyScreen}>
        <EmptyState
          icon="🏪"
          title="Restoran bulunamadı"
          message="Hesabınıza ait restoran kaydı olmadığı için owner paneli gösterilemiyor."
        />
        <Button title="Tekrar Dene" onPress={loadDashboard} />
      </Screen>
    );
  }

  return (
    <Screen scrollable contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View style={styles.headerTextBlock}>
            <Text style={styles.eyebrow}>OWNER PANEL</Text>
            <Text style={styles.title}>Restoran Yönetim Paneli</Text>
          </View>
          <Button
            title="Çıkış"
            variant="secondary"
            onPress={confirmLogout}
            style={styles.logoutButton}
          />
        </View>
        <Text style={styles.subtitle}>
          Restoranlarını ve sipariş yoğunluğunu tek ekrandan takip et.
        </Text>
      </View>

      <View style={styles.summaryGrid}>
        <Card style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Toplam restoran</Text>
          <Text style={styles.summaryValue}>
            {dashboardData.restaurants.length}
          </Text>
        </Card>

        <Card style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Aktif sipariş</Text>
          <Text style={styles.summaryValue}>
            {dashboardData.activeOrdersCount}
          </Text>
        </Card>

        <Card style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Pending sipariş</Text>
          <Text style={styles.summaryValue}>
            {dashboardData.pendingOrdersCount}
          </Text>
        </Card>

        <Card style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Revenue özeti</Text>
          <Text style={styles.summaryValue}>
            {formatCurrency(dashboardData.revenueTotal)}
          </Text>
        </Card>
      </View>

      {primaryRestaurant ? (
        <Card style={styles.restaurantCard}>
          <View style={styles.restaurantHeader}>
            <View style={styles.restaurantInfo}>
              <Text style={styles.restaurantName}>{primaryRestaurant.name}</Text>
              <Text style={styles.restaurantDescription}>
                {primaryRestaurant.description}
              </Text>
            </View>
            <Badge
              variant={primaryRestaurant.active ? "delivered" : "cancelled"}
              label={primaryRestaurant.active ? "Aktif" : "Pasif"}
            />
          </View>

          <View style={styles.restaurantMeta}>
            <Text style={styles.metaText}>Adres: {primaryRestaurant.address}</Text>
            <Text style={styles.metaText}>
              Saatler: {primaryRestaurant.openingHours}
            </Text>
            <Text style={styles.metaText}>
              Minimum sipariş:{" "}
              {formatCurrency(primaryRestaurant.minimumOrderAmount)}
            </Text>
          </View>
        </Card>
      ) : null}

      <Card style={styles.insightCard}>
        <Text style={styles.sectionTitle}>Günlük Özet</Text>
        <Text style={styles.insightText}>
          Bugün sistemde görünen toplam sipariş sayısı:{" "}
          {dashboardData.latestOrdersCount}
        </Text>
        <Text style={styles.insightText}>
          En fazla dikkat isteyen alan: {dashboardData.pendingOrdersCount} adet
          bekleyen sipariş.
        </Text>
      </Card>

      <Card style={styles.actionsCard}>
        <Text style={styles.sectionTitle}>Hızlı Aksiyonlar</Text>
        <View style={styles.actionsList}>
          <Button
            title="Restoranlarım"
            onPress={() => router.push(ownerRestaurantsRoute)}
          />
          <Button
            title="Siparişleri Yönet"
            variant="secondary"
            onPress={() =>
              primaryRestaurant
                ? router.push(
                  {
                    pathname: "/(owner)/orders",
                    params: { restaurantId: primaryRestaurant.id },
                  } as unknown as Href
                )
                : undefined
            }
            disabled={!primaryRestaurant}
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
  emptyScreen: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 24,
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
  summaryGrid: {
    gap: 12,
  },
  summaryCard: {
    gap: 6,
  },
  summaryLabel: {
    fontSize: 14,
    color: "#6b675f",
  },
  summaryValue: {
    fontSize: 26,
    fontWeight: "800",
    color: "#1f1f1f",
  },
  restaurantCard: {
    gap: 14,
  },
  restaurantHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
  },
  restaurantInfo: {
    flex: 1,
    gap: 6,
  },
  restaurantName: {
    fontSize: 22,
    fontWeight: "800",
    color: "#1f1f1f",
  },
  restaurantDescription: {
    fontSize: 14,
    lineHeight: 21,
    color: "#5c564d",
  },
  restaurantMeta: {
    gap: 6,
  },
  metaText: {
    fontSize: 14,
    color: "#444",
  },
  insightCard: {
    gap: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#222",
  },
  insightText: {
    fontSize: 14,
    lineHeight: 21,
    color: "#5c564d",
  },
  actionsCard: {
    gap: 14,
  },
  actionsList: {
    gap: 10,
  },
});
