import api from "./api";

export type CreateRestaurantRequest = {
  name: string;
  description: string;
  address: string;
  minimumOrderAmount: number;
  deliveryAvailable: boolean;
  openingHours: string;
};

export type UpdateRestaurantRequest = {
  name: string;
  description: string;
  address: string;
  minimumOrderAmount: number;
  deliveryAvailable: boolean;
  openingHours: string;
  active: boolean;
};

export type RestaurantResponse = {
  id: string;
  name: string;
  description: string;
  address: string;
  minimumOrderAmount: number;
  deliveryAvailable: boolean;
  openingHours: string;
  active: boolean;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
};

// 🟢 CREATE
export async function createRestaurant(
  payload: CreateRestaurantRequest
): Promise<RestaurantResponse> {
  const response = await api.post<RestaurantResponse>("/restaurant", payload);
  return response.data;
}

// 🟢 UPDATE
export async function updateRestaurant(
  id: string,
  payload: UpdateRestaurantRequest
): Promise<RestaurantResponse> {
  const response = await api.put<RestaurantResponse>(
    `/restaurant/${id}`,
    payload
  );
  return response.data;
}

// 🟢 DELETE
export async function deleteRestaurant(id: string): Promise<void> {
  await api.delete(`/restaurant/${id}`);
}

// 🟢 OWNER RESTAURANTS
export async function getOwnerRestaurants(): Promise<RestaurantResponse[]> {
  const response = await api.get<RestaurantResponse[]>("/restaurant/owner");
  return response.data;
}

// 🟢 PUBLIC RESTAURANTS (CUSTOMER SIDE)
export async function getPublicRestaurants(): Promise<RestaurantResponse[]> {
  const response = await api.get<RestaurantResponse[]>("/restaurant/public");
  return response.data;
}