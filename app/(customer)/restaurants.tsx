import { useCallback, useEffect, useState } from "react";
import {
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useRouter } from "expo-router";

import { Card, EmptyState, ErrorState, LoadingState, Screen } from "../../components/ui";
import { getAllActiveRestaurants } from "../../services/customerService";
import { RestaurantResponse } from "../../services/restaurantService";

export default function CustomerRestaurantsScreen() {
  const router = useRouter();
  const [restaurants, setRestaurants] = useState<RestaurantResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadRestaurants = useCallback(async (refresh = false) => {
    if (refresh) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }

    try {
      const data = await getAllActiveRestaurants();
      setRestaurants(data);
      setError(null);
    } catch (error) {
      console.error("Restaurant list error:", error);
      setError("Restoranlar şu an yüklenemedi. Lütfen tekrar deneyin.");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadRestaurants();
  }, [loadRestaurants]);

  const renderItem = ({ item }: { item: RestaurantResponse }) => (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={() =>
        router.push({
          pathname: "/(customer)/restaurants/[id]",
          params: { id: item.id },
        })
      }
    >
      <Card style={styles.card}>
        <View style={styles.cardTop}>
          <Text style={styles.name}>{item.name}</Text>
          <View style={styles.deliveryBadge}>
            <Text style={styles.deliveryBadgeText}>
              {item.deliveryAvailable ? "Delivery" : "Pickup"}
            </Text>
          </View>
        </View>

        <Text style={styles.desc}>{item.description}</Text>
        <Text style={styles.meta}>Adres: {item.address}</Text>
        <Text style={styles.meta}>
          Min: {item.minimumOrderAmount.toFixed(2)} TL
        </Text>
        <Text style={styles.meta}>Saat: {item.openingHours}</Text>
      </Card>
    </TouchableOpacity>
  );

  if (isLoading) {
    return (
      <Screen padded={false}>
        <LoadingState message="KebApp hazırlanıyor..." />
      </Screen>
    );
  }

  if (error) {
    return (
      <Screen padded={false}>
        <ErrorState
          title="Bağlantı sorunu"
          message={error}
          onRetry={() => loadRestaurants()}
        />
      </Screen>
    );
  }

  return (
    <Screen padded={false}>
      <FlatList
        data={restaurants}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => loadRestaurants(true)}
            tintColor="#b7202d"
          />
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <Image
              source={require("../../assets/images/logo.png")}
              style={styles.logo}
            />
            <Text style={styles.title}>KebApp</Text>
            <Text style={styles.subtitle}>Aç, seç, sipariş ver</Text>
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon="🍽️"
            title="Restoran bulunamadı"
            message="Şu anda listelenecek restoran yok."
          />
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: {
    padding: 20,
    gap: 16,
  },
  header: {
    alignItems: "center",
    marginBottom: 20,
  },
  logo: {
    width: 70,
    height: 70,
    marginBottom: 8,
    borderRadius: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#1f1f1f",
  },
  subtitle: {
    fontSize: 14,
    color: "#777",
    marginTop: 4,
  },
  card: {
    gap: 8,
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  name: {
    flex: 1,
    fontSize: 18,
    fontWeight: "700",
    color: "#222",
  },
  deliveryBadge: {
    backgroundColor: "#b7202d",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  deliveryBadgeText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "600",
  },
  desc: {
    color: "#555",
  },
  meta: {
    fontSize: 13,
    color: "#666",
  },
});
