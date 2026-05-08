import { useCallback, useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import {
  useFocusEffect,
  useLocalSearchParams,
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
import { useCrudCollection, useCrudMutation } from "@/hooks/useCrudPattern";
import {
  OrderResponse,
  OrderStatus,
  getOwnerOrdersByRestaurant,
  updateOwnerOrderStatus,
} from "@/services/orderService";
import {
  OWNER_ORDER_STATUS_OPTIONS,
  getOrderStatusBadge,
} from "@/utils/orderStatus";

type OrderStatusFormValues = {
  orderId: string;
  status: OrderStatus;
};

function formatCurrency(value: number) {
  return `${value.toFixed(2)} TL`;
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return new Intl.DateTimeFormat("tr-TR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function getShortId(id: string) {
  return id.length > 8 ? id.slice(0, 8) : id;
}

function getItemsSummary(order: OrderResponse) {
  if (order.items.length === 0) {
    return "Ürün bulunmuyor";
  }

  return order.items
    .slice(0, 3)
    .map((item) => `${item.quantity}x ${item.menuName}`)
    .join(", ");
}

function validateStatusUpdate(values: OrderStatusFormValues) {
  const errors: Partial<Record<keyof OrderStatusFormValues, string>> = {};

  if (!values.orderId) {
    errors.orderId = "Sipariş kimliği bulunamadı.";
  }

  if (!values.status) {
    errors.status = "Status seçimi zorunludur.";
  }

  return errors;
}

export default function OwnerOrdersScreen() {
  const { restaurantId } = useLocalSearchParams<{ restaurantId?: string }>();
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const {
    items: orders,
    isLoading,
    error,
    refresh: loadOrders,
  } = useCrudCollection<OrderResponse>({
    loadItems: async () => {
      if (!restaurantId) {
        throw new Error("Restaurant ID bulunamadı.");
      }

      return getOwnerOrdersByRestaurant(restaurantId);
    },
    loadErrorMessage: "Sipariş verileri yüklenemedi. Lütfen tekrar deneyin.",
  });
  const {
    submitError,
    isSubmitting,
    submitForm,
    clearSubmitError,
  } = useCrudMutation({
    validate: validateStatusUpdate,
    submit: async (values: OrderStatusFormValues) =>
      updateOwnerOrderStatus(values.orderId, values.status),
    submitErrorMessage:
      "Sipariş durumu güncellenemedi. Lütfen tekrar deneyin.",
  });

  useFocusEffect(
    useCallback(() => {
      loadOrders();
    }, [loadOrders])
  );

  async function handleStatusUpdate(orderId: string, status: OrderStatus) {
    setUpdatingOrderId(orderId);
    clearSubmitError();

    const result = await submitForm({ orderId, status });

    if (result) {
      await loadOrders();
    }

    setUpdatingOrderId(null);
  }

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
        <LoadingState message="Siparişler yükleniyor..." />
      </Screen>
    );
  }

  if (error) {
    return (
      <Screen padded={false}>
        <ErrorState message={error} onRetry={loadOrders} />
      </Screen>
    );
  }

  return (
    <Screen padded={false}>
      <FlatList
        data={orders}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.content}
        renderItem={({ item }) => {
          const badgeProps = getOrderStatusBadge(item.status);
          const isUpdating = updatingOrderId === item.id;

          return (
            <Card style={styles.orderCard}>
              <View style={styles.cardHeader}>
                <View style={styles.headerText}>
                  <Text style={styles.orderTitle}>
                    Sipariş #{getShortId(item.id)}
                  </Text>
                  <Text style={styles.description}>
                    {formatDate(item.createdAt)}
                  </Text>
                </View>
                <Badge variant={badgeProps.variant} label={badgeProps.label} />
              </View>

              <View style={styles.metaGroup}>
                <Text style={styles.metaText}>
                  Müşteri ID: {getShortId(item.customerId)}
                </Text>
                <Text style={styles.metaText}>
                  Toplam: {formatCurrency(item.totalPrice)}
                </Text>
                <Text style={styles.metaText}>
                Ürün sayısı: {item.items.length}
                </Text>
                <Text style={styles.metaText}>
                Özet: {getItemsSummary(item)}
                </Text>
              </View>

              <View style={styles.statusActions}>
              <Text style={styles.sectionTitle}>Durum güncelle</Text>
                {OWNER_ORDER_STATUS_OPTIONS.map((option) => (
                  <Button
                    key={option.status}
                    title={option.label}
                    variant={
                      option.status === "CANCELLED"
                        ? "danger"
                        : item.status === option.status
                          ? "primary"
                          : "secondary"
                    }
                    onPress={() => handleStatusUpdate(item.id, option.status)}
                    loading={isUpdating && isSubmitting}
                    disabled={
                      item.status === option.status ||
                      (Boolean(updatingOrderId) && !isUpdating)
                    }
                  />
                ))}
              </View>
            </Card>
          );
        }}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.headerTextBlock}>
              <Text style={styles.eyebrow}>OWNER ORDERS</Text>
              <Text style={styles.title}>Siparişler</Text>
              <Text style={styles.subtitle}>
                Seçili restorana gelen siparişleri ve durumlarını buradan
                yönetebilirsin.
              </Text>
            </View>
            <Button title="Yenile" variant="secondary" onPress={loadOrders} />
            {submitError ? (
              <ErrorState fullScreen={false} message={submitError} />
            ) : null}
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon="--"
            title="Sipariş bulunamadı"
            message="Bu restorana ait sipariş kaydı olmadığı için listelenecek veri yok."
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
  orderCard: {
    gap: 14,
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
  orderTitle: {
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
  statusActions: {
    gap: 10,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#222",
  },
});
