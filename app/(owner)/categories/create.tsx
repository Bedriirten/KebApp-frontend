import { useState } from "react";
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
import { createCategory } from "@/services/menuCategoryService";
import {
  CategoryCreateFormValues,
  createInitialCategoryFormValues,
  toCreateCategoryPayload,
  validateCategoryCreateForm,
} from "./formUtils";

export default function CreateCategoryScreen() {
  const router = useRouter();
  const { restaurantId } = useLocalSearchParams<{ restaurantId?: string }>();
  const ownerCategoriesRoute = {
    pathname: "/(owner)/categories",
    params: { restaurantId: restaurantId ?? "" },
  } as unknown as Href;
  const [values, setValues] = useState<CategoryCreateFormValues>(
    createInitialCategoryFormValues()
  );
  const {
    errors,
    submitError,
    isSubmitting,
    submitForm,
    clearFieldError,
    clearSubmitError,
  } = useCrudMutation({
    validate: validateCategoryCreateForm,
    submit: async (currentValues) => {
      if (!restaurantId) {
        throw new Error("Restaurant ID bulunamadı.");
      }

      return createCategory(
        toCreateCategoryPayload(currentValues, restaurantId)
      );
    },
    submitErrorMessage:
      "Kategori oluşturulamadı. Lütfen bilgileri kontrol edip tekrar deneyin.",
  });

  function updateField<K extends keyof CategoryCreateFormValues>(
    key: K,
    value: CategoryCreateFormValues[K]
  ) {
    setValues((current) => ({ ...current, [key]: value }));
    clearFieldError(key);
    clearSubmitError();
  }

  async function handleSubmit() {
    const result = await submitForm(values);

    if (result) {
      Alert.alert("Başarılı", "Kategori kaydı oluşturuldu.", [
        {
          text: "Tamam",
          onPress: () => router.replace(ownerCategoriesRoute),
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

  return (
    <Screen scrollable contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>OWNER CREATE</Text>
        <Text style={styles.title}>Yeni kategori ekle</Text>
        <Text style={styles.subtitle}>
          Seçili restoran için yeni bir menü kategorisi oluşturabilirsin.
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
            Bu kategori owner panelinde aktif olarak işaretlensin.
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
            message="Kategori kaydı gönderiliyor..."
          />
        ) : null}

        <View style={styles.actions}>
          <Button
            title="Kategoriyi oluştur"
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
