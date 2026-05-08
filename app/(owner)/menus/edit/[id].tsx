import { useCallback, useEffect, useState } from "react";
import { Alert, StyleSheet, Switch, Text, View } from "react-native";
import { Href, useLocalSearchParams, useRouter } from "expo-router";

import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  Input,
  LoadingState,
  Screen,
} from "@/components/ui";
import { uiColors, uiSpacing } from "@/components/ui/theme";
import { useCrudMutation } from "@/hooks/useCrudPattern";
import { getCategoriesByRestaurant } from "@/services/menuCategoryService";
import {
  MenuResponse,
  getOwnerMenuById,
  updateOwnerMenu,
} from "@/services/menuService";
import {
  MenuEditFormValues,
  mapMenuToEditFormValues,
  toUpdateMenuPayload,
  validateMenuEditForm,
} from "../formUtils";

export default function EditMenuScreen() {
  const router = useRouter();
  const { id: menuId, restaurantId } = useLocalSearchParams<{
    id?: string;
    restaurantId?: string;
  }>();
  const ownerMenusRoute = {
    pathname: "/(owner)/menus",
    params: { restaurantId: restaurantId ?? "" },
  } as unknown as Href;
  const [menu, setMenu] = useState<MenuResponse | null>(null);
  const [values, setValues] = useState<MenuEditFormValues | null>(null);
  const [categoryOptions, setCategoryOptions] = useState<
    { id: string; name: string }[]
  >([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const {
    errors,
    submitError,
    isSubmitting,
    submitForm,
    clearFieldError,
    clearSubmitError,
  } = useCrudMutation({
    validate: validateMenuEditForm,
    submit: async (currentValues) => {
      if (!menuId) {
          throw new Error("Menü kimliği bulunamadı.");
      }

      return updateOwnerMenu(menuId, toUpdateMenuPayload(currentValues));
    },
    submitErrorMessage:
      "Menü güncellenemedi. Lütfen bilgileri kontrol edip tekrar deneyin.",
  });

  const loadMenu = useCallback(async () => {
    if (!restaurantId) {
      setLoadError("Restaurant ID bulunamadı.");
      setIsLoading(false);
      return;
    }

    if (!menuId) {
      setLoadError("Menü kimliği bulunamadı.");
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setLoadError(null);

      const [categories, selectedMenu] = await Promise.all([
        getCategoriesByRestaurant(restaurantId),
        getOwnerMenuById(menuId, restaurantId),
      ]);

      setCategoryOptions(
        categories.map((category) => ({
          id: category.id,
          name: category.name,
        }))
      );
      setMenu(selectedMenu);
      setValues(selectedMenu ? mapMenuToEditFormValues(selectedMenu) : null);
    } catch (error) {
      console.error("Load menu for edit error:", error);
      setLoadError("Menü bilgileri yüklenemedi. Lütfen tekrar deneyin.");
    } finally {
      setIsLoading(false);
    }
  }, [menuId, restaurantId]);

  useEffect(() => {
    loadMenu();
  }, [loadMenu]);

  function updateField<K extends keyof MenuEditFormValues>(
    key: K,
    value: MenuEditFormValues[K]
  ) {
    setValues((current) => (current ? { ...current, [key]: value } : current));
    clearFieldError(key);
    clearSubmitError();
  }

  async function handleSubmit() {
    if (!menuId || !values) {
      return;
    }

    const result = await submitForm(values);

    if (result) {
      Alert.alert("Başarılı", "Menü kaydı güncellendi.", [
        {
          text: "Tamam",
          onPress: () => router.replace(ownerMenusRoute),
        },
      ]);
    }
  }

  if (isLoading) {
    return (
      <Screen padded={false}>
        <LoadingState message="Menü bilgileri yükleniyor..." />
      </Screen>
    );
  }

  if (loadError) {
    return (
      <Screen padded={false}>
        <ErrorState message={loadError} onRetry={loadMenu} />
      </Screen>
    );
  }

  if (!menu || !values) {
    return (
      <Screen padded={false}>
        <EmptyState
            title="Menü bulunamadı"
            message="Bu menü kaydına şu an erişilemiyor."
          icon="--"
        />
      </Screen>
    );
  }

  return (
    <Screen scrollable contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>OWNER EDIT</Text>
        <Text style={styles.title}>Menüyü düzenle</Text>
        <Text style={styles.subtitle}>
          Backend&apos;den gelen mevcut kaydı güncelleyerek menü bilgilerini
          yönetebilirsin.
        </Text>
      </View>

      <Card style={styles.formCard}>
        <Input
          label="Menü adı"
          value={values.name}
          onChangeText={(text) => updateField("name", text)}
          placeholder="Ornek: Adana Kebap"
          error={errors.name}
        />

        <Input
          label="Açıklama"
          value={values.description}
          onChangeText={(text) => updateField("description", text)}
          placeholder="Kısa ürün açıklaması"
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />

        <Input
          label="Fiyat"
          value={values.price}
          onChangeText={(text) => updateField("price", text)}
          placeholder="250"
          error={errors.price}
          keyboardType="decimal-pad"
        />

        <View style={styles.categorySection}>
          <Text style={styles.categoryLabel}>Kategori seçimi</Text>
          <Text style={styles.categoryHint}>
            Menü ürününün ait olduğu kategoriyi seç.
          </Text>
          <View style={styles.categoryOptions}>
            {categoryOptions.map((category) => {
              const isSelected = values.categoryId === category.id;

              return (
                <Button
                  key={category.id}
                  title={category.name}
                  variant={isSelected ? "primary" : "secondary"}
                  onPress={() => updateField("categoryId", category.id)}
                />
              );
            })}
          </View>
          {errors.categoryId ? (
            <Text style={styles.categoryError}>{errors.categoryId}</Text>
          ) : null}
        </View>

        <View style={styles.switchRow}>
          <View style={styles.switchTextGroup}>
          <Text style={styles.switchLabel}>Menü aktif</Text>
            <Text style={styles.switchHint}>
              Backend&apos;e gönderilecek aktiflik durumu.
            </Text>
          </View>
          <Switch
            value={values.active}
            onValueChange={(value) => updateField("active", value)}
            trackColor={{
              false: uiColors.disabled,
              true: uiColors.primary,
            }}
            thumbColor={uiColors.white}
          />
        </View>

        {submitError ? (
          <ErrorState fullScreen={false} message={submitError} />
        ) : null}

        {isSubmitting ? (
          <LoadingState
            fullScreen={false}
            message="Menü kaydı güncelleniyor..."
          />
        ) : null}

        <View style={styles.actions}>
          <Button
            title="Degisiklikleri kaydet"
            onPress={handleSubmit}
            loading={isSubmitting}
            disabled={isSubmitting}
          />
          <Button
            title="Listeye dön"
            variant="secondary"
            onPress={() => router.back()}
            disabled={isSubmitting}
          />
        </View>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: uiSpacing.md,
    gap: uiSpacing.md,
    paddingBottom: uiSpacing.xl,
  },
  header: {
    gap: uiSpacing.xs,
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: "700",
    color: uiColors.primary,
    letterSpacing: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: uiColors.text,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: uiColors.textMuted,
  },
  formCard: {
    gap: uiSpacing.md,
  },
  categorySection: {
    gap: uiSpacing.xs,
  },
  categoryLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: uiColors.text,
  },
  categoryHint: {
    fontSize: 13,
    lineHeight: 20,
    color: uiColors.textMuted,
  },
  categoryOptions: {
    gap: uiSpacing.sm,
  },
  categoryError: {
    fontSize: 13,
    color: uiColors.danger,
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: uiSpacing.md,
    paddingVertical: uiSpacing.xs,
  },
  switchTextGroup: {
    flex: 1,
    gap: 4,
  },
  switchLabel: {
    fontSize: 15,
    fontWeight: "700",
    color: uiColors.text,
  },
  switchHint: {
    fontSize: 13,
    lineHeight: 20,
    color: uiColors.textMuted,
  },
  actions: {
    gap: uiSpacing.sm,
  },
});
