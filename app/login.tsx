// app/login.tsx
import React, { useEffect, useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { useRouter } from "expo-router";
import api from "../lib/api";
import { isAuthenticated, onLogin } from "../lib/auth";

export default function LoginScreen() {
  const router = useRouter();

  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      if (await isAuthenticated()) {
        Alert.alert("Already Logged In", "You are already logged in.");
        router.push("/dashboard");
      }
    })();
  }, []);

  const handleLogin = async () => {
    if (!phone || !password) {
      Alert.alert("Validation", "Please enter phone and password.");
      return;
    }

    setLoading(true);
    try {
      const payload = { phone, password, isAdmin };
      const res = await api.post("/auth/login", payload);
      // adapt to your backend response shape
      const data = res.data;

      if (data?.success) {
        // expected: data.userId, data.token, data.refreshToken (optional)
        await onLogin({
          userId: data.userId ?? data.user?.id ?? null,
          token: data.token ?? data.accessToken ?? null,
          refreshToken: data.refreshToken ?? data.refreshToken ?? null,
          isAdmin: !!isAdmin,
        });

        Alert.alert("Success", data.message ?? "Logged in successfully");

        // small delay to let user see the message (web used setTimeout)
        setTimeout(() => {
          if (isAdmin) {
            // route to admin dashboard
            router.replace("/admin/dashboard");
          } else {
            router.replace("/dashboard");
          }
        }, 500);
      } else {
        Alert.alert("Login failed", data?.message ?? "Invalid credentials");
      }
    } catch (err: any) {
      console.error("Login error:", err?.response?.data ?? err.message ?? err);
      const msg = err?.response?.data?.message ?? "Something went wrong!";
      Alert.alert("Error", msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
        
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <View style={styles.card}>
            <View style={styles.logoBox}>
              <Text style={styles.logoText}>K</Text>
            </View>

            <Text style={styles.title}>Krishi Sakhi</Text>
            <Text style={styles.subtitle}>Sign in to your account</Text>

            <View style={{ width: "100%", marginTop: 16 }}>
              <Text style={styles.label}>Phone</Text>
              <TextInput
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                placeholder="Enter phone"
                style={styles.input}
                autoCapitalize="none"
                autoCorrect={false}
              />

              <Text style={[styles.label, { marginTop: 12 }]}>Password</Text>
              <TextInput
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                placeholder="Enter password"
                style={styles.input}
              />

              <View style={styles.row}>
                <TouchableOpacity
                  onPress={() => setIsAdmin((s) => !s)}
                  style={styles.checkboxRow}
                >
                  <View style={[styles.checkbox, isAdmin && styles.checkboxChecked]}>
                    {isAdmin && <View style={styles.checkboxDot} />}
                  </View>
                  <Text style={styles.checkboxLabel}>Login as Admin</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity style={styles.loginBtn} onPress={handleLogin} disabled={loading}>
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.loginBtnText}>Sign In</Text>
                )}
              </TouchableOpacity>
            </View>

            <View style={styles.dividerRow}>
              <View style={styles.divider} />
              <Text style={styles.dividerText}>OR</Text>
              <View style={styles.divider} />
            </View>

            {/* Placeholder for GoogleAuth or other social login */}
            <TouchableOpacity
              style={styles.googleBtn}
              onPress={() => Alert.alert("Google Sign-In", "Integrate Google Sign-In here.")}
            >
              <Text style={styles.googleText}>Continue with Google</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => router.push("/register")}>
              <Text style={styles.bottomText}>
                Don't have an account? <Text style={styles.linkText}>Sign Up</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#0080ffff" },
  container: { flexGrow: 1, justifyContent: "center", alignItems: "center", padding: 20 },
  card: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#dcfce7",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 6,
  },
  logoBox: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: "#16a34a",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  logoText: { color: "#fff", fontWeight: "800", fontSize: 20 },
  title: { fontSize: 20, fontWeight: "800", color: "#111827" },
  subtitle: { fontSize: 12, color: "#6b7280", marginTop: 4 },
  label: { fontSize: 13, color: "#374151", marginBottom: 6, marginTop: 6 },
  input: {
    width: "100%",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#bbf7d0",
    backgroundColor: "#f0fdf4",
  },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 10 },
  checkboxRow: { flexDirection: "row", alignItems: "center" },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#9ca3af",
    marginRight: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxChecked: {
    backgroundColor: "#16a34a",
    borderColor: "#16a34a",
  },
  checkboxDot: { width: 10, height: 10, backgroundColor: "#fff", borderRadius: 2 },
  checkboxLabel: { color: "#374151" },
  loginBtn: {
    marginTop: 14,
    width: "100%",
    backgroundColor: "#16a34a",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  loginBtnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  dividerRow: { flexDirection: "row", alignItems: "center", width: "100%", marginVertical: 16 },
  divider: { flex: 1, height: 1, backgroundColor: "#dcfce7" },
  dividerText: { marginHorizontal: 10, color: "#9ca3af", fontWeight: "700", fontSize: 12 },
  googleBtn: {
    width: "100%",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    backgroundColor: "#fff",
    marginBottom: 12,
  },
  googleText: { color: "#374151" },
  bottomText: { fontSize: 13, color: "#6b7280", marginTop: 8, textAlign: "center" },
  linkText: { color: "#16a34a", fontWeight: "700" },
});
