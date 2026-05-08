import { CartItem } from "../store/cartStore";
import { CreateOrderRequest } from "../services/orderService";

export const mapCartToOrderRequest = (
  restaurantId: string,
  cartItems: CartItem[]
): CreateOrderRequest => {
  return {
    restaurantId,
    items: cartItems.map((item) => ({
      menuId: item.id,
      quantity: item.quantity,
    })),
  };
};
