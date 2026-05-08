import { Alert, FlatList, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";

import { Button, Card, EmptyState, Screen } from "../../components/ui";
import { CartItem, useCartStore } from "../../store/cartStore";

export default function CartScreen() {
  const { restaurantId } = useLocalSearchParams<{ restaurantId?: string }>();
  const router = useRouter();
  const items = useCartStore((state) => state.items);
  const cartRestaurantId = useCartStore((state) => state.restaurantId);
  const removeFromCart = useCartStore((state) => state.removeFromCart);
  const addToCart = useCartStore((state) => state.addToCart);
  const decreaseQuantity = useCartStore((state) => state.decreaseQuantity);
  const clearCart = useCartStore((state) => state.clearCart);
  const totalPrice = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const handleCheckout = () => {
    if (!items.length) {
      Alert.alert("Sepet boş", "Checkout için sepete ürün ekleyin.");
      return;
    }

    const checkoutRestaurantId = cartRestaurantId ?? restaurantId;

    if (!checkoutRestaurantId) {
      Alert.alert(
        "Restoran bilgisi eksik",
        "Lütfen tekrar restoran menüsünden başlayın."
      );
      return;
    }

    router.push({
      pathname: "/(customer)/checkout",
      params: { restaurantId: String(checkoutRestaurantId) },
    });
  };

  const renderItem = ({ item }: { item: CartItem }) => (
    <Card style={styles.card}>
      <View style={styles.itemInfo}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.price}>
          {item.price.toFixed(2)} TL x {item.quantity}
        </Text>
      </View>

      <View style={styles.actions}>
        <Button title="-" style={styles.actionButton} onPress={() => decreaseQuantity(item.id)} />
        <Button
          title="+"
          style={styles.actionButton}
          onPress={() =>
            addToCart(
              {
                id: item.id,
                name: item.name,
                price: item.price,
              },
              cartRestaurantId ?? String(restaurantId ?? "")
            )
          }
        />
        <Button
          title="X"
          variant="danger"
          style={styles.actionButton}
          onPress={() => removeFromCart(item.id)}
        />
      </View>
    </Card>
  );

  return (
    <Screen style={styles.container}>
      <Text style={styles.title}>Sepetim</Text>

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <EmptyState
            icon="🛒"
            title="Sepetin boş"
            message="Ürün ekleyerek siparişe başlayabilirsin."
          />
        }
      />

      <View style={styles.footer}>
        <Text style={styles.total}>Toplam: {totalPrice.toFixed(2)} TL</Text>
        <Button title="Sepeti Temizle" variant="danger" onPress={clearCart} />
        <Button
          title="Ödeme Yap"
          onPress={handleCheckout}
          disabled={items.length === 0}
          style={styles.checkoutButton}
        />
      </View>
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
    marginBottom: 10,
    color: "#1f1f1f",
  },
  listContent: {
    paddingBottom: 12,
    gap: 10,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  itemInfo: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: "700",
  },
  price: {
    color: "#666",
    marginTop: 4,
  },
  actions: {
    flexDirection: "row",
    gap: 6,
  },
  actionButton: {
    minWidth: 38,
    minHeight: 38,
    paddingHorizontal: 0,
  },
  footer: {
    borderTopWidth: 1,
    borderColor: "#ddd",
    paddingTop: 10,
    marginTop: 10,
  },
  total: {
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 10,
  },
  checkoutButton: {
    marginTop: 10,
  },
});
