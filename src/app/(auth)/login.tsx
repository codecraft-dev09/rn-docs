import { ThemedText } from "@/components/ui/themed-text";
import { ThemedView } from "@/components/ui/themed-view";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useAuth } from "@/providers/auth-provider";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function LoginScreen() {
  const theme = useTheme();
  const { signIn } = useAuth();

  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setisLoading] = useState<boolean>(false);

  const handleSubmit = async () => {
    if (!email.trim() || !password) {
      setError("Please enter your email & password");
      return;
    }

    setisLoading(true);
    setError(null);

    try {
      await signIn(email, password);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Login failed. Please try again.",
      );
      setisLoading(false);
    }
  };

  const inputStyle = [
    styles.input,
    { color: theme.text, backgroundColor: theme.backgroundElement },
  ];

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.form}
        >
          <ThemedText type="subtitle">Log in</ThemedText>
          <ThemedText type="small">
            Student: student@example.com / demo123
          </ThemedText>
          <ThemedText type="small">
            Admin demo: admin@example.com / demo123 (access denied)
          </ThemedText>
          <TextInput
            style={inputStyle}
            value={email}
            onChangeText={setEmail}
            placeholder="Email"
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
          />

          <TextInput
            style={inputStyle}
            value={password}
            onChangeText={setPassword}
            placeholder="password"
            autoCapitalize="none"
            autoComplete="password"
            autoCorrect={false}
            secureTextEntry
          />

          {error && <ThemedText type="small">{error}</ThemedText>}

          <Pressable
            style={styles.button}
            onPress={handleSubmit}
            disabled={isLoading}
          >
            <ThemedText style={styles.buttonText}>
              {isLoading ? "Logging in..." : "Log in"}
            </ThemedText>
          </Pressable>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
  },

  safeArea: {
    flex: 1,
    width: "100%",
    maxWidth: 480,
    paddingHorizontal: Spacing.four,
  },

  form: {
    flex: 1,
    justifyContent: "center",
    gap: Spacing.three,
  },

  input: {
    height: 52,
    borderRadius: Spacing.three,
    paddingHorizontal: Spacing.three,
    fontSize: 16,
  },

  button: {
    height: 52,
    borderRadius: Spacing.four,
    backgroundColor: "#0094ba",
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: { color: "white", fontWeight: 600 },
});
