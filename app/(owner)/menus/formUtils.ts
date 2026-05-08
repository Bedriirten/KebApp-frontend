import {
  CreateMenuRequest,
  MenuResponse,
  UpdateMenuRequest,
} from "../../../services/menuService";
import { CrudFieldErrors } from "../../../hooks/useCrudPattern";

type MenuBaseFormValues = {
  name: string;
  description: string;
  price: string;
  categoryId: string;
  active: boolean;
};

export type MenuCreateFormValues = MenuBaseFormValues;

export type MenuEditFormValues = MenuBaseFormValues;

function validateBaseFields(
  values: MenuBaseFormValues
): CrudFieldErrors<MenuBaseFormValues> {
  const errors: CrudFieldErrors<MenuBaseFormValues> = {};

  if (!values.name.trim()) {
    errors.name = "Menü adı zorunludur.";
  }

  if (!values.price.trim()) {
    errors.price = "Fiyat zorunludur.";
  } else {
    const parsedPrice = Number(values.price.replace(",", "."));

    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
    errors.price = "Geçerli bir fiyat giriniz.";
    }
  }

  if (!values.categoryId.trim()) {
    errors.categoryId = "Kategori seçimi zorunludur.";
  }

  return errors;
}

export function createInitialMenuFormValues(): MenuCreateFormValues {
  return {
    name: "",
    description: "",
    price: "",
    categoryId: "",
    active: true,
  };
}

export function mapMenuToEditFormValues(menu: MenuResponse): MenuEditFormValues {
  return {
    name: menu.name,
    description: menu.description ?? "",
    price: menu.price != null ? String(menu.price) : "",
    categoryId: menu.categoryId ?? "",
    active: menu.active,
  };
}

export function validateMenuCreateForm(values: MenuCreateFormValues) {
  return validateBaseFields(values);
}

export function validateMenuEditForm(values: MenuEditFormValues) {
  return validateBaseFields(values);
}

export function toCreateMenuPayload(
  values: MenuCreateFormValues,
  restaurantId: string
): CreateMenuRequest {
  return {
    name: values.name.trim(),
    description: values.description.trim() || undefined,
    price: Number(values.price.replace(",", ".")),
    restaurantId,
    categoryId: values.categoryId,
    active: values.active,
  };
}

export function toUpdateMenuPayload(
  values: MenuEditFormValues
): UpdateMenuRequest {
  return {
    name: values.name.trim(),
    description: values.description.trim() || undefined,
    price: Number(values.price.replace(",", ".")),
    categoryId: values.categoryId,
    active: values.active,
  };
}
