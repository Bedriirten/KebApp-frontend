import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { Href, useLocalSearchParams, useRouter } from "expo-router";

import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  Input,
  LoadingState,
  Screen,
} from "../../../../components/ui";
import { uiColors, uiSpacing } from "../../../../components/ui/theme";
import { useCrudMutation } from "../../../../hooks/useCrudPattern";
import {
  RestaurantResponse,
  getOwnerRestaurants,
  updateRestaurant,
} from "../../../../services/restaurantService";
import {
  RestaurantEditFormValues,
  mapRestaurantToEditFormValues,
  toUpdateRestaurantPayload,
  validateRestaurantEditForm,
} from "../formUtils";

export default function OwnerEditRestaurantScreen() {
  const router = useRouter();
  const ownerRestaurantsRoute = "/(owner)/restaurants" as Href;
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [restaurant, setRestaurant] = useState<RestaurantResponse | null>(null);
  const [values, setValues] = useState<RestaurantEditFormValues | null>(null);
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
    validate: validateRestaurantEditForm,
    submit: async (currentValues) => {
      if (!id) {
        throw new Error("Restoran kimliği bulunamadı.");
      }

      return updateRestaurant(id, toUpdateRestaurantPayload(currentValues));
    },
    submitErrorMessage:
      "Restoran güncellenemedi. Lütfen bilgileri kontrol edip tekrar deneyin.",
  });

  const loadRestaurant = useCallback(async () => {
    if (!id) {
      setLoadError("Düzenlenecek restoran bulunamadı.");
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setLoadError(null);

      const restaurants = await getOwnerRestaurants();
      const selectedRestaurant =
        restaurants.find((item) => item.id === id) ?? null;

      setRestaurant(selectedRestaurant);
      setValues(
        selectedRestaurant
          ? mapRestaurantToEditFormValues(selectedRestaurant)
          : null
      );
    } catch (error) {
      console.error("Load restaurant for edit error:", error);
      setLoadError(
        "Restoran bilgileri yüklenemedi. Lütfen tekrar deneyin."
      );
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadRestaurant();
  }, [loadRestaurant]);

  function updateField<K extends keyof RestaurantEditFormValues>(
    key: K,
    value: RestaurantEditFormValues[K]
  ) {
    setValues((current) => (current ? { ...current, [key]: value } : current));
    clearFieldError(key);
    clearSubmitError();
  }

  async function handleSubmit() {
    if (!id || !values) {
      return;
    }

    const result = await submitForm(values);

    if (result) {
      Alert.alert("Başarılı", "Restoran kaydı güncellendi.", [
        {
          text: "Tamam",
          onPress: () => router.replace(ownerRestaurantsRoute),
        },
      ]);
    }
  }

  if (isLoading) {
    return (
      <Screen padded={false}>
        <LoadingState message="Restoran bilgileri yükleniyor..." />
      </Screen>
    );
  }

  if (loadError) {
    return (
      <Screen padded={false}>
        <ErrorState message={loadError} onRetry={loadRestaurant} />
      </Screen>
    );
  }

  if (!restaurant || !values) {
    return (
      <Screen padded={false}>
        <EmptyState
          title="Restoran bulunamadı"
          message="Bu restoran kaydına şu an erişilemiyor."
          icon="?"
        />
      </Screen>
    );
  }

  return (
    <Screen scrollable contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>OWNER EDIT</Text>
        <Text style={styles.title}>Restoranı düzenle</Text>
        <Text style={styles.subtitle}>
          Backend&apos;den gelen mevcut kaydı güncelleyerek restoran bilgilerini
          yönetebilirsin.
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

        <View style={styles.switchRow}>
          <View style={styles.switchTextGroup}>
            <Text style={styles.switchLabel}>Restoran aktif</Text>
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
            message="Restoran kaydı güncelleniyor..."
          />
        ) : null}

        <View style={styles.actions}>
          <Button
            title="Değişiklikleri kaydet"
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
