import { create } from "zustand";

export type CartItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
};

type CartState = {
  items: CartItem[];
  restaurantId: string | null;

  addToCart: (item: Omit<CartItem, "quantity">, restaurantId: string) => void;
  removeFromCart: (id: string) => void;
  decreaseQuantity: (id: string) => void;
  clearCart: () => void;

  getTotalPrice: () => number;
  getTotalItems: () => number;
};

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  restaurantId: null,

  addToCart: (item, restaurantId) =>
    set((state) => {
      const existing = state.items.find((i) => i.id === item.id);

      if (existing) {
        return {
          restaurantId,
          items: state.items.map((i) =>
            i.id === item.id
              ? { ...i, quantity: i.quantity + 1 }
              : i
          ),
        };
      }

      return {
        restaurantId,
        items: [...state.items, { ...item, quantity: 1 }],
      };
    }),

  removeFromCart: (id) =>
    set((state) => {
      const nextItems = state.items.filter((i) => i.id !== id);

      return {
        items: nextItems,
        restaurantId: nextItems.length > 0 ? state.restaurantId : null,
      };
    }),

  decreaseQuantity: (id) =>
    set((state) => {
      const nextItems = state.items
        .map((i) =>
          i.id === id ? { ...i, quantity: i.quantity - 1 } : i
        )
        .filter((i) => i.quantity > 0);

      return {
        items: nextItems,
        restaurantId: nextItems.length > 0 ? state.restaurantId : null,
      };
    }),

  clearCart: () => set({ items: [], restaurantId: null }),

  getTotalPrice: () => {
    return get().items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
  },

  getTotalItems: () => {
    return get().items.reduce((sum, item) => sum + item.quantity, 0);
  },
}));
