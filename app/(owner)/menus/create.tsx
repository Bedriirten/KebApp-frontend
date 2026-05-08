import { useCallback, useEffect, useState } from "react";
import { Alert, StyleSheet, Switch, Text, View } from "react-native";
import { Href, useLocalSearchParams, useRouter } from "expo-router";

import {
  Button,
  Card,
  ErrorState,
  Input,
  LoadingState,
  Screen,
} from "@/components/ui";
import { uiColors, uiSpacing } from "@/components/ui/theme";
import { useCrudMutation } from "@/hooks/useCrudPattern";
import { getCategoriesByRestaurant } from "@/services/menuCategoryService";
import { createOwnerMenu } from "@/services/menuService";
import {
  MenuCreateFormValues,
  createInitialMenuFormValues,
  toCreateMenuPayload,
  validateMenuCreateForm,
} from "./formUtils";

export default function CreateMenuScreen() {
  const router = useRouter();
  const { restaurantId } = useLocalSearchParams<{ restaurantId?: string }>();
  const ownerMenusRoute = {
    pathname: "/(owner)/menus",
    params: { restaurantId: restaurantId ?? "" },
  } as unknown as Href;
  const [values, setValues] = useState<MenuCreateFormValues>(
    createInitialMenuFormValues()
  );
  const [categoryOptions, setCategoryOptions] = useState<
    { id: string; name: string }[]
  >([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const {
    errors,
    submitError,
    isSubmitting,
    submitForm,
    clearFieldError,
    clearSubmitError,
  } = useCrudMutation({
    validate: validateMenuCreateForm,
    submit: async (currentValues) =>
      createOwnerMenu(toCreateMenuPayload(currentValues, restaurantId ?? "")),
    submitErrorMessage:
      "Menü oluşturulamadı. Lütfen bilgileri kontrol edip tekrar deneyin.",
  });

  const loadCategories = useCallback(async () => {
    if (!restaurantId) {
      setCategoryError("Restaurant ID bulunamadı.");
      setIsLoadingCategories(false);
      return;
    }

    try {
      setIsLoadingCategories(true);
      setCategoryError(null);

      const categories = await getCategoriesByRestaurant(restaurantId);
      setCategoryOptions(
        categories.map((category) => ({
          id: category.id,
          name: category.name,
        }))
      );
    } catch (error) {
      console.error("Load menu categories error:", error);
      setCategoryError(
        "Kategori verileri yüklenemedi. Lütfen tekrar deneyin."
      );
    } finally {
      setIsLoadingCategories(false);
    }
  }, [restaurantId]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  function updateField<K extends keyof MenuCreateFormValues>(
    key: K,
    value: MenuCreateFormValues[K]
  ) {
    setValues((current) => ({ ...current, [key]: value }));
    clearFieldError(key);
    clearSubmitError();
  }

  async function handleSubmit() {
    const result = await submitForm(values);

    if (result) {
      Alert.alert("Başarılı", "Menü kaydı oluşturuldu.", [
        {
          text: "Tamam",
          onPress: () => router.replace(ownerMenusRoute),
        },
      ]);
    }
  }

  if (!restaurantId) {
    return (
      <Screen padded={false}>
        <ErrorState message="Restaurant ID bulunamadı." />
      </Screen>
    );
  }

  if (isLoadingCategories) {
    return (
      <Screen padded={false}>
        <LoadingState message="Kategori seçenekleri yükleniyor..." />
      </Screen>
    );
  }

  if (categoryError) {
    return (
      <Screen padded={false}>
        <ErrorState message={categoryError} onRetry={loadCategories} />
      </Screen>
    );
  }

  return (
    <Screen scrollable contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>OWNER CREATE</Text>
        <Text style={styles.title}>Yeni menü ekle</Text>
        <Text style={styles.subtitle}>
          Seçili restoran için yeni bir menü ürünü oluşturabilirsin.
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
            Bu ürün owner panelinde aktif olarak işaretlensin.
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
            message="Menü kaydı gönderiliyor..."
          />
        ) : null}

        <View style={styles.actions}>
          <Button
            title="Menüyü oluştur"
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
