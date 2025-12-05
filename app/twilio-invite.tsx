// app/twilio-invite.tsx
import React from "react";
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  Image,
  ImageBackground,
  TouchableOpacity,
  Dimensions,
  ScrollView,
} from "react-native";
import { Link, useRouter } from "expo-router";

const { width } = Dimensions.get("window");

export default function TwilioInvite() {
  const router = useRouter();

  // If you prefer Link from expo-router (works same as web Link)
  // <Link href="/login" asChild><TouchableOpacity>...</TouchableOpacity></Link>
  // Or use router.push('/login')

  return (
    <SafeAreaView style={styles.safe}>
      <ImageBackground
        // Local asset: replace require(...) with { uri: 'https://...' } for remote
        source={{ uri: "https://media.istockphoto.com/id/1328004520/photo/healthy-young-soybean-crop-in-field-at-dawn.jpg?s=612x612&w=0&k=20&c=XRw20PArfhkh6LLgFrgvycPLm0Uy9y7lu9U7fLqabVY=" }}
        style={styles.bg}
        resizeMode="cover"
      >
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <View style={styles.card}>
            <Text style={styles.title}>Subscribe to WhatsApp Alerts</Text>
            <Text style={styles.subtitle}>
              Powered by Twilio – get real-time Krishi updates on WhatsApp.
            </Text>

            <View style={styles.qrWrap}>
              <Image
                // Local asset for QR: replace require(...) with { uri: 'https://...' } if remote
                source={{ uri: "https://media.istockphoto.com/id/1328004520/photo/healthy-young-soybean-crop-in-field-at-dawn.jpg?s=612x612&w=0&k=20&c=XRw20PArfhkh6LLgFrgvycPLm0Uy9y7lu9U7fLqabVY=" }}
                style={styles.qrImage}
                resizeMode="cover"
              />
              <View style={styles.qrOverlay}>
                <Text style={styles.qrOverlayText}>Scan to subscribe on WhatsApp</Text>
              </View>
            </View>

            <Text style={styles.desc}>
              Scan the QR code to receive market prices, pest alerts, and crop tips
              directly on WhatsApp.
            </Text>

            {/* Using Link */}
            <View style={{ width: "100%", marginTop: 8 }}>
              <Link href="/login" asChild>
                <TouchableOpacity style={styles.continueBtn}>
                  <Text style={styles.continueText}>Continue</Text>
                </TouchableOpacity>
              </Link>

              {/* If you prefer using router: uncomment below and remove Link above
              <TouchableOpacity
                style={styles.continueBtn}
                onPress={() => router.push('/login')}
              >
                <Text style={styles.continueText}>Continue</Text>
              </TouchableOpacity>
              */}
            </View>

            <Text style={styles.tiny}>By continuing, you agree to receive WhatsApp updates.</Text>
          </View>
        </ScrollView>
      </ImageBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff" },
  bg: { flex: 1 },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  card: {
    width: "100%",
    maxWidth: 540,
    backgroundColor: "#ffffff",
    paddingVertical: 28,
    paddingHorizontal: 22,
    borderRadius: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 6,
    borderWidth: 1,
    borderColor: "#d1fae5", // green-200 like your web design
  },
  title: {
    fontSize: 20,
    fontWeight: "800",
    color: "#065f46", // green-700
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 13,
    color: "#6b7280",
    marginBottom: 18,
    textAlign: "center",
  },
  qrWrap: {
    width: 192,
    height: 192,
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 14,
    borderWidth: 2,
    borderColor: "#bbf7d0",
    backgroundColor: "#fff",
  },
  qrImage: {
    width: "100%",
    height: "100%",
  },
  qrOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(5,150,105,0.15)", // green-700-ish overlay at 15%
    opacity: 0,
    justifyContent: "center",
    alignItems: "center",
  },
  qrOverlayText: {
    color: "#fff",
    fontWeight: "700",
    textAlign: "center",
    paddingHorizontal: 10,
    fontSize: 13,
  },
  desc: {
    color: "#374151",
    textAlign: "center",
    fontSize: 13,
    marginTop: 4,
    marginBottom: 8,
    paddingHorizontal: 6,
  },
  continueBtn: {
    width: "100%",
    backgroundColor: "#16a34a",
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 6,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
  },
  continueText: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 15,
  },
  tiny: {
    marginTop: 12,
    fontSize: 11,
    color: "#9ca3af",
    textAlign: "center",
  },
});
