import { useCallback, useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";

import {
  Badge,
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  Screen,
} from "../../../components/ui";
import {
  OrderItemResponse,
  OrderResponse,
  getOrderById,
} from "../../../services/orderService";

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

function formatDate(value: string) {
  return new Intl.DateTimeFormat("tr-TR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function renderOrderItem(item: OrderItemResponse) {
  return (
    <Card key={`${item.menuId}-${item.menuName}`} style={styles.itemCard}>
      <View style={styles.itemHeader}>
        <Text style={styles.itemName}>{item.menuName}</Text>
        <Text style={styles.itemLineTotal}>{formatCurrency(item.lineTotal)}</Text>
      </View>
      <View style={styles.itemMetaRow}>
        <Text style={styles.itemMeta}>Adet: {item.quantity}</Text>
        <Text style={styles.itemMeta}>
          Birim fiyat: {formatCurrency(item.priceAtOrderTime)}
        </Text>
      </View>
    </Card>
  );
}

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [order, setOrder] = useState<OrderResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOrder = useCallback(async () => {
    if (!id) {
      setOrder(null);
      setError("Sipariş bilgisi bulunamadı.");
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      const data = await getOrderById(String(id));
      setOrder(data);
      setError(null);
    } catch (error) {
      console.error("Order detail load error:", error);
      setError("Sipariş detayı yüklenemedi. Lütfen tekrar deneyin.");
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  if (isLoading) {
    return (
      <Screen padded={false}>
        <LoadingState message="Sipariş detayı yükleniyor..." />
      </Screen>
    );
  }

  if (error) {
    return (
      <Screen padded={false}>
        <ErrorState message={error} onRetry={loadOrder} />
      </Screen>
    );
  }

  if (!order) {
    return (
      <Screen padded={false}>
        <EmptyState
          title="Sipariş bulunamadı"
          message="Bu sipariş kaydı mevcut değil veya listede yer almıyor."
          icon="📦"
        />
      </Screen>
    );
  }

  const badgeProps = getBadgeProps(order.status);

  return (
    <Screen padded={false} style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Card style={styles.headerCard}>
          <Text style={styles.restaurantName}>{order.restaurantName}</Text>
          <Badge variant={badgeProps.variant} label={badgeProps.label} />
          <Text style={styles.orderDate}>{formatDate(order.createdAt)}</Text>
        </Card>

        <Card style={styles.summaryCard}>
          <Text style={styles.sectionTitle}>Sipariş Özeti</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Sipariş numarası</Text>
            <Text style={styles.summaryValue}>{order.id}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Toplam tutar</Text>
            <Text style={styles.summaryValue}>{formatCurrency(order.totalPrice)}</Text>
          </View>
        </Card>

        <View style={styles.itemsSection}>
          <Text style={styles.sectionTitle}>Ürünler</Text>
          {order.items.length > 0 ? (
            order.items.map(renderOrderItem)
          ) : (
            <EmptyState
              title="Ürün bulunmuyor"
              message="Bu siparişte ürün bulunmuyor."
            />
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
    gap: 16,
    paddingBottom: 32,
  },
  headerCard: {
    gap: 10,
  },
  restaurantName: {
    fontSize: 24,
    fontWeight: "700",
    color: "#1f1f1f",
  },
  orderDate: {
    fontSize: 14,
    color: "#6b675f",
  },
  summaryCard: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#222",
  },
  summaryRow: {
    gap: 6,
  },
  summaryLabel: {
    fontSize: 13,
    color: "#6b675f",
  },
  summaryValue: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1f1f1f",
  },
  itemsSection: {
    gap: 12,
  },
  itemCard: {
    gap: 10,
  },
  itemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  itemName: {
    flex: 1,
    fontSize: 16,
    fontWeight: "700",
    color: "#222",
  },
  itemLineTotal: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1f1f1f",
  },
  itemMetaRow: {
    gap: 4,
  },
  itemMeta: {
    fontSize: 14,
    color: "#5c564d",
  },
});
