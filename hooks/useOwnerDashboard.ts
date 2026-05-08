import { useCallback, useEffect, useMemo, useState } from "react";

import { getRestaurantOrders, OrderResponse } from "../services/orderService";
import {
  getOwnerRestaurants,
  RestaurantResponse,
} from "../services/restaurantService";

export type OwnerDashboardData = {
  restaurants: RestaurantResponse[];
  activeOrdersCount: number;
  pendingOrdersCount: number;
  revenueTotal: number;
  latestOrdersCount: number;
};

function isActiveOrder(status: OrderResponse["status"]) {
  return (
    status === "CREATED" ||
    status === "CONFIRMED" ||
    status === "PREPARING" ||
    status === "READY"
  );
}

function isPendingOrder(status: OrderResponse["status"]) {
  return status === "CREATED" || status === "CONFIRMED";
}

function isDeliveredOrder(status: OrderResponse["status"]) {
  return status === "DELIVERED";
}

function buildDashboardData(
  restaurants: RestaurantResponse[],
  orders: OrderResponse[]
): OwnerDashboardData {
  return {
    restaurants,
    activeOrdersCount: orders.filter((order) => isActiveOrder(order.status))
      .length,
    pendingOrdersCount: orders.filter((order) => isPendingOrder(order.status))
      .length,
    revenueTotal: orders
      .filter((order) => isDeliveredOrder(order.status))
      .reduce((sum, order) => sum + order.totalPrice, 0),
    latestOrdersCount: orders.length,
  };
}

export function useOwnerDashboard() {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dashboardData, setDashboardData] = useState<OwnerDashboardData | null>(
    null
  );

  const loadDashboard = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const restaurants = await getOwnerRestaurants();

      if (restaurants.length === 0) {
        setDashboardData(buildDashboardData([], []));
        return;
      }

      const orderPages = await Promise.all(
        restaurants.map((restaurant) =>
          getRestaurantOrders(restaurant.id, {
            page: 0,
            size: 100,
            sort: "createdAt,desc",
          })
        )
      );

      const allOrders = orderPages.flatMap((page) => page.content);
      setDashboardData(buildDashboardData(restaurants, allOrders));
    } catch (loadError) {
      console.error("Owner dashboard load error:", loadError);
      setError("Dashboard bilgileri yuklenemedi. Lutfen tekrar deneyin.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const primaryRestaurant = useMemo(
    () => dashboardData?.restaurants[0] ?? null,
    [dashboardData]
  );

  return {
    isLoading,
    error,
    dashboardData,
    primaryRestaurant,
    loadDashboard,
  };
}
