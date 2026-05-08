import { useCallback, useEffect, useState } from "react";
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useRouter } from "expo-router";

import {
  Badge,
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  Screen,
} from "../../components/ui";
import {
  OrderItemResponse,
  OrderResponse,
  getMyOrdersList,
} from "../../services/orderService";

function getBadgeProps(status: OrderResponse["status"]) {
  switch (status) {
    case "CREATED":
      return { variant: "pending" as const, label: "Beklemede" };
    case "CONFIRMED":
      return { variant: "pending" as const, label: "Onaylandı" };
    case "PREPARING":
      return { variant: "preparing" as const, label: "Hazırlanıyor" };
    case "READY":
      return { variant: "ready" as const, label: "Hazır" };
    case "DELIVERED":
      return { variant: "delivered" as const, label: "Teslim edildi" };
    case "CANCELLED":
      return { variant: "cancelled" as const, label: "İptal edildi" };
  }
}

function formatCurrency(value: number) {
  return `${value.toFixed(2)} TL`;
}

function formatDate(value?: string | null) {
  if (!value) {
    return "Tarih yok";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Tarih yok";
  }

  return new Intl.DateTimeFormat("tr-TR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function renderOrderItem(item: OrderItemResponse) {
  return (
    <View key={`${item.menuId}-${item.menuName}`} style={styles.itemRow}>
      <View style={styles.itemTextBlock}>
        <Text style={styles.itemName}>{item.menuName}</Text>
        <Text style={styles.itemMeta}>
          {item.quantity} adet x {formatCurrency(item.priceAtOrderTime)}
        </Text>
      </View>
      <Text style={styles.itemTotal}>{formatCurrency(item.lineTotal)}</Text>
    </View>
  );
}

export default function OrdersScreen() {
  const router = useRouter();
  const [orders, setOrders] = useState<OrderResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadOrders = useCallback(async (refresh = false) => {
    if (refresh) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }

    try {
      const data = await getMyOrdersList({
        page: 0,
        size: 50,
        sort: "createdAt,desc",
      });
      setOrders(data);
      setError(null);
    } catch (error) {
      console.error("My orders load error:", error);
      setError("Siparişler yüklenemedi. Lütfen tekrar deneyin.");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const renderOrder = ({ item }: { item: OrderResponse }) => {
    const badgeProps = getBadgeProps(item.status);

    return (
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() =>
          router.push({
            pathname: "/(customer)/orders/[id]",
            params: { id: item.id },
          })
        }
      >
        <Card style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.cardTitleBlock}>
              <Text style={styles.restaurantName}>{item.restaurantName}</Text>
              <Text style={styles.orderDate}>{formatDate(item.createdAt)}</Text>
            </View>
            <Badge variant={badgeProps.variant} label={badgeProps.label} />
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Toplam tutar</Text>
            <Text style={styles.summaryValue}>{formatCurrency(item.totalPrice)}</Text>
          </View>

          <View style={styles.itemsSection}>
            <Text style={styles.sectionTitle}>Ürünler</Text>
            {item.items.map(renderOrderItem)}
          </View>
        </Card>
      </TouchableOpacity>
    );
  };

  if (isLoading) {
    return (
      <Screen padded={false}>
        <LoadingState message="Siparişler yükleniyor..." />
      </Screen>
    );
  }

  if (error) {
    return (
      <Screen padded={false}>
        <ErrorState message={error} onRetry={() => loadOrders()} />
      </Screen>
    );
  }

  return (
    <Screen padded={false}>
      <FlatList
        data={orders}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={renderOrder}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => loadOrders(true)}
            tintColor="#b7202d"
          />
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>Siparişlerim</Text>
            <Text style={styles.subtitle}>
              Geçmiş siparişlerini ve güncel durumlarını burada görebilirsin.
            </Text>
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            title="Henüz sipariş yok"
            message="İlk siparişini verdiğinde burada listelenecek."
            icon="📦"
          />
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  listContent: {
    padding: 20,
    gap: 16,
    paddingBottom: 32,
  },
  header: {
    marginBottom: 4,
  },
  title: {
    fontSize: 30,
    fontWeight: "700",
    color: "#1f1f1f",
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 21,
    color: "#6b675f",
  },
  card: {
    gap: 14,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
  },
  cardTitleBlock: {
    flex: 1,
    gap: 4,
  },
  restaurantName: {
    fontSize: 20,
    fontWeight: "700",
    color: "#222",
  },
  orderDate: {
    fontSize: 13,
    color: "#6b675f",
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#f7eddc",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  summaryLabel: {
    fontSize: 14,
    color: "#5c564d",
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: "700",
    color: "#222",
  },
  itemsSection: {
    gap: 10,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#4f4a43",
  },
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#efe4cf",
  },
  itemTextBlock: {
    flex: 1,
    gap: 4,
  },
  itemName: {
    fontSize: 15,
    fontWeight: "600",
    color: "#222",
  },
  itemMeta: {
    fontSize: 13,
    color: "#6b675f",
  },
  itemTotal: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1f1f1f",
  },
});
