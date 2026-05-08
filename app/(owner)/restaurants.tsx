import { useCallback } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { Href, useFocusEffect, useRouter } from "expo-router";

import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  Screen,
} from "../../components/ui";
import { useCrudCollection } from "../../hooks/useCrudPattern";
import {
  RestaurantResponse,
  deleteRestaurant,
  getOwnerRestaurants,
} from "../../services/restaurantService";

function formatCurrency(value: number) {
  return `${value.toFixed(2)} TL`;
}

function formatDate(value?: string | null) {
  if (!value) return "-";

  const date = new Date(value);

  if (isNaN(date.getTime())) {
    return "-";
  }

  return new Intl.DateTimeFormat("tr-TR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default function OwnerRestaurantsScreen() {
  const router = useRouter();
  const ownerRestaurantCreateRoute = "/(owner)/restaurants/create" as Href;
  const {
    items: restaurants,
    isLoading,
    error,
    deletingId,
    refresh: loadRestaurants,
    confirmDelete,
  } = useCrudCollection<RestaurantResponse>({
    loadItems: getOwnerRestaurants,
    loadErrorMessage: "Restoran verileri yüklenemedi. Lütfen tekrar deneyin.",
    deleteItem: async (restaurant) => deleteRestaurant(restaurant.id),
    getItemId: (restaurant) => restaurant.id,
    getDeleteLabel: (restaurant) => restaurant.name,
    deleteConfirmTitle: "Restoranı sil",
    deleteSuccessMessage: "Restoran kaydı silindi.",
    deleteErrorMessage: "Restoran silinemedi. Lütfen tekrar deneyin.",
  });

  useFocusEffect(
    useCallback(() => {
      loadRestaurants();
    }, [loadRestaurants])
  );

  if (isLoading) {
    return (
      <Screen padded={false}>
        <LoadingState message="Restoranlar yükleniyor..." />
      </Screen>
    );
  }

  if (error) {
    return (
      <Screen padded={false}>
        <ErrorState message={error} onRetry={loadRestaurants} />
      </Screen>
    );
  }

  return (
    <Screen padded={false}>
      <FlatList
        data={restaurants}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.content}
        renderItem={({ item }) => (
          <Card style={styles.restaurantCard}>
            <View style={styles.cardHeader}>
              <View style={styles.headerText}>
                <Text style={styles.restaurantName}>{item.name}</Text>
                {item.description ? (
                  <Text style={styles.description}>{item.description}</Text>
                ) : null}
              </View>
              <Badge
                variant={item.active ? "delivered" : "cancelled"}
                label={item.active ? "Aktif" : "Pasif"}
              />
            </View>

            <View style={styles.metaGroup}>
              {item.address ? (
                <Text style={styles.metaText}>Adres: {item.address}</Text>
              ) : null}
              <Text style={styles.metaText}>
                Minimum sipariş: {formatCurrency(item.minimumOrderAmount)}
              </Text>
              <Text style={styles.metaText}>
                Teslimat: {item.deliveryAvailable ? "Var" : "Yok"}
              </Text>
              <Text style={styles.metaText}>Saatler: {item.openingHours}</Text>
              <Text style={styles.metaText}>
                Oluşturulma: {formatDate(item.createdAt)}
              </Text>
              <Text style={styles.metaText}>
                Son güncelleme: {formatDate(item.updatedAt)}
              </Text>
            </View>

            <View style={styles.actions}>
              <Button
                title="Düzenle"
                variant="secondary"
                onPress={() =>
                  router.push(
                    {
                      pathname: "/(owner)/restaurants/edit/[id]",
                      params: { id: item.id },
                    } as unknown as Href
                  )
                }
                disabled={deletingId === item.id}
              />
              <Button
                title="Sil"
                variant="danger"
                onPress={() => confirmDelete(item)}
                loading={deletingId === item.id}
                disabled={Boolean(deletingId) && deletingId !== item.id}
              />
              <Button
                title="Kategoriler"
                onPress={() =>
                  router.push(
                    {
                      pathname: "/(owner)/categories",
                      params: { restaurantId: item.id },
                    } as unknown as Href
                  )
                }
              />
              <Button
                title="Siparişler"
                variant="secondary"
                onPress={() =>
                  router.push(
                    {
                      pathname: "/(owner)/orders",
                      params: { restaurantId: item.id },
                    } as unknown as Href
                  )
                }
              />
            </View>

          </Card>
        )}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.headerTextBlock}>
              <Text style={styles.eyebrow}>OWNER RESTAURANTS</Text>
              <Text style={styles.title}>Restoranlarım</Text>
              <Text style={styles.subtitle}>
                Backend&apos;den gelen restoran kayıtlarını buradan takip
                edebilirsin.
              </Text>
            </View>
            <Button
              title="Yeni restoran ekle"
              onPress={() => router.push(ownerRestaurantCreateRoute)}
            />
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon="🏪"
            title="Restoran bulunamadı"
            message="Hesabınıza ait restoran kaydı olmadığı için listelenecek veri yok."
          />
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 16,
    gap: 16,
    paddingBottom: 32,
  },
  header: {
    gap: 14,
  },
  headerTextBlock: {
    gap: 6,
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
  restaurantCard: {
    gap: 14,
  },
  actions: {
    gap: 10,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
  },
  headerText: {
    flex: 1,
    gap: 6,
  },
  restaurantName: {
    fontSize: 22,
    fontWeight: "800",
    color: "#1f1f1f",
  },
  description: {
    fontSize: 14,
    lineHeight: 21,
    color: "#5c564d",
  },
  metaGroup: {
    gap: 6,
  },
  metaText: {
    fontSize: 14,
    color: "#444",
  },
});
