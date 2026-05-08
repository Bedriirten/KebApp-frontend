import { useCallback, useEffect, useState } from "react";
import {
  Stack,
  useRootNavigationState,
  useRouter,
  useSegments,
} from "expo-router";
import { getRouteGroupForRole, useAuthStore } from "../store/authStore";
import { normalizeRole } from "../utils/roleMapper";
import { LoadingState, Screen } from "../components/ui";
import { IntroAnimation } from "../components/IntroAnimation";

function getGroup(segments: string[]) {
  return segments[0]; // (auth), (customer), (owner), (admin)
}

export default function RootLayout() {
  const router = useRouter();
  const segments = useSegments();
  const navigationState = useRootNavigationState();
  const [introDone, setIntroDone] = useState(false);

  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const role = useAuthStore((state) => state.user?.role);
  const logout = useAuthStore((state) => state.logout);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);

  const isNavigationReady = Boolean(navigationState?.key);
  const hasResolvedRoute = segments.length > 0;
  const handleIntroFinish = useCallback(() => {
    setIntroDone(true);
  }, []);

  useEffect(() => {
    if (!hasHydrated || !isNavigationReady || !hasResolvedRoute) return;

    const group = getGroup(segments);
    const safeRole = normalizeRole(role);

    if (!token) {
      if (group !== "(auth)") {
        router.replace("/(auth)/login");
      }
      return;
    }

    // token var ama user/role stale veya eksikse güvenli çıkış yap
    if (!user || !safeRole) {
      logout();
      router.replace("/(auth)/login");
      return;
    }

    // 🟢 Kullanıcı login ama auth sayfasındaysa → kendi alanına at
    if (group === "(auth)") {
      const target = getRouteGroupForRole(safeRole, token);
      router.replace(target);
      return;
    }

    // 🔵 Role bazlı koruma (ileride çok işine yarar)
    if (safeRole === "CUSTOMER" && group !== "(customer)") {
      router.replace("/(customer)/customer");
      return;
    }

    if (safeRole === "RESTAURANT_OWNER" && group !== "(owner)") {
      router.replace("/(owner)/owner");
      return;
    }

    if (safeRole === "ADMIN" && group !== "(admin)") {
      router.replace("/(admin)/admin");
      return;
    }
  }, [segments, token, role, user, logout, hasHydrated, isNavigationReady, hasResolvedRoute, router]);

  if (!hasHydrated || !isNavigationReady) {
    return (
      <Screen padded={false}>
        <LoadingState message="Oturum kontrol ediliyor..." />
      </Screen>
    );
  }

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(customer)" />
        <Stack.Screen name="(owner)" />
        <Stack.Screen name="(admin)" />
      </Stack>
      {!introDone ? <IntroAnimation onFinish={handleIntroFinish} /> : null}
    </>
  );
}
