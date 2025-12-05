// app/home.tsx
import React from "react";
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  ImageBackground,
  TouchableOpacity,
  ScrollView,
  FlatList,
  Dimensions,
} from "react-native";
import { Link } from "expo-router";
import { Feather } from "@expo/vector-icons";

const { width } = Dimensions.get("window");

const features = [
  {
    key: "1",
    iconName: "cloud",
    title: "Weather Intelligence",
    description: "Real-time weather forecasts and alerts tailored for Kerala's climate",
  },
  {
    key: "2",
    iconName: "trending-up",
    title: "Market Insights",
    description: "Live market prices and trends to maximize your profits",
  },
  {
    key: "3",
    iconName: "shield",
    title: "Disease Detection",
    description: "AI-powered crop disease identification and treatment recommendations",
  },
  {
    key: "4",
    iconName: "users",
    title: "Expert Support",
    description: "24/7 AI assistant for all your farming questions",
  },
];

export default function Home() {
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* HERO */}
        <ImageBackground
          source={{
            uri: "https://cdn.pixabay.com/photo/2020/01/22/16/33/rice-4785684_1280.jpg",
          }}
          style={styles.hero}
          resizeMode="cover"
        >
          <View style={styles.overlay} />

          <View style={styles.heroContent}>
            <Text style={styles.heroTitle}>Ai-Powered Farming Assistant for Kerala</Text>
            <Text style={styles.heroSubtitle}>
              Empowering kerala farmers with smart technology for better crops, weather
              insights, and market intelligence
            </Text>

            <View style={styles.heroButtons}>
              <Link href="/twilio-invite" asChild>
                <TouchableOpacity style={styles.primaryBtn}>
                  <Text style={styles.primaryBtnText}>GetStarted</Text>
                  <Feather name="arrow-right" size={18} style={{ marginLeft: 8 }} />
                </TouchableOpacity>
              </Link>

              <Link href="/twilio-invite" asChild>
                <TouchableOpacity style={styles.ghostBtn}>
                  <Text style={styles.ghostBtnText}>Login</Text>
                </TouchableOpacity>
              </Link>
            </View>
          </View>
        </ImageBackground>

        {/* Features */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Smart Farming Solutions</Text>
          <Text style={styles.sectionSub}>
            Comprehensive tools designed specifically for Kerala's agricultural landscape
          </Text>

          <FlatList
            data={features}
            numColumns={2}
            columnWrapperStyle={styles.featureRow}
            keyExtractor={(item) => item.key}
            renderItem={({ item }) => (
              <View style={styles.featureCard}>
                <View style={styles.iconBox}>
                  <Feather name={item.iconName as any} size={20} style={styles.icon} />
                </View>

                <Text style={styles.featureTitle}>{item.title}</Text>
                <Text style={styles.featureDesc}>{item.description}</Text>
              </View>
            )}
            scrollEnabled={false}
            style={{ width: "100%", marginTop: 16 }}
          />
        </View>

        {/* CTA */}
        <View style={styles.cta}>
          <Text style={styles.ctaTitle}>Ready to Transform Your Farming?</Text>
          <Text style={styles.ctaSub}>
            Join thousands of Kerala farmers using AI to improve yields and profits.
          </Text>

          <Link href="/register" asChild>
            <TouchableOpacity style={styles.ctaBtn}>
              <Text style={styles.ctaBtnText}>Start Your Journey</Text>
              <Feather name="arrow-right" size={18} style={{ marginLeft: 8 }} />
            </TouchableOpacity>
          </Link>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff" },
  container: { alignItems: "center", paddingBottom: 40 },
  hero: {
    width: "100%",
    height: 380,
    justifyContent: "center",
    alignItems: "center",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.45)",
    // subtle blur effect not supported on all platforms — kept as dark overlay
  },
  heroContent: {
    width: "90%",
    alignItems: "center",
    zIndex: 2,
  },
  heroTitle: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 12,
  },
  heroSubtitle: {
    color: "#e6e6e6",
    fontSize: 16,
    textAlign: "center",
    marginBottom: 18,
    lineHeight: 22,
  },
  heroButtons: {
    flexDirection: "row",
    gap: 12,
  },
  primaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#16a34a", // green-500
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 14,
    elevation: 3,
  },
  primaryBtnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
  ghostBtn: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.45)",
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 14,
    marginLeft: 10,
  },
  ghostBtnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },

  /* Features */
  section: {
    width: "100%",
    paddingHorizontal: 20,
    paddingVertical: 24,
    backgroundColor: "#fff",
  },
  sectionTitle: {
    textAlign: "center",
    fontSize: 22,
    fontWeight: "800",
    color: "#111827",
  },
  sectionSub: {
    textAlign: "center",
    fontSize: 14,
    color: "#6b7280",
    marginTop: 8,
  },
  featureRow: {
    justifyContent: "space-between",
    marginTop: 16,
  },
  featureCard: {
    width: (width - 60) / 2, // two columns with side padding
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#f3f4f6",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
    marginBottom: 12,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: "#dcfce7", // green-100
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  icon: {
    color: "#16a34a", // green-600
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 6,
  },
  featureDesc: {
    fontSize: 13,
    color: "#6b7280",
    lineHeight: 18,
  },

  /* CTA */
  cta: {
    width: "100%",
    paddingHorizontal: 20,
    paddingVertical: 28,
    backgroundColor: "#16a34a",
    alignItems: "center",
    marginTop: 16,
    borderRadius: 8,
  },
  ctaTitle: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "800",
    textAlign: "center",
  },
  ctaSub: {
    color: "#e6f9ec",
    fontSize: 14,
    textAlign: "center",
    marginTop: 8,
    marginBottom: 16,
    maxWidth: 600,
  },
  ctaBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 12,
  },
  ctaBtnText: {
    color: "#16a34a",
    fontWeight: "800",
    fontSize: 16,
  },
});
