import api from "./api";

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

export type MenuCategoryResponse = {
  id: string;
  name: string;
  active: boolean;
  restaurantName: string;
};

export type MenuResponse = {
  id: string;
  name: string;
  description: string | null;
  price: number | null;
  active: boolean;
  categoryId: string | null;
  categoryName?: string | null;
};

export async function getAllActiveRestaurants(): Promise<RestaurantResponse[]> {
  const response = await api.get<RestaurantResponse[]>("/customer/restaurants");
  return response.data;
}

export async function getRestaurantCategories(
  restaurantId: string,
): Promise<MenuCategoryResponse[]> {
  const response = await api.get<MenuCategoryResponse[]>(
    `/customer/restaurants/${restaurantId}/categories`,
  );
  return response.data;
}

export async function getMenusByCategory(
  categoryId: string,
): Promise<MenuResponse[]> {
  const response = await api.get<MenuResponse[]>(
    `/customer/categories/${categoryId}/menus`,
  );
  return response.data;
}
