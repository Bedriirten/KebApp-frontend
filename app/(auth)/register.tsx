import { useState } from "react";
import {
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { useRouter } from "expo-router";

import { Button, Card, ErrorState, Input, Screen } from "../../components/ui";
import { registerRequest } from "../../services/authService";

export default function RegisterScreen() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const router = useRouter();

  const handleRegister = async () => {
    if (isSubmitting) return;

    if (!fullName.trim() || !email.trim() || !password.trim()) {
      setError("Tüm alanları doldurun.");
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);
      await registerRequest(fullName.trim(), email.trim(), password);
      router.push("/(auth)/login");
    } catch (error) {
      console.error("Register error:", error);
      setError("Kayıt oluşturulamadı. Bilgilerinizi kontrol edip tekrar deneyin.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <Screen scrollable contentContainerStyle={styles.screenContent}>
          <View style={styles.header}>
            <Image
              source={require("../../assets/images/logo.png")}
              style={styles.logo}
              resizeMode="contain"
            />
            <Text style={styles.title}>KebApp</Text>
            <Text style={styles.subtitle}>Yeni hesabını oluştur</Text>
          </View>

          <Card style={styles.formCard}>
            <Input
              label="Ad Soyad"
              value={fullName}
              onChangeText={setFullName}
              placeholder="Adınız soyadınız"
            />

            <Input
              label="Email"
              value={email}
              onChangeText={setEmail}
              placeholder="Email adresiniz"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />

            <Input
              label="Şifre"
              value={password}
              onChangeText={setPassword}
              placeholder="Şifreniz"
              secureTextEntry
            />

            {error ? (
              <ErrorState
                title="Kayıt başarısız"
                message={error}
                fullScreen={false}
              />
            ) : null}

            <Button
              title="Kayıt Ol"
              onPress={handleRegister}
              loading={isSubmitting}
            />
          </Card>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Zaten hesabın var mı?</Text>
            <Button
              title="Girişe Dön"
              variant="secondary"
              onPress={() => router.push("/(auth)/login")}
            />
          </View>
        </Screen>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  screenContent: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 24,
    gap: 20,
  },
  header: {
    alignItems: "center",
    gap: 6,
  },
  logo: {
    width: 120,
    height: 120,
    borderRadius: 30,
  },
  title: {
    fontSize: 30,
    fontWeight: "800",
    color: "#1f1f1f",
  },
  subtitle: {
    fontSize: 14,
    color: "#6b675f",
    textAlign: "center",
  },
  formCard: {
    gap: 16,
  },
  footer: {
    gap: 10,
  },
  footerText: {
    textAlign: "center",
    color: "#5c564d",
    fontSize: 14,
  },
});
