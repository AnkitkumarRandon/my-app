// app/register.tsx
import React, { useEffect, useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  ImageBackground,
} from "react-native";
import { useRouter } from "expo-router";
// import GoogleAuth component if you have RN implementation
// import GoogleAuth from "../components/GoogleAuth";
import api from "../lib/api"; // ensure this exists (provided earlier)

export default function RegisterScreen() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // optional: scroll to top behavior on mount; not required in RN
  }, []);

  const handleRegister = async () => {
    if (!name.trim() || !phone.trim() || !password) {
      Alert.alert("Validation", "Please fill all fields.");
      return;
    }

    setLoading(true);
    try {
      // Prefer axios instance if available
      let data;
      if (api && api.post) {
        const res = await api.post("/auth/register", { name, phone, password });
        data = res.data;
      } else {
        // fallback to fetch (replace API_BASE with your host)
        const res = await fetch("http://10.121.115.249:5000/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, phone, password }),
        });
        data = await res.json();
      }

      if (data?.success) {
        Alert.alert("Success", data.message ?? "Registration successful");
        // navigate to verify-otp and pass phone as query param
        router.push(`/verify-otp?phone=${encodeURIComponent(phone)}`);
      } else {
        Alert.alert("Registration failed", data?.message ?? "Try again");
      }
    } catch (err: any) {
      console.error("Register error:", err?.response?.data ?? err.message ?? err);
      Alert.alert("Error", err?.response?.data?.message ?? "Registration failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ImageBackground
        source={{
          uri: "https://t4.ftcdn.net/jpg/03/03/21/41/360_F_303214121_oNaiP4BcP65GOvcNIiieHlyelQBR3Rdh.jpg",
        }}
        style={styles.bg}
        resizeMode="cover"
      >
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
              <Text style={styles.subtitle}>Create your account</Text>
              <Text style={styles.small}>Join to manage your agri activities</Text>

              <View style={{ width: "100%", marginTop: 16 }}>
                <Text style={styles.label}>Name</Text>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="Enter your name"
                  style={styles.input}
                  autoCapitalize="words"
                />

                <Text style={[styles.label, { marginTop: 12 }]}>Phone</Text>
                <TextInput
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                  placeholder="Enter your phone"
                  style={styles.input}
                />

                <Text style={[styles.label, { marginTop: 12 }]}>Password</Text>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Create a password"
                  secureTextEntry
                  style={styles.input}
                />

                <TouchableOpacity
                  style={[styles.button, loading && { opacity: 0.7 }]}
                  onPress={handleRegister}
                  disabled={loading}
                >
                  <Text style={styles.buttonText}>{loading ? "Signing up..." : "Sign Up"}</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.dividerRow}>
                <View style={styles.divider} />
                <Text style={styles.dividerText}>OR</Text>
                <View style={styles.divider} />
              </View>

              {/* Replace with real Google auth if available */}
              <TouchableOpacity
                style={styles.googleBtn}
                onPress={() => Alert.alert("Google Sign-In", "Integrate Google Sign-In here.")}
              >
                <Text style={styles.googleText}>Continue with Google</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => router.push("/login")}>
                <Text style={styles.bottomText}>
                  Already have an account? <Text style={styles.linkText}>Login</Text>
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </ImageBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#000" },
  bg: { flex: 1, width: "100%", height: "100%" },
  container: { flexGrow: 1, justifyContent: "center", alignItems: "center", padding: 20 },
  card: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: "rgba(255,255,255,0.95)",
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
  small: { fontSize: 12, color: "#9ca3af", marginTop: 4 },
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
  button: {
    marginTop: 14,
    width: "100%",
    backgroundColor: "#16a34a",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontWeight: "700", fontSize: 15 },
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
