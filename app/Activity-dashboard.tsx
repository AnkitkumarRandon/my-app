// app/activity-dashboard.tsx
import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Alert,
  ScrollView,
  RefreshControl,
} from "react-native";
import { FontAwesome5, FontAwesome } from "@expo/vector-icons";
import api from "../lib/api"; // your axios instance
import * as Haptics from "expo-haptics";
import { Picker } from "@react-native-picker/picker";
import { useRouter } from "expo-router";

type Activity = {
  _id?: string;
  timestamp?: string;
  type?: string;
  note?: string;
  field?: string;
  user?: string;
};

const iconsMap: Record<string, any> = {
  irrigation: <FontAwesome5 name="tint" size={18} color="#16a34a" />,
  fertilization: <FontAwesome5 name="leaf" size={18} color="#10b981" />,
  pesticide_application: <FontAwesome5 name="bug" size={18} color="#ef4444" />,
  harvesting: <FontAwesome5 name="tractor" size={18} color="#f59e0b" />,
  other: <FontAwesome5 name="ellipsis-h" size={18} color="#6b7280" />,
};

export default function ActivityDashboard() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [aiLoading, setAiLoading] = useState<boolean>(false);

  // UI state
  const [query, setQuery] = useState<string>("");
  const [filterType, setFilterType] = useState<string>("all");
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [lastAiAt, setLastAiAt] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const router = useRouter();

  useEffect(() => {
    loadActivities();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadActivities = async () => {
    setLoading(true);
    try {
      const res = await api.get("/activity/list");
      // adapt if your backend returns the array directly or in res.data.data
      const data = res.data?.data ?? res.data ?? [];
      setActivities(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load activities:", err);
      Alert.alert("Error", "Failed to load activities.");
    } finally {
      setLoading(false);
    }
  };

  const refresh = async () => {
    setRefreshing(true);
    await loadActivities();
    setRefreshing(false);
  };

  // derived lists
  const activityTypes = useMemo(() => {
    const s = new Set<string>();
    activities.forEach((a) => {
      if (a.type) s.add(a.type);
    });
    return Array.from(s);
  }, [activities]);

  const topActivityTypes = useMemo(() => {
    const freq: Record<string, number> = {};
    activities.forEach((a) => {
      const k = a.type || "other";
      freq[k] = (freq[k] || 0) + 1;
    });
    const arr = Object.keys(freq).map((k) => ({ type: k, count: freq[k] }));
    arr.sort((a, b) => b.count - a.count);
    return arr.slice(0, 10);
  }, [activities]);

  const displayed = useMemo(() => {
    const q = query.trim().toLowerCase();
    return activities
      .filter((a) => (filterType === "all" ? true : a.type === filterType))
      .filter((a) => {
        if (!q) return true;
        return (
          (a.note || "").toLowerCase().includes(q) ||
          (a.type || "").toLowerCase().includes(q) ||
          (a.field || "").toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const da = new Date(a.timestamp || 0).getTime();
        const db = new Date(b.timestamp || 0).getTime();
        return db - da;
      });
  }, [activities, filterType, query]);

  function prettyDate(iso?: string) {
    if (!iso) return "—";
    try {
      const d = new Date(iso);
      return d.toLocaleString();
    } catch {
      return iso;
    }
  }

  function truncateText(str?: string, n = 300) {
    if (!str) return "";
    return str.length > n ? str.slice(0, n) + "…" : str;
  }

  const generateAiSuggestions = async () => {
    setAiLoading(true);
    setSuggestions([]);
    setLastAiAt(null);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      const res = await api.post("/advisory/generate-suggestions");
      const data = res.data ?? {};
      if (data?.suggestions && Array.isArray(data.suggestions) && data.suggestions.length) {
        setSuggestions(data.suggestions);
        setLastAiAt(new Date().toISOString());
      } else {
        setSuggestions([{ title: "No suggestions", description: "No suggestions were generated." }]);
      }
    } catch (err) {
      console.error("AI suggestion error:", err);
      Alert.alert("AI Error", "Failed to generate suggestions.");
      setSuggestions([{ title: "Error", description: "AI generation failed." }]);
    } finally {
      setAiLoading(false);
    }
  };

  const renderActivity = ({ item }: { item: Activity }) => {
    const icon = iconsMap[item.type || "other"] ?? <FontAwesome name="check-circle" size={18} color="#6b7280" />;
    return (
      <View style={styles.activityRow}>
        <View style={styles.iconBox}>
          {iconsMap[item.type || "other"] ?? <FontAwesome name="check-circle" size={18} color="#6b7280" />}
        </View>

        <View style={styles.activityBody}>
          <View style={styles.activityHeader}>
            <Text style={styles.activityTitle}>{(item.type || "other").replace(/_/g, " ")}</Text>
            <Text style={styles.activityTime}>{prettyDate(item.timestamp)}</Text>
          </View>

          {item.note ? <Text style={styles.activityNote}>{truncateText(item.note, 600)}</Text> : null}

          <View style={styles.metaRow}>
            <View style={styles.metaPill}>
              <Text style={styles.metaPillText}>{item.field ?? "—"}</Text>
            </View>
            <View style={[styles.metaPill, { backgroundColor: "#f3f4f6" }]}>
              <Text style={[styles.metaPillText, { color: "#6b7280" }]}>Logged by: {item.user ?? "—"}</Text>
            </View>
          </View>
        </View>
      </View>
    );
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
    >
      <View style={styles.mainGrid}>
        {/* Left: activities */}
        <View style={styles.left}>
          <View style={styles.card}>
            <View style={styles.headerRow}>
              <View>
                <Text style={styles.headerTitle}>Activity Dashboard</Text>
                <Text style={styles.headerSubtitle}>Recent operations</Text>
              </View>

              <View style={styles.rightControls}>
                <View style={{ alignItems: "flex-end" }}>
                  <Text style={styles.bigNumber}>{activities.length}</Text>
                  <Text style={styles.smallLabel}>Total activities</Text>
                </View>

                <TouchableOpacity
                  onPress={loadActivities}
                  style={styles.iconButton}
                  accessibilityLabel="Refresh"
                >
                  <FontAwesome5 name="sync-alt" size={16} color="#111827" />
                </TouchableOpacity>
              </View>
            </View>

            {/* controls */}
            <View style={styles.controlsRow}>
              <View style={{ flex: 1, marginRight: 8 }}>
                <View style={styles.searchWrap}>
                  <TextInput
                    value={query}
                    onChangeText={setQuery}
                    placeholder="Search activities..."
                    style={styles.searchInput}
                  />
                  <FontAwesome5 name="search" size={16} color="#9ca3af" style={styles.searchIcon} />
                </View>
              </View>

              <View style={styles.pickerWrap}>
                <Picker
                  selectedValue={filterType}
                  onValueChange={(v) => setFilterType(String(v))}
                  style={{ width: "100%" }}
                >
                  <Picker.Item label="All types" value="all" />
                  {activityTypes.map((tt) => (
                    <Picker.Item key={tt} label={tt} value={tt} />
                  ))}
                </Picker>
              </View>
            </View>

            {/* timeline */}
            <View style={{ marginTop: 12 }}>
              {loading ? (
                <View style={styles.loadingWrap}>
                  <ActivityIndicator />
                  <Text style={{ marginTop: 8, color: "#6b7280" }}>Loading activities...</Text>
                </View>
              ) : displayed.length ? (
                <FlatList
                  data={displayed}
                  keyExtractor={(i) => i._id ?? i.timestamp ?? Math.random().toString()}
                  renderItem={renderActivity}
                  scrollEnabled={false}
                />
              ) : (
                <View style={{ padding: 18 }}>
                  <Text style={{ color: "#9ca3af" }}>No activities found.</Text>
                </View>
              )}
            </View>
          </View>

          {/* small stats */}
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Unique types</Text>
              <Text style={styles.statValue}>{activityTypes.length}</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Top activity</Text>
              <Text style={styles.statValue}>{topActivityTypes[0]?.type ?? "—"}</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Most recent</Text>
              <Text style={styles.statValue}>{activities[0] ? prettyDate(activities[0].timestamp) : "—"}</Text>
            </View>
          </View>
        </View>

        {/* Right column */}
        <View style={styles.right}>
          <View style={styles.card}>
            <Text style={styles.headerTitle}>AI Suggestions</Text>
            <Text style={styles.headerSubtitle}>Get contextual suggestions for next steps</Text>

            <View style={{ marginTop: 12 }}>
              <Text style={{ color: "#374151", marginBottom: 8 }}>Top activity types</Text>
              {topActivityTypes.slice(0, 5).map((titem) => (
                <Text key={titem.type} style={{ color: "#4b5563", marginTop: 4 }}>
                  • {titem.type} — {titem.count}
                </Text>
              ))}
            </View>

            <View style={{ flexDirection: "row", gap: 8, marginTop: 12 }}>
              <TouchableOpacity
                onPress={generateAiSuggestions}
                disabled={aiLoading}
                style={[styles.generateBtn, aiLoading && { opacity: 0.7 }]}
              >
                {aiLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.generateBtnText}>Generate</Text>}
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  setSuggestions([]);
                  setLastAiAt(null);
                }}
                style={styles.clearBtn}
              >
                <Text>Clear</Text>
              </TouchableOpacity>
            </View>

            <View style={{ marginTop: 12 }}>
              {aiLoading && <Text style={{ color: "#9ca3af" }}>AI is thinking...</Text>}

              {!aiLoading && suggestions.length === 0 && (
                <Text style={{ color: "#9ca3af" }}>No suggestions generated yet.</Text>
              )}

              {suggestions.map((s, i) => (
                <View key={i} style={styles.suggestionCard}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                    <Text style={{ fontWeight: "700" }}>{s.title ?? `Suggestion ${i + 1}`}</Text>
                    {s.confidence ? <Text style={{ color: "#6b7280" }}>{Math.round(s.confidence * 100)}%</Text> : null}
                  </View>

                  {s.description && <Text style={{ marginTop: 6, color: "#374151" }}>{s.description}</Text>}
                  {s.timing && <Text style={{ marginTop: 6, color: "#6b7280" }}>Timing: {s.timing}</Text>}
                  {s.reason && <Text style={{ marginTop: 6, color: "#6b7280" }}>Reason: {s.reason}</Text>}
                </View>
              ))}

              {lastAiAt ? (
                <Text style={{ marginTop: 8, color: "#9ca3af", fontSize: 12 }}>Last generated: {prettyDate(lastAiAt)}</Text>
              ) : null}
            </View>
          </View>

          <View style={[styles.card, { marginTop: 12 }]}>
            <Text style={{ fontWeight: "700", marginBottom: 8 }}>How AI works</Text>
            <Text style={{ color: "#6b7280" }}>• Uses top & recent activity types</Text>
            <Text style={{ color: "#6b7280" }}>• Flags anomalies using historical trends</Text>
            <Text style={{ color: "#6b7280" }}>• Provides advisory notes & timings</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 12, paddingBottom: 40 },
  mainGrid: { flexDirection: "row" },
  left: { flex: 2, paddingRight: 8 },
  right: { flex: 1, paddingLeft: 8 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 3,
  },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  headerTitle: { fontSize: 16, fontWeight: "800", color: "#111827" },
  headerSubtitle: { fontSize: 12, color: "#6b7280" },
  rightControls: { flexDirection: "row", alignItems: "center", gap: 10 },
  bigNumber: { fontSize: 18, fontWeight: "800", color: "#111827" },
  smallLabel: { fontSize: 12, color: "#6b7280" },

  iconButton: {
    marginLeft: 10,
    padding: 8,
    borderRadius: 8,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },

  controlsRow: { flexDirection: "row", alignItems: "center", marginTop: 12 },
  searchWrap: { position: "relative", backgroundColor: "#f8fafc", borderRadius: 8, paddingRight: 36 },
  searchInput: { padding: 10, paddingRight: 40 },
  searchIcon: { position: "absolute", right: 10, top: 12 },

  pickerWrap: {
    width: 140,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    overflow: "hidden",
    backgroundColor: "#fff",
  },

  loadingWrap: { padding: 20, alignItems: "center" },

  activityRow: { flexDirection: "row", gap: 12, paddingVertical: 12, alignItems: "flex-start" },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#eef2f7",
    alignItems: "center",
    justifyContent: "center",
  },
  activityBody: { flex: 1 },
  activityHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  activityTitle: { fontWeight: "700", textTransform: "capitalize", color: "#111827" },
  activityTime: { fontSize: 12, color: "#9ca3af" },
  activityNote: { marginTop: 8, color: "#374151" },
  metaRow: { flexDirection: "row", marginTop: 8, gap: 8 },
  metaPill: { backgroundColor: "#ecfdf5", paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  metaPillText: { fontSize: 12, color: "#065f46" },

  statsRow: { flexDirection: "row", justifyContent: "space-between", gap: 8, marginTop: 12 },
  statCard: { flex: 1, backgroundColor: "#fff", padding: 12, borderRadius: 8, alignItems: "center" },
  statLabel: { fontSize: 12, color: "#6b7280" },
  statValue: { fontSize: 16, fontWeight: "800", marginTop: 6 },

  generateBtn: {
    flex: 1,
    backgroundColor: "#16a34a",
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: 8,
  },
  generateBtnText: { color: "#fff", fontWeight: "700" },

  clearBtn: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    marginLeft: 8,
  },

  suggestionCard: {
    backgroundColor: "#f8fafc",
    padding: 10,
    borderRadius: 8,
    marginTop: 8,
  },
});
