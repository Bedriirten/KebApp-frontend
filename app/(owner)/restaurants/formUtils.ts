import {
  CreateRestaurantRequest,
  RestaurantResponse,
  UpdateRestaurantRequest,
} from "../../../services/restaurantService";
import { CrudFieldErrors } from "../../../hooks/useCrudPattern";

type RestaurantBaseFormValues = {
  name: string;
  description: string;
  address: string;
  minimumOrderAmount: string;
  openingHours: string;
  deliveryAvailable: boolean;
};

export type RestaurantCreateFormValues = RestaurantBaseFormValues;

export type RestaurantEditFormValues = RestaurantBaseFormValues & {
  active: boolean;
};

function validateBaseFields(
  values: RestaurantBaseFormValues
): CrudFieldErrors<RestaurantBaseFormValues> {
  const errors: CrudFieldErrors<RestaurantBaseFormValues> = {};

  if (!values.name.trim()) {
    errors.name = "Restoran adı zorunludur.";
  }

  if (!values.description.trim()) {
    errors.description = "Açıklama zorunludur.";
  }

  if (!values.address.trim()) {
    errors.address = "Adres zorunludur.";
  }

  if (!values.openingHours.trim()) {
    errors.openingHours = "Çalışma saatleri zorunludur.";
  }

  if (!values.minimumOrderAmount.trim()) {
    errors.minimumOrderAmount = "Minimum sipariş tutarı zorunludur.";
  } else {
    const parsedValue = Number(values.minimumOrderAmount.replace(",", "."));

    if (Number.isNaN(parsedValue) || parsedValue < 0) {
    errors.minimumOrderAmount = "Geçerli bir tutar giriniz.";
    }
  }

  return errors;
}

export function createInitialRestaurantFormValues(): RestaurantCreateFormValues {
  return {
    name: "",
    description: "",
    address: "",
    minimumOrderAmount: "",
    openingHours: "",
    deliveryAvailable: true,
  };
}

export function mapRestaurantToEditFormValues(
  restaurant: RestaurantResponse
): RestaurantEditFormValues {
  return {
    name: restaurant.name,
    description: restaurant.description,
    address: restaurant.address,
    minimumOrderAmount: String(restaurant.minimumOrderAmount),
    openingHours: restaurant.openingHours,
    deliveryAvailable: restaurant.deliveryAvailable,
    active: restaurant.active,
  };
}

export function validateRestaurantCreateForm(
  values: RestaurantCreateFormValues
) {
  return validateBaseFields(values);
}

export function validateRestaurantEditForm(values: RestaurantEditFormValues) {
  return validateBaseFields(values);
}

export function toCreateRestaurantPayload(
  values: RestaurantCreateFormValues
): CreateRestaurantRequest {
  return {
    name: values.name.trim(),
    description: values.description.trim(),
    address: values.address.trim(),
    minimumOrderAmount: Number(values.minimumOrderAmount.replace(",", ".")),
    deliveryAvailable: values.deliveryAvailable,
    openingHours: values.openingHours.trim(),
  };
}

export function toUpdateRestaurantPayload(
  values: RestaurantEditFormValues
): UpdateRestaurantRequest {
  return {
    name: values.name.trim(),
    description: values.description.trim(),
    address: values.address.trim(),
    minimumOrderAmount: Number(values.minimumOrderAmount.replace(",", ".")),
    deliveryAvailable: values.deliveryAvailable,
    openingHours: values.openingHours.trim(),
    active: values.active,
  };
}
