import { useState } from "react";
import {
  Alert,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { Href, useRouter } from "expo-router";

import {
  Button,
  Card,
  ErrorState,
  Input,
  LoadingState,
  Screen,
} from "../../../components/ui";
import { uiColors, uiSpacing } from "../../../components/ui/theme";
import { useCrudMutation } from "../../../hooks/useCrudPattern";
import { createRestaurant } from "../../../services/restaurantService";
import {
  RestaurantCreateFormValues,
  createInitialRestaurantFormValues,
  toCreateRestaurantPayload,
  validateRestaurantCreateForm,
} from "./formUtils";

export default function OwnerCreateRestaurantScreen() {
  const router = useRouter();
  const ownerRestaurantsRoute = "/(owner)/restaurants" as Href;
  const [values, setValues] = useState<RestaurantCreateFormValues>(
    createInitialRestaurantFormValues()
  );
  const {
    errors,
    submitError,
    isSubmitting,
    submitForm,
    clearFieldError,
    clearSubmitError,
  } = useCrudMutation({
    validate: validateRestaurantCreateForm,
    submit: async (currentValues) =>
      createRestaurant(toCreateRestaurantPayload(currentValues)),
    submitErrorMessage:
      "Restoran oluşturulamadı. Lütfen bilgileri kontrol edip tekrar deneyin.",
  });

  function updateField<K extends keyof RestaurantCreateFormValues>(
    key: K,
    value: RestaurantCreateFormValues[K]
  ) {
    setValues((current) => ({ ...current, [key]: value }));
    clearFieldError(key);
    clearSubmitError();
  }

  async function handleSubmit() {
    const result = await submitForm(values);

    if (result) {
      Alert.alert("Başarılı", "Restoran kaydı oluşturuldu.", [
        {
          text: "Tamam",
          onPress: () => router.replace(ownerRestaurantsRoute),
        },
      ]);
    }
  }

  return (
    <Screen scrollable contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>OWNER CREATE</Text>
        <Text style={styles.title}>Yeni restoran ekle</Text>
        <Text style={styles.subtitle}>
          Backend&apos;in desteklediği restoran alanlarını doldurarak yeni bir
          kayıt oluşturabilirsin.
        </Text>
      </View>

      <Card style={styles.formCard}>
        <Input
          label="Restoran adı"
          value={values.name}
          onChangeText={(text) => updateField("name", text)}
          placeholder="Örnek Kebap Evi"
          error={errors.name}
        />

        <Input
          label="Açıklama"
          value={values.description}
          onChangeText={(text) => updateField("description", text)}
          placeholder="Mutfak konsepti ve kısa tanıtım"
          error={errors.description}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />

        <Input
          label="Adres"
          value={values.address}
          onChangeText={(text) => updateField("address", text)}
          placeholder="Açık adres bilgisi"
          error={errors.address}
          multiline
          numberOfLines={3}
          textAlignVertical="top"
        />

        <Input
          label="Minimum sipariş tutarı"
          value={values.minimumOrderAmount}
          onChangeText={(text) => updateField("minimumOrderAmount", text)}
          placeholder="150"
          error={errors.minimumOrderAmount}
          keyboardType="decimal-pad"
        />

        <Input
          label="Çalışma saatleri"
          value={values.openingHours}
          onChangeText={(text) => updateField("openingHours", text)}
          placeholder="09:00 - 23:00"
          error={errors.openingHours}
        />

        <View style={styles.switchRow}>
          <View style={styles.switchTextGroup}>
            <Text style={styles.switchLabel}>Teslimat mevcut</Text>
            <Text style={styles.switchHint}>
              Müşteriler bu restoran için teslimat seçebilsin.
            </Text>
          </View>
          <Switch
            value={values.deliveryAvailable}
            onValueChange={(value) => updateField("deliveryAvailable", value)}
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
            message="Restoran kaydı gönderiliyor..."
          />
        ) : null}

        <View style={styles.actions}>
          <Button
            title="Restoranı oluştur"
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
