import { useCallback, useEffect, useState } from "react";
import {
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";

import { Card, EmptyState, ErrorState, LoadingState, Screen } from "../../../components/ui";
import {
  MenuCategoryResponse,
  RestaurantResponse,
  getAllActiveRestaurants,
  getRestaurantCategories,
} from "../../../services/customerService";

export default function RestaurantDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [restaurant, setRestaurant] = useState<RestaurantResponse | null>(null);
  const [categories, setCategories] = useState<MenuCategoryResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const restaurants = await getAllActiveRestaurants();
      const found = restaurants.find((item) => item.id === id);
      setRestaurant(found ?? null);

      if (id) {
        const data = await getRestaurantCategories(String(id));
        setCategories(data);
      } else {
        setCategories([]);
      }
    } catch (error) {
      console.error("Restaurant detail load error:", error);
      setError("Restoran detayı şu an yüklenemedi. Lütfen tekrar deneyin.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return (
      <Screen padded={false}>
        <LoadingState message="Restoran detayı yükleniyor..." />
      </Screen>
    );
  }

  if (error) {
    return (
      <Screen padded={false}>
        <ErrorState message={error} onRetry={load} />
      </Screen>
    );
  }

  if (!restaurant) {
    return (
      <Screen padded={false}>
        <EmptyState
          title="Restoran bulunamadı"
          message="Bu restoran kaydı mevcut değil."
          icon="🍽️"
        />
      </Screen>
    );
  }

  return (
    <Screen padded={false} style={styles.container}>
      <View style={styles.header}>
        <Image
          source={require("../../../assets/images/logo.png")}
          style={styles.logo}
        />
        <Text style={styles.title}>{restaurant.name}</Text>
        <Text style={styles.desc}>{restaurant.description}</Text>
        <Text style={styles.meta}>Adres: {restaurant.address}</Text>
        <Text style={styles.meta}>Saat: {restaurant.openingHours}</Text>
      </View>

      <Text style={styles.sectionTitle}>Kategoriler</Text>

      <FlatList
        data={categories}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() =>
              router.push({
                pathname: "/(customer)/category/[id]",
                params: { id: item.id, restaurantId: restaurant.id },
              })
            }
          >
            <Card>
              <Text style={styles.cardTitle}>{item.name}</Text>
            </Card>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <EmptyState
            title="Kategori bulunamadı"
            message="Bu restoran için henüz kategori yok."
            icon="📂"
          />
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  header: {
    marginBottom: 20,
    alignItems: "center",
  },
  logo: {
    width: 60,
    height: 60,
    marginBottom: 8,
    borderRadius: 15,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: "#1f1f1f",
  },
  desc: {
    color: "#666",
    textAlign: "center",
    marginTop: 4,
  },
  meta: {
    fontSize: 13,
    color: "#666",
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 10,
    color: "#222",
  },
  listContent: {
    paddingBottom: 40,
    gap: 10,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#222",
  },
});
