import { useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";

import {
  Button,
  Card,
  ErrorState,
  Input,
  LoadingState,
  Screen,
} from "@/components/ui";
import { uiColors, uiSpacing } from "@/components/ui/theme";
import { useCrudMutation, CrudFieldErrors } from "@/hooks/useCrudPattern";
import {
  AdminCreateUserRequest,
  UserRole,
  createUser,
} from "@/services/adminService";

type AdminCreateUserFormValues = {
  fullName: string;
  email: string;
  password: string;
  role: UserRole;
};

type RoleOption = {
  role: UserRole;
  label: string;
};

const roleOptions: RoleOption[] = [
  { role: "CUSTOMER", label: "Müşteri" },
  { role: "RESTAURANT_OWNER", label: "Restoran Sahibi" },
  { role: "ADMIN", label: "Admin" },
];

function createInitialValues(): AdminCreateUserFormValues {
  return {
    fullName: "",
    email: "",
    password: "",
    role: "CUSTOMER",
  };
}

function validateCreateUserForm(
  values: AdminCreateUserFormValues
): CrudFieldErrors<AdminCreateUserFormValues> {
  const errors: CrudFieldErrors<AdminCreateUserFormValues> = {};

  if (!values.fullName.trim()) {
    errors.fullName = "Ad soyad zorunludur.";
  }

  if (!values.email.trim()) {
    errors.email = "Email zorunludur.";
  } else if (!values.email.includes("@")) {
    errors.email = "Geçerli bir email giriniz.";
  }

  if (!values.password.trim()) {
    errors.password = "Şifre zorunludur.";
  }

  if (!values.role) {
    errors.role = "Rol seçimi zorunludur.";
  }

  return errors;
}

function toCreateUserPayload(
  values: AdminCreateUserFormValues
): AdminCreateUserRequest {
  return {
    fullName: values.fullName.trim(),
    email: values.email.trim(),
    password: values.password,
    role: values.role,
  };
}

export default function CreateUserScreen() {
  const router = useRouter();
  const [values, setValues] = useState<AdminCreateUserFormValues>(
    createInitialValues()
  );
  const {
    errors,
    submitError,
    isSubmitting,
    submitForm,
    clearFieldError,
    clearSubmitError,
  } = useCrudMutation({
    validate: validateCreateUserForm,
    submit: async (currentValues) =>
      createUser(toCreateUserPayload(currentValues)),
    submitErrorMessage:
      "Kullanıcı oluşturulamadı. Lütfen bilgileri kontrol edip tekrar deneyin.",
  });

  function updateField<K extends keyof AdminCreateUserFormValues>(
    key: K,
    value: AdminCreateUserFormValues[K]
  ) {
    setValues((current) => ({ ...current, [key]: value }));
    clearFieldError(key);
    clearSubmitError();
  }

  async function handleSubmit() {
    const result = await submitForm(values);

    if (result) {
      Alert.alert("Başarılı", "Kullanıcı kaydı oluşturuldu.", [
        {
          text: "Tamam",
          onPress: () => router.back(),
        },
      ]);
    }
  }

  return (
    <Screen scrollable contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>ADMIN CREATE</Text>
        <Text style={styles.title}>Yeni kullanıcı</Text>
        <Text style={styles.subtitle}>
          Backend enum değerleriyle uyumlu yeni bir kullanıcı kaydı oluştur.
        </Text>
      </View>

      <Card style={styles.formCard}>
        <Input
          label="Ad Soyad"
          value={values.fullName}
          onChangeText={(text) => updateField("fullName", text)}
          placeholder="Ad Soyad"
          error={errors.fullName}
        />

        <Input
          label="Email"
          value={values.email}
          onChangeText={(text) => updateField("email", text)}
          placeholder="mail@example.com"
          error={errors.email}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <Input
          label="Şifre"
          secureTextEntry
          value={values.password}
          onChangeText={(text) => updateField("password", text)}
          placeholder="Şifre"
          error={errors.password}
        />

        <View style={styles.roleSection}>
          <Text style={styles.roleLabel}>Rol seçimi</Text>
          <Text style={styles.roleHint}>
            Backend&apos;e gönderilecek kullanıcı rolünü seç.
          </Text>
          <View style={styles.roleOptions}>
            {roleOptions.map((option) => {
              const isSelected = values.role === option.role;

              return (
                <Button
                  key={option.role}
                  title={option.label}
                  variant={isSelected ? "primary" : "secondary"}
                  onPress={() => updateField("role", option.role)}
                />
              );
            })}
          </View>
          {errors.role ? (
            <Text style={styles.roleError}>{errors.role}</Text>
          ) : null}
        </View>

        {submitError ? (
          <ErrorState fullScreen={false} message={submitError} />
        ) : null}

        {isSubmitting ? (
          <LoadingState
            fullScreen={false}
            message="Kullanıcı kaydı gönderiliyor..."
          />
        ) : null}

        <View style={styles.actions}>
          <Button
            title="Kullanıcı oluştur"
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
  roleSection: {
    gap: uiSpacing.xs,
  },
  roleLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: uiColors.text,
  },
  roleHint: {
    fontSize: 13,
    lineHeight: 20,
    color: uiColors.textMuted,
  },
  roleOptions: {
    gap: uiSpacing.sm,
  },
  roleError: {
    fontSize: 13,
    color: uiColors.danger,
  },
  actions: {
    gap: uiSpacing.sm,
  },
});
