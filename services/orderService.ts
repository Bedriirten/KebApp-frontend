import api from "./api";

export type OrderStatus =
  | "CREATED"
  | "CONFIRMED"
  | "PREPARING"
  | "READY"
  | "DELIVERED"
  | "CANCELLED";

export type CreateOrderItemRequest = {
  menuId: string;
  quantity: number;
};

export type CreateOrderRequest = {
  restaurantId: string;
  items: CreateOrderItemRequest[];
};

export type UpdateOrderStatusRequest = {
  status: OrderStatus;
};

export type OrderItemResponse = {
  menuId: string;
  menuName: string;
  quantity: number;
  priceAtOrderTime: number;
  lineTotal: number;
};

export type OrderResponse = {
  id: string;
  customerId: string;
  restaurantId: string;
  restaurantName: string;
  totalPrice: number;
  status: OrderStatus;
  createdAt: string;
  items: OrderItemResponse[];
};

export type PageRequest = {
  page?: number;
  size?: number;
  sort?: string | string[];
};

export type PageResponse<T> = {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
};

export async function createOrder(
  payload: CreateOrderRequest
): Promise<OrderResponse> {
  const response = await api.post<OrderResponse>("/orders", payload);
  return response.data;
}

export async function getMyOrders(
  params?: PageRequest
): Promise<PageResponse<OrderResponse>> {
  const response = await api.get<PageResponse<OrderResponse>>("/orders/my", {
    params,
  });
  return response.data;
}

export async function getMyOrdersList(
  params?: PageRequest
): Promise<OrderResponse[]> {
  const response = await getMyOrders(params);
  return response.content;
}

export async function getOrderById(id: string): Promise<OrderResponse | null> {
  const response = await getMyOrders({
    page: 0,
    size: 100,
    sort: "createdAt,desc",
  });

  return response.content.find((order) => order.id === id) ?? null;
}

export async function getRestaurantOrders(
  restaurantId: string,
  params?: PageRequest
): Promise<PageResponse<OrderResponse>> {
  const response = await api.get<PageResponse<OrderResponse>>(
    `/orders/restaurant/${restaurantId}`,
    { params }
  );
  return response.data;
}

export async function getOwnerOrdersByRestaurant(
  restaurantId: string,
  params?: PageRequest
): Promise<OrderResponse[]> {
  const response = await getRestaurantOrders(restaurantId, {
    page: 0,
    size: 100,
    sort: "createdAt,desc",
    ...params,
  });

  return response.content;
}

export async function updateOrderStatus(
  orderId: string,
  payload: UpdateOrderStatusRequest
): Promise<OrderResponse> {
  const response = await api.put<OrderResponse>(
    `/orders/${orderId}/status`,
    payload
  );
  return response.data;
}

export async function updateOwnerOrderStatus(
  orderId: string,
  status: OrderStatus
): Promise<OrderResponse> {
  return updateOrderStatus(orderId, { status });
}
