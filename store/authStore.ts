import { create } from "zustand";
import { persist } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { normalizeRole } from "../utils/roleMapper";

export type UserRole = "CUSTOMER" | "RESTAURANT_OWNER" | "ADMIN";

type User = {
  id: string;
  email: string;
  role: UserRole;
};

type AuthState = {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  hasHydrated: boolean;

  login: (user: User, token: string, refreshToken?: string) => void;
  logout: () => void;
  setHasHydrated: (value: boolean) => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      refreshToken: null,
      hasHydrated: false,

      login: (user, token, refreshToken) =>
        set(() => {
          const safeRole = normalizeRole(user?.role);

          if (!token || !user || !safeRole) {
            return {
              user: null,
              token: null,
              refreshToken: null,
            };
          }

          return {
            user: {
              ...user,
              role: safeRole,
            },
            token,
            refreshToken: refreshToken ?? null,
          };
        }),

      logout: () =>
        set({
          user: null,
          token: null,
          refreshToken: null,
        }),
      setHasHydrated: (value) =>
        set({
          hasHydrated: value,
        }),
    }),
    {
      name: "auth-storage",
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
      storage: {
        getItem: async (name) => {
          const value = await AsyncStorage.getItem(name);
          return value ? JSON.parse(value) : null;
        },
        setItem: async (name, value) => {
          await AsyncStorage.setItem(name, JSON.stringify(value));
        },
        removeItem: async (name) => {
          await AsyncStorage.removeItem(name);
        },
      },
    }
  )
);
export function getRouteGroupForRole(
  role?: UserRole | null,
  token?: string | null
):
  | "/(auth)/login"
  | "/(customer)/customer"
  | "/(owner)/owner"
  | "/(admin)/admin" {
  if (!role || !token) return "/(auth)/login";

  switch (role) {
    case "CUSTOMER":
      return "/(customer)/customer";
    case "RESTAURANT_OWNER":
      return "/(owner)/owner";
    case "ADMIN":
      return "/(admin)/admin";
    default:
      return "/(auth)/login";
  }
}
