import {
  CreateMenuCategoryRequest,
  MenuCategoryResponse,
  UpdateMenuCategoryRequest,
} from "../../../services/menuCategoryService";
import { CrudFieldErrors } from "../../../hooks/useCrudPattern";

type CategoryBaseFormValues = {
  name: string;
  active: boolean;
};

export type CategoryCreateFormValues = CategoryBaseFormValues;

export type CategoryEditFormValues = CategoryBaseFormValues;

function validateBaseFields(
  values: CategoryBaseFormValues
): CrudFieldErrors<CategoryBaseFormValues> {
  const errors: CrudFieldErrors<CategoryBaseFormValues> = {};

  if (!values.name.trim()) {
    errors.name = "Kategori adı zorunludur.";
  }

  return errors;
}

export function createInitialCategoryFormValues(): CategoryCreateFormValues {
  return {
    name: "",
    active: true,
  };
}

export function mapCategoryToEditFormValues(
  category: MenuCategoryResponse
): CategoryEditFormValues {
  return {
    name: category.name,
    active: category.active,
  };
}

export function validateCategoryCreateForm(values: CategoryCreateFormValues) {
  return validateBaseFields(values);
}

export function validateCategoryEditForm(values: CategoryEditFormValues) {
  return validateBaseFields(values);
}

export function toCreateCategoryPayload(
  values: CategoryCreateFormValues,
  restaurantId: string
): CreateMenuCategoryRequest {
  return {
    name: values.name.trim(),
    active: values.active,
    restaurantId,
  };
}

export function toUpdateCategoryPayload(
  values: CategoryEditFormValues
): UpdateMenuCategoryRequest {
  return {
    name: values.name.trim(),
    active: values.active,
  };
}
