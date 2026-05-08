import { useState } from "react";
import { Alert, StyleSheet, Text } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";

import { Button, Card, Screen } from "../../components/ui";
import { createOrder } from "../../services/orderService";
import { useCartStore } from "../../store/cartStore";
import { mapCartToOrderRequest } from "../../utils/orderMapper";

export default function CheckoutScreen() {
  const { restaurantId } = useLocalSearchParams<{ restaurantId?: string }>();
  const router = useRouter();
  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const totalPrice = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);

  const handlePlaceOrder = async () => {
    if (!items.length) {
      Alert.alert("Sepet boş", "Sipariş vermek için sepete ürün ekleyin.");
      return;
    }

    if (!restaurantId) {
      Alert.alert("Hata", "Restoran bilgisi bulunamadı.");
      return;
    }

    try {
      setIsSubmitting(true);
      const payload = mapCartToOrderRequest(String(restaurantId), items);
      await createOrder(payload);
      clearCart();
      Alert.alert("Sipariş alındı", "Siparişiniz başarıyla oluşturuldu.", [
        {
          text: "Siparişlerime git",
          onPress: () => router.replace("/(customer)/orders"),
        },
      ]);
    } catch (error) {
      console.error("Order create failed:", error);
      Alert.alert("Hata", "Sipariş oluşturulamadı. Lütfen tekrar deneyin.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Screen style={styles.container}>
      <Text style={styles.title}>Ödeme</Text>
      <Text style={styles.subtitle}>Toplam: {totalPrice.toFixed(2)} TL</Text>
      <Card style={styles.infoCard}>
        <Text style={styles.infoText}>Ürün sayısı: {totalQuantity}</Text>
      </Card>
      <Button
        title="Siparişi Onayla"
        onPress={handlePlaceOrder}
        loading={isSubmitting}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: "#1f1f1f",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 16,
  },
  infoCard: {
    marginBottom: 16,
  },
  infoText: {
    color: "#444",
    fontSize: 14,
  },
});
