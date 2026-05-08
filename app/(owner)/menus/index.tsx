import { useCallback } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import {
  Href,
  useFocusEffect,
  useLocalSearchParams,
  useRouter,
} from "expo-router";

import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  Screen,
} from "@/components/ui";
import { useCrudCollection } from "@/hooks/useCrudPattern";
import {
  MenuResponse,
  deleteOwnerMenu,
  getOwnerMenusByRestaurant,
} from "@/services/menuService";

function formatCurrency(value?: number | null) {
  if (value == null || Number.isNaN(value)) {
    return "-";
  }

  return `${value.toFixed(2)} TL`;
}

export default function OwnerMenusScreen() {
  const router = useRouter();
  const { restaurantId } = useLocalSearchParams<{ restaurantId?: string }>();
  const ownerMenuCreateRoute = {
    pathname: "/(owner)/menus/create",
    params: { restaurantId: restaurantId ?? "" },
  } as unknown as Href;
  const {
    items: menus,
    isLoading,
    error,
    deletingId,
    refresh: loadMenus,
    confirmDelete,
  } = useCrudCollection<MenuResponse>({
    loadItems: async () => {
      if (!restaurantId) {
          throw new Error("Restaurant ID bulunamadı.");
      }

      return getOwnerMenusByRestaurant(restaurantId);
    },
    loadErrorMessage: "Menü verileri yüklenemedi. Lütfen tekrar deneyin.",
    deleteItem: async (menu) => deleteOwnerMenu(menu.id),
    getItemId: (menu) => menu.id,
    getDeleteLabel: (menu) => menu.name,
    deleteConfirmTitle: "Menüyü sil",
    deleteSuccessMessage: "Menü kaydı silindi.",
    deleteErrorMessage: "Menü silinemedi. Lütfen tekrar deneyin.",
  });

  useFocusEffect(
    useCallback(() => {
      loadMenus();
    }, [loadMenus])
  );

  if (!restaurantId) {
    return (
      <Screen padded={false}>
        <ErrorState message="Restaurant ID bulunamadı." />
      </Screen>
    );
  }

  if (isLoading) {
    return (
      <Screen padded={false}>
        <LoadingState message="Menüler yükleniyor..." />
      </Screen>
    );
  }

  if (error) {
    return (
      <Screen padded={false}>
        <ErrorState message={error} onRetry={loadMenus} />
      </Screen>
    );
  }

  return (
    <Screen padded={false}>
      <FlatList
        data={menus}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.content}
        renderItem={({ item }) => (
          <Card style={styles.menuCard}>
            <View style={styles.cardHeader}>
              <View style={styles.headerText}>
                <Text style={styles.menuName}>{item.name}</Text>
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
              <Text style={styles.metaText}>
                Fiyat: {formatCurrency(item.price)}
              </Text>
              <Text style={styles.metaText}>
                Kategori: {item.categoryName ?? "-"}
              </Text>
            </View>

            <View style={styles.actions}>
              <Button
                title="Düzenle"
                variant="secondary"
                onPress={() =>
                  router.push(
                    {
                      pathname: "/(owner)/menus/edit/[id]",
                      params: {
                        id: item.id,
                        restaurantId,
                      },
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
            </View>
          </Card>
        )}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.headerTextBlock}>
              <Text style={styles.eyebrow}>OWNER MENUS</Text>
              <Text style={styles.title}>Menüler</Text>
              <Text style={styles.subtitle}>
                Seçili restorana ait menü ürünlerini buradan takip
                edebilirsin.
              </Text>
            </View>
            <Button
              title="Yeni menü ekle"
              onPress={() => router.push(ownerMenuCreateRoute)}
            />
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon="--"
            title="Menü bulunamadı"
            message="Bu restorana ait menü kaydı olmadığı için listelenecek veri yok."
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
  menuCard: {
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
  menuName: {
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
