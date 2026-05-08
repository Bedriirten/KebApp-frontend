import api from "./api";

export type CreateMenuCategoryRequest = {
  name: string;
  restaurantId: string;
  active?: boolean;
};

export type UpdateMenuCategoryRequest = {
  name: string;
  active: boolean;
};

export type MenuCategoryResponse = {
  id: string;
  name: string;
  active: boolean;
  restaurantName: string;
};

// 🟢 CREATE
export async function createCategory(
  payload: CreateMenuCategoryRequest
): Promise<MenuCategoryResponse> {
  const response = await api.post<MenuCategoryResponse>(
    "/menu-categories",
    payload
  );
  return response.data;
}

// 🟢 UPDATE
export async function updateCategory(
  id: string,
  payload: UpdateMenuCategoryRequest
): Promise<MenuCategoryResponse> {
  const response = await api.put<MenuCategoryResponse>(
    `/menu-categories/${id}`,
    payload
  );
  return response.data;
}

// 🟢 DELETE
export async function deleteCategory(id: string): Promise<void> {
  await api.delete(`/menu-categories/${id}`);
}

// 🟢 ALL (owner/admin için)
export async function getAllCategories(): Promise<MenuCategoryResponse[]> {
  const response = await api.get<MenuCategoryResponse[]>("/menu-categories");
  return response.data;
}

// 🟢 OWNER → RESTAURANT'A GÖRE (🔥 FIX BURASI)
export async function getCategoriesByRestaurant(
  restaurantId: string
): Promise<MenuCategoryResponse[]> {
  const response = await api.get<MenuCategoryResponse[]>(
    `/menu-categories/restaurant/${restaurantId}`
  );
  return response.data;
}

// CUSTOMER
export async function getCustomerCategoriesByRestaurant(
  restaurantId: string
): Promise<MenuCategoryResponse[]> {
  const response = await api.get<MenuCategoryResponse[]>(
    `/customer/restaurants/${restaurantId}/categories`
  );
  return response.data;
}