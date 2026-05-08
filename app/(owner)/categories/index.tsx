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
  MenuCategoryResponse,
  deleteCategory,
  getCategoriesByRestaurant,
} from "@/services/menuCategoryService";

export default function OwnerCategoriesScreen() {
  const router = useRouter();
  const { restaurantId } = useLocalSearchParams<{ restaurantId?: string }>();

  const ownerCategoryCreateRoute = {
    pathname: "/(owner)/categories/create",
    params: { restaurantId: restaurantId ?? "" },
  } as unknown as Href;

  const {
    items: categories,
    isLoading,
    error,
    deletingId,
    refresh: loadCategories,
    confirmDelete,
  } = useCrudCollection<MenuCategoryResponse>({
    loadItems: async () => {
      if (!restaurantId) {
          throw new Error("Restaurant ID bulunamadı.");
      }

      return getCategoriesByRestaurant(restaurantId);
    },
    loadErrorMessage: "Kategori verileri yüklenemedi. Lütfen tekrar deneyin.",
    deleteItem: async (category) => deleteCategory(category.id),
    getItemId: (category) => category.id,
    getDeleteLabel: (category) => category.name,
    deleteConfirmTitle: "Kategoriyi sil",
    deleteSuccessMessage: "Kategori kaydı silindi.",
    deleteErrorMessage: "Kategori silinemedi. Lütfen tekrar deneyin.",
  });

  useFocusEffect(
    useCallback(() => {
      if (restaurantId) {
        loadCategories();
      }
    }, [restaurantId, loadCategories])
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
        <LoadingState message="Kategoriler yükleniyor..." />
      </Screen>
    );
  }

  if (error) {
    return (
      <Screen padded={false}>
        <ErrorState message={error} onRetry={loadCategories} />
      </Screen>
    );
  }

  return (
    <Screen padded={false}>
      <FlatList
        data={categories}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.content}
        renderItem={({ item }) => (
          <Card style={styles.categoryCard}>
            <View style={styles.cardHeader}>
              <View style={styles.headerText}>
                <Text style={styles.categoryName}>{item.name}</Text>
                <Text style={styles.description}>
                  Restoran: {item.restaurantName}
                </Text>
              </View>
              <Badge
                variant={item.active ? "delivered" : "cancelled"}
                label={item.active ? "Aktif" : "Pasif"}
              />
            </View>

            <View style={styles.metaGroup}>
              <Text style={styles.metaText}>
                Restoran: {item.restaurantName}
              </Text>
            </View>

            <View style={styles.actions}>
              <Button
                title="Düzenle"
                variant="secondary"
                onPress={() =>
                  router.push(
                    {
                      pathname: "/(owner)/categories/edit/[id]",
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

              <Button
                title="Menüler"
                onPress={() =>
                  router.push(
                    {
                      pathname: "/(owner)/menus",
                      params: { restaurantId },
                    } as unknown as Href
                  )
                }
                disabled={deletingId === item.id}
              />
            </View>
          </Card>
        )}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.headerTextBlock}>
              <Text style={styles.eyebrow}>OWNER CATEGORIES</Text>
              <Text style={styles.title}>Kategoriler</Text>
              <Text style={styles.subtitle}>
                Seçili restorana ait kategori kayıtlarını buradan takip
                edebilirsin.
              </Text>
            </View>

            <Button
              title="Yeni kategori ekle"
              onPress={() => router.push(ownerCategoryCreateRoute)}
            />
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon="--"
            title="Kategori bulunamadı"
            message="Bu restorana ait kategori kaydı olmadığı için listelenecek veri yok."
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
  categoryCard: {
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
  categoryName: {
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
