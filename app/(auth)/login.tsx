import { useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TouchableWithoutFeedback,
  View,
  Keyboard,
} from "react-native";
import { useRouter } from "expo-router";

import { Button, Card, ErrorState, Input, Screen } from "../../components/ui";
import { loginRequest } from "../../services/authService";
import { useAuthStore } from "../../store/authStore";
import { decodeToken } from "../../utils/jwt";
import { normalizeRole } from "../../utils/roleMapper";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const login = useAuthStore((state) => state.login);
  const router = useRouter();

  const handleLogin = async () => {
    if (isSubmitting) return;

    if (!email.trim() || !password.trim()) {
      setError("Email ve şifre alanlarını doldurun.");
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);

      const data = await loginRequest(email.trim(), password);
      const decoded = decodeToken(data.accessToken);
      const normalizedRole = normalizeRole(decoded?.role);

      if (!decoded || !normalizedRole) {
        throw new Error("Invalid token");
      }

      login(
        {
          id: decoded.userId,
          email: decoded.sub,
          role: normalizedRole,
        },
        data.accessToken,
        data.refreshToken
      );
    } catch (error) {
      console.error("Login error:", error);
      setError("Giriş başarısız. Email veya şifrenizi kontrol edip tekrar deneyin.");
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
            <Text style={styles.subtitle}>Hızlı teslimat & Kolay sipariş</Text>
          </View>

          <Card style={styles.formCard}>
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
                title="Giriş başarısız"
                message={error}
                fullScreen={false}
              />
            ) : null}

            <Button
              title="Giriş Yap"
              onPress={handleLogin}
              loading={isSubmitting}
            />
          </Card>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Hesabın yok mu?</Text>
            <Button
              title="Kayıt Ol"
              variant="secondary"
              onPress={() => router.push("/(auth)/register")}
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
