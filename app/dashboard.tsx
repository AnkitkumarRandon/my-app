// app/dashboard.tsx
import React, { useEffect, useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  ImageBackground,
  ScrollView,
  ActivityIndicator,
  Alert,
  RefreshControl,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import { useRouter } from "expo-router";
import api from "../lib/api"; // your axios instance
import { isAuthenticated } from "../lib/auth"; // from earlier auth helper

const { width } = Dimensions.get("window");

/**
 * Placeholder components — replace these with your real RN components
 * (WeatherCard, Grid, CropCalendar, AddActivity).
 * I kept prop shapes similar to your web code so swapping is easy.
 */
function WeatherCardPlaceholder({ weather }: { weather: any }) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Weather</Text>
      <Text>{weather?.current ? `${weather.current.temp_c}°C` : "No data"}</Text>
    </View>
  );
}

function GridPlaceholder() {
  return (
    <View style={[styles.card, { marginTop: 16 }]}>
      <Text style={styles.cardTitle}>Grid (Overview Cards)</Text>
      <Text>Replace this with your Grid component.</Text>
    </View>
  );
}

function CropCalendarPlaceholder() {
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Today's Planner</Text>
      <Text>Replace this with your CropCalendar component.</Text>
    </View>
  );
}

function AddActivityPlaceholder() {
  return (
    <TouchableOpacity style={styles.addActivityBtn}>
      <Text style={{ color: "#fff", fontWeight: "700" }}>+ Add Activity</Text>
    </TouchableOpacity>
  );
}

/** Main Dashboard screen */
export default function DashboardScreen() {
  const router = useRouter();

  const [cropTips, setCropTips] = useState<any[]>([]);
  const [marketPrices, setMarketPrices] = useState<any[]>([]);
  const [schemes, setSchemes] = useState<any[]>([]);
  const [weather, setWeather] = useState<any | null>(null);
  const [loadingWeather, setLoadingWeather] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState(false);

  // Replace with your real Weather API key; better: load from env
  const WEATHER_API_KEY = "<YOUR_WEATHERAPI_KEY>";

  // fetch tasks / market / schemes — uses api (axios) if available
  const fetchData = async () => {
    try {
      // example endpoint; adapt to your backend
      if (api && api.get) {
        const res = await api.get("/tasks/today");
        // use data as required
        console.log("tasks/today:", res.data);
      } else {
        // fallback: fetch from your backend host (change host if needed)
        const res = await fetch("http://10.121.115.249:5000/tasks/today");
        const data = await res.json();
        console.log("tasks/today (fetch):", data);
      }
    } catch (err) {
      console.error("Market/Schemes error:", err);
    }
  };

  const getTips = async () => {
    try {
      if (api && api.post) {
        const res = await api.post("/advisory/generate-advisory", {});
        setCropTips(res.data?.advisories || []);
      } else {
        // fallback - no-op or replace with fetch
        setCropTips([]);
      }
    } catch (err) {
      console.error("AI Tips error:", err);
    }
  };

  const loadWeather = async () => {
    setLoadingWeather(true);
    try {
      // Using WeatherAPI (same as your web code)
      // For location use a better param (city name or coords); web used "Kerala" earlier
      const q = encodeURIComponent("Kerala");
      const url = `https://api.weatherapi.com/v1/forecast.json?key=${WEATHER_API_KEY}&q=${q}&days=4&aqi=no&alerts=no`;

      const res = await fetch(url);
      const data = await res.json();

      if (data?.current) {
        data.current.temp_c = Math.ceil(data.current.temp_c);
        data.current.feelslike_c = Math.ceil(data.current.feelslike_c);
        data.current.humidity = Math.ceil(data.current.humidity);
        data.current.wind_kph = Math.ceil(data.current.wind_kph);
      }

      setWeather(data);
    } catch (err) {
      console.error("Weather error:", err);
      Alert.alert("Weather Error", "Unable to fetch weather data");
      setWeather(null);
    } finally {
      setLoadingWeather(false);
    }
  };

  // initial auth check + load
  useEffect(() => {
    (async () => {
      if (!(await isAuthenticated())) {
        Alert.alert("Please login", "You must be logged in to view the dashboard");
        router.replace("/login");
        return;
      }

      await getTips();
      await fetchData();
      await loadWeather();
    })();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([getTips(), fetchData(), loadWeather()]);
    setRefreshing(false);
  };

  if (loadingWeather) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <ActivityIndicator size="large" />
          <Text style={{ marginTop: 12, color: "#374151" }}>Loading weather...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!weather) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <Text style={{ color: "#ef4444" }}>Failed to fetch weather</Text>
          <TouchableOpacity onPress={loadWeather} style={{ marginTop: 12 }}>
            <Text style={{ color: "#16a34a" }}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* HERO */}
        <ImageBackground
          source={{
            // Replace with local asset: require('../assets/bg10.jpg') or a remote URL
            uri: "https://cdn.pixabay.com/photo/2016/11/21/12/12/field-1846144_1280.jpg",
          }}
          style={styles.hero}
          resizeMode="cover"
        >
          <View style={styles.heroOverlay} />
          <View style={styles.heroContent}>
            <Text style={styles.heroTitle}>Farmer Dashboard</Text>
            <Text style={styles.heroSubtitle}>Tools and insights to manage your farm</Text>

            <AddActivityPlaceholder />
          </View>
        </ImageBackground>

        {/* Main content */}
        <View style={styles.main}>
          <View style={styles.left}>
            <WeatherCardPlaceholder weather={weather} />
            {/* ai crop tips preview */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>AI Crop Tips</Text>
              {cropTips.length ? (
                cropTips.map((t, i) => (
                  <Text key={i} style={{ marginTop: 8, color: "#4b5563" }}>
                    • {t}
                  </Text>
                ))
              ) : (
                <Text style={{ color: "#9ca3af", marginTop: 8 }}>No tips available</Text>
              )}
            </View>
          </View>

          <View style={styles.right}>
            <CropCalendarPlaceholder />
          </View>
        </View>

        <GridPlaceholder />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#f0fdf4" }, // green-50 like web
  container: { paddingBottom: 40 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },

  hero: {
    width: "100%",
    height: 220,
    justifyContent: "center",
    alignItems: "center",
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.3)",
  },
  heroContent: {
    zIndex: 2,
    alignItems: "center",
    paddingHorizontal: 18,
  },
  heroTitle: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "800",
    marginBottom: 6,
  },
  heroSubtitle: {
    color: "#e6f4ea",
    fontSize: 13,
    marginBottom: 12,
  },

  main: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginTop: 16,
    gap: 12,
  },
  left: { flex: 2 },
  right: { flex: 1, paddingLeft: 12 },

  card: {
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
    marginHorizontal: 0,
    width: width - 32,
    alignSelf: "center",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 4,
  },
  cardTitle: { fontSize: 16, fontWeight: "700", color: "#111827" },

  addActivityBtn: {
    backgroundColor: "#16a34a",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    marginTop: 8,
  },
});
