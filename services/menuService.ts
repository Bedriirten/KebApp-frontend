import api from "./api";
import { getCategoriesByRestaurant } from "./menuCategoryService";

export type CreateMenuRequest = {
  name: string;
  description?: string;
  price: number;
  restaurantId: string;
  categoryId: string;
  active?: boolean;
};

export type UpdateMenuRequest = {
  name: string;
  description?: string;
  price: number;
  categoryId: string;
  active: boolean;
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

export async function createMenu(
  payload: CreateMenuRequest
): Promise<MenuResponse> {
  const response = await api.post<MenuResponse>("/menu", payload);
  return response.data;
}

export async function updateMenu(
  id: string,
  payload: UpdateMenuRequest
): Promise<MenuResponse> {
  const response = await api.put<MenuResponse>(`/menu/${id}`, payload);
  return response.data;
}

export async function deleteMenu(id: string): Promise<void> {
  await api.delete(`/menu/${id}`);
}

export async function getOwnerMenus(): Promise<MenuResponse[]> {
  const response = await api.get<MenuResponse[]>("/menu/owner");
  return response.data;
}

export async function getOwnerMenusByRestaurant(
  restaurantId: string
): Promise<MenuResponse[]> {
  const [menus, categories] = await Promise.all([
    getOwnerMenus(),
    getCategoriesByRestaurant(restaurantId),
  ]);

  const categoryMap = new Map(
    categories.map((category) => [category.id, category.name] as const)
  );

  return menus
    .filter((menu) => menu.categoryId && categoryMap.has(menu.categoryId))
    .map((menu) => ({
      ...menu,
      categoryName:
        (menu.categoryId ? categoryMap.get(menu.categoryId) : null) ??
        menu.categoryName ??
        null,
    }));
}

export async function getOwnerMenuById(
  menuId: string,
  restaurantId: string
): Promise<MenuResponse | null> {
  const menus = await getOwnerMenusByRestaurant(restaurantId);
  return menus.find((menu) => menu.id === menuId) ?? null;
}

export async function createOwnerMenu(
  payload: CreateMenuRequest
): Promise<MenuResponse> {
  return createMenu(payload);
}

export async function updateOwnerMenu(
  id: string,
  payload: UpdateMenuRequest
): Promise<MenuResponse> {
  return updateMenu(id, payload);
}

export async function deleteOwnerMenu(id: string): Promise<void> {
  return deleteMenu(id);
}

export async function getPublicMenus(): Promise<MenuResponse[]> {
  const response = await api.get<MenuResponse[]>("/menu/public");
  return response.data;
}
