import { useCallback } from "react";
import { Alert, FlatList, StyleSheet, Text, View, Switch } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";

import {
  Screen,
  Card,
  Button,
  Badge,
  LoadingState,
  ErrorState,
  EmptyState,
} from "@/components/ui";

import { useCrudCollection } from "@/hooks/useCrudPattern";
import { useAuthStore } from "@/store/authStore";

import {
  getAllUsers,
  deleteUser,
  updateUserStatus,
  UserResponse,
} from "@/services/adminService";

export default function AdminScreen() {
  const router = useRouter();
  const logout = useAuthStore((state) => state.logout);
  const confirmLogout = useCallback(() => {
    Alert.alert("Çıkış", "Çıkmak istediğinize emin misiniz?", [
      { text: "Hayır", style: "cancel" },
      { text: "Evet", style: "destructive", onPress: logout },
    ]);
  }, [logout]);

  const {
    items: users,
    isLoading,
    error,
    refresh,
    deletingId,
    confirmDelete,
  } = useCrudCollection<UserResponse>({
    loadItems: getAllUsers,
    loadErrorMessage: "Kullanıcılar yüklenemedi",
    deleteItem: (user) => deleteUser(user.id),
    getItemId: (user) => user.id,
    getDeleteLabel: (user) => user.fullName,
    deleteConfirmTitle: "Kullanıcı sil",
    deleteSuccessMessage: "Kullanıcı silindi",
    deleteErrorMessage: "Silme başarısız",
  });

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  if (isLoading) return <LoadingState message="Yükleniyor..." />;
  if (error) return <ErrorState message={error} onRetry={refresh} />;

  return (
    <Screen padded={false}>
      <FlatList
        data={users}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.container}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.headerRow}>
              <Text style={styles.title}>Admin Panel</Text>
              <Button
                title="Çıkış"
                variant="secondary"
                onPress={confirmLogout}
                style={styles.logoutButton}
              />
            </View>

            <Button
              title="Yeni kullanıcı"
              onPress={() =>
                router.push("/(admin)/users/create")
              }
            />
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon="👤"
            title="Kullanıcı yok"
            message="Sistemde kullanıcı bulunamadı"
          />
        }
        renderItem={({ item }) => (
          <Card style={styles.card}>
            <View style={styles.row}>
              <Text style={styles.name}>
                {item.fullName}
              </Text>

              <Badge
                label={item.role}
                variant="delivered"
              />
            </View>

            <Text style={styles.email}>{item.email}</Text>

            <View style={styles.row}>
              <Text>Aktif</Text>
              <Switch
                value={item.active}
                onValueChange={(value) =>
                  updateUserStatus(item.id, { active: value }).then(refresh)
                }
              />

            </View>

            <Button
              title="Sil"
              variant="danger"
              loading={deletingId === item.id}
              onPress={() => confirmDelete(item)}
            />
          </Card>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 12,
  },
  header: {
    gap: 10,
    marginBottom: 10,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  logoutButton: {
    minHeight: 36,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
  },
  card: {
    gap: 10,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  name: {
    fontSize: 16,
    fontWeight: "700",
  },
  email: {
    color: "#666",
  },
});
