import type { UserRole } from "../store/authStore";

export type BackendRole =
  | "RESTAURANT_OWNER"
  | "CUSTOMER"
  | "ADMIN";

export const normalizeRole = (role?: string | null): UserRole | null => {
  switch (role) {
    case "RESTAURANT_OWNER":
      return "RESTAURANT_OWNER";
    case "CUSTOMER":
      return "CUSTOMER";
    case "ADMIN":
      return "ADMIN";
    default:
      return null;
  }
};
