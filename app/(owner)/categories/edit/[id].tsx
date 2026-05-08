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
import {
  MenuCategoryResponse,
  getCategoriesByRestaurant,
  updateCategory,
} from "@/services/menuCategoryService";
import {
  CategoryEditFormValues,
  mapCategoryToEditFormValues,
  toUpdateCategoryPayload,
  validateCategoryEditForm,
} from "../formUtils";

export default function EditCategoryScreen() {
  const router = useRouter();
  const { id: categoryId, restaurantId } = useLocalSearchParams<{
    id?: string;
    restaurantId?: string;
  }>();
  const ownerCategoriesRoute = {
    pathname: "/(owner)/categories",
    params: { restaurantId: restaurantId ?? "" },
  } as unknown as Href;
  const [category, setCategory] = useState<MenuCategoryResponse | null>(null);
  const [values, setValues] = useState<CategoryEditFormValues | null>(null);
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
    validate: validateCategoryEditForm,
    submit: async (currentValues) => {
      if (!categoryId) {
        throw new Error("Kategori kimliği bulunamadı.");
      }

      return updateCategory(categoryId, toUpdateCategoryPayload(currentValues));
    },
    submitErrorMessage:
      "Kategori güncellenemedi. Lütfen bilgileri kontrol edip tekrar deneyin.",
  });

  const loadCategory = useCallback(async () => {
    if (!restaurantId) {
      setLoadError("Restaurant ID bulunamadı.");
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setLoadError(null);

      const categories = await getCategoriesByRestaurant(restaurantId);
      const selectedCategory =
        categories.find((item) => item.id === categoryId) ?? null;

      setCategory(selectedCategory);
      setValues(
        selectedCategory ? mapCategoryToEditFormValues(selectedCategory) : null
      );
    } catch (error) {
      console.error("Load category for edit error:", error);
      setLoadError("Kategori bilgileri yüklenemedi. Lütfen tekrar deneyin.");
    } finally {
      setIsLoading(false);
    }
  }, [categoryId, restaurantId]);

  useEffect(() => {
    loadCategory();
  }, [loadCategory]);

  function updateField<K extends keyof CategoryEditFormValues>(
    key: K,
    value: CategoryEditFormValues[K]
  ) {
    setValues((current) => (current ? { ...current, [key]: value } : current));
    clearFieldError(key);
    clearSubmitError();
  }

  async function handleSubmit() {
    if (!categoryId || !values) {
      return;
    }

    const result = await submitForm(values);

    if (result) {
      Alert.alert("Başarılı", "Kategori kaydı güncellendi.", [
        {
          text: "Tamam",
          onPress: () => router.replace(ownerCategoriesRoute),
        },
      ]);
    }
  }

  if (isLoading) {
    return (
      <Screen padded={false}>
        <LoadingState message="Kategori bilgileri yükleniyor..." />
      </Screen>
    );
  }

  if (loadError) {
    return (
      <Screen padded={false}>
        <ErrorState message={loadError} onRetry={loadCategory} />
      </Screen>
    );
  }

  if (!category || !values) {
    return (
      <Screen padded={false}>
        <EmptyState
          title="Kategori bulunamadı"
          message="Bu kategori kaydına şu an erişilemiyor."
          icon="--"
        />
      </Screen>
    );
  }

  return (
    <Screen scrollable contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>OWNER EDIT</Text>
        <Text style={styles.title}>Kategoriyi düzenle</Text>
        <Text style={styles.subtitle}>
          Backend&apos;den gelen mevcut kaydı güncelleyerek kategori bilgilerini
          yönetebilirsin.
        </Text>
      </View>

      <Card style={styles.formCard}>
        <Input
          label="Kategori adı"
          value={values.name}
          onChangeText={(text) => updateField("name", text)}
          placeholder="Ornek: Izgaralar"
          error={errors.name}
        />

        <View style={styles.switchRow}>
          <View style={styles.switchTextGroup}>
            <Text style={styles.switchLabel}>Kategori aktif</Text>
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
            message="Kategori kaydı güncelleniyor..."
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
