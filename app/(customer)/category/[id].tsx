import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";

import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  Screen,
} from "../../../components/ui";
import { MenuResponse, getMenusByCategory } from "../../../services/customerService";
import { useCartStore } from "../../../store/cartStore";

export default function CategoryScreen() {
  const { id, restaurantId } = useLocalSearchParams();
  const router = useRouter();
  const [menus, setMenus] = useState<MenuResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addToCart = useCartStore((state) => state.addToCart);
  const cartItems = useCartStore((state) => state.items);
  const cartRestaurantId = useCartStore((state) => state.restaurantId);
  const clearCart = useCartStore((state) => state.clearCart);
  const totalItems = useCartStore((state) => state.getTotalItems());

  const load = useCallback(async (refresh = false) => {
    try {
      if (refresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      const data = id ? await getMenusByCategory(String(id)) : [];
      setMenus(data);
      setError(null);
    } catch (error) {
      console.error("Category menus load error:", error);
      setError("Menüler şu an yüklenemedi. Lütfen tekrar deneyin.");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleAddToCart = (item: MenuResponse) => {
    const selectedRestaurantId = String(restaurantId ?? "");

    if (!selectedRestaurantId) {
      Alert.alert("Restoran bilgisi eksik", "Lütfen restoran detayından tekrar deneyin.");
      return;
    }

    const addItem = () => {
      addToCart(
        {
          id: item.id,
          name: item.name,
          price: item.price ?? 0,
        },
        selectedRestaurantId
      );
      Alert.alert("Sepete eklendi", `${item.name} sepetinize eklendi.`);
    };

    if (
      cartItems.length > 0 &&
      cartRestaurantId &&
      cartRestaurantId !== selectedRestaurantId
    ) {
      Alert.alert(
        "Sepeti değiştir",
        "Sepetinde farklı bir restorandan ürünler var. Sepeti temizleyip bu restorandan devam etmek ister misin?",
        [
          { text: "Hayır", style: "cancel" },
          {
            text: "Evet",
            style: "destructive",
            onPress: () => {
              clearCart();
              addItem();
            },
          },
        ]
      );
      return;
    }

    addItem();
  };

  const renderItem = ({ item }: { item: MenuResponse }) => (
    <Card style={styles.card}>
      <View style={styles.topRow}>
        <Text style={styles.name}>{item.name}</Text>
        <View style={styles.priceBox}>
          <Text style={styles.price}>
            {item.price != null ? `${item.price.toFixed(2)} TL` : "-"}
          </Text>
        </View>
      </View>

      {item.description ? <Text style={styles.desc}>{item.description}</Text> : null}

      <Button title="Sepete Ekle" onPress={() => handleAddToCart(item)} />
    </Card>
  );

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
        <ErrorState message={error} onRetry={() => load()} />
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
        <Text style={styles.title}>KebApp</Text>
        <Text style={styles.subtitle}>Lezzetli menüler seni bekliyor</Text>
        <TouchableOpacity
          style={styles.cartBadge}
          onPress={() =>
            router.push({
              pathname: "/(customer)/cart",
              params: { restaurantId: String(restaurantId ?? "") },
            })
          }
        >
          <Text style={styles.cartText}>Sepet {totalItems}</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={menus}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={renderItem}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => load(true)}
            tintColor="#b7202d"
          />
        }
        ListEmptyComponent={
          <EmptyState
            icon="🍜"
            title="Menü bulunamadı"
            message="Bu kategoride şu an ürün yok."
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
    alignItems: "center",
    marginBottom: 16,
  },
  logo: {
    width: 60,
    height: 60,
    marginBottom: 6,
    borderRadius: 15,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: "#1f1f1f",
  },
  subtitle: {
    color: "#666",
    fontSize: 13,
    marginTop: 2,
  },
  list: {
    gap: 12,
  },
  card: {
    gap: 10,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  name: {
    flex: 1,
    fontSize: 16,
    fontWeight: "700",
    color: "#222",
  },
  priceBox: {
    backgroundColor: "#b7202d",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  price: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 12,
  },
  desc: {
    fontSize: 13,
    color: "#666",
  },
  cartBadge: {
    position: "absolute",
    top: 20,
    right: 20,
    backgroundColor: "#b7202d",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  cartText: {
    color: "#fff",
    fontWeight: "700",
  },
});
