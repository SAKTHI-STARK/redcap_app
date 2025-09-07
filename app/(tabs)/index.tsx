import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useAuth } from "@/contexts/AuthContext";
import { Truck, Package, MapPin, Clock } from "lucide-react-native";
import apiService from "@/services/api";

interface UserDashboardProps {
  onStartBooking: () => void;
  onTrackPackage: () => void;
  onViewAllBookings: () => void;
}

interface DBBooking {
  id?: number;
  userId?: number;
  trackingCode: string;
  status: string;
  pickupCity?: string;
  pickupState?: string;
  dropoffCity?: string;
  dropoffState?: string;
  pickupAt?: string | null;
  createdAt?: string | null;
}

const formatCityState = (city?: string | null, state?: string | null) => {
  const c = (city || "").trim();
  const s = (state || "").trim();
  if (c && s) return `${c}, ${s}`;
  return c || s || "—";
};

const formatDate = (iso?: string | null) => {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const UserDashboard: React.FC<UserDashboardProps> = ({
  onStartBooking,
  onTrackPackage,
  onViewAllBookings,
}) => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<DBBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    let intervalId: ReturnType<typeof setInterval>;

    const fetchBookings = async () => {
      try {
        setError(null);
        const data = await apiService.getUserBookings();
        if (!cancelled) {
          setBookings(Array.isArray(data.bookings) ? data.bookings : []);
        }
      } catch (err: any) {
        if (!cancelled) {
          console.error("Error fetching bookings:", err);
          setError(err.message || "Failed to load bookings. Please try again.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchBookings();
    intervalId = setInterval(fetchBookings, 10000);

    return () => {
      cancelled = true;
      clearInterval(intervalId);
    };
  }, [user]);

  const totalBookings = bookings.length;
  const activeDeliveries = bookings.filter((b) =>
    ["In Transit", "Out for Delivery", "Accepted", "Assigned"].includes(
      (b.status || "").trim()
    )
  ).length;
  const pendingOrders = bookings.filter(
    (b) => (b.status || "").trim() === "Pending"
  ).length;

  const stats = useMemo(
    () => [
      {
        icon: <Package size={24} color="#2563eb" />,
        label: "Total Bookings",
        value: String(totalBookings),
      },
      {
        icon: <Truck size={24} color="#16a34a" />,
        label: "Active Deliveries",
        value: String(activeDeliveries),
      },
      {
        icon: <Clock size={24} color="#ea580c" />,
        label: "Pending Orders",
        value: String(pendingOrders),
      },
    ],
    [totalBookings, activeDeliveries, pendingOrders]
  );

  const recentBookings = useMemo(() => {
    return bookings
      .slice()
      .sort((a, b) => {
        const da = new Date(a.createdAt || a.pickupAt || 0).getTime();
        const db = new Date(b.createdAt || b.pickupAt || 0).getTime();
        return db - da;
      })
      .slice(0, 3)
      .map((b) => ({
        id: String(b.id ?? b.trackingCode),
        from: formatCityState(b.pickupCity, b.pickupState),
        to: formatCityState(b.dropoffCity, b.dropoffState),
        date: formatDate(b.pickupAt || b.createdAt || undefined),
        status: b.status || "Pending",
      }));
  }, [bookings]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Delivered":
        return { color: "#16a34a", backgroundColor: "#dcfce7" };
      case "In Transit":
      case "Out for Delivery":
        return { color: "#ca8a04", backgroundColor: "#dbeafe" };
      case "Pending":
      case "Accepted":
        return { color: "#2563eb", backgroundColor: "#d1fae5" };
      case "Assigned":
        return { color: "#ea580c", backgroundColor: "#ffedd5" };
      default:
        return { color: "#4b5563", backgroundColor: "#f3f4f6" };
    }
  };

  if (loading) {
    return (
      <LinearGradient
        colors={["#fef2f2", "#fee2e2"]}
        style={styles.loadingContainer}
      >
        <ActivityIndicator size="large" color="#ef4444" />
        <Text style={styles.loadingText}>Loading your dashboard...</Text>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={["#fef2f2", "#fee2e2"]} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Welcome */}
        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <View>
              <Text style={styles.title}>
                Welcome back, {user?.fullName || "User"}! 👋
              </Text>
              <Text style={styles.subtitle}>
                Ready to book your next delivery? Let&apos;s get started!
              </Text>
            </View>
            <TouchableOpacity style={styles.startButton} onPress={onStartBooking}>
              <Truck size={20} color="#fff" />
              <Text style={styles.startButtonText}>Start Booking</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Error */}
        {error && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {/* Stats */}
        <View style={styles.statsGrid}>
          {stats.map((stat, i) => (
            <View key={i} style={styles.statCard}>
              <View style={styles.rowBetween}>
                <View>
                  <Text style={styles.statLabel}>{stat.label}</Text>
                  <Text style={styles.statValue}>{stat.value}</Text>
                </View>
                {stat.icon}
              </View>
            </View>
          ))}
        </View>

        {/* Recent + Quick Actions */}
        <View style={styles.rowWrap}>
          {/* Recent */}
          <View style={[styles.card, { flex: 2 }]}>
            <View style={styles.rowBetween}>
              <Text style={styles.sectionTitle}>Recent Bookings</Text>
              <TouchableOpacity onPress={onViewAllBookings}>
                <Text style={styles.linkText}>View All</Text>
              </TouchableOpacity>
            </View>

            {recentBookings.map((booking) => {
              const colors = getStatusColor(booking.status);
              return (
                <View key={booking.id} style={styles.bookingCard}>
                  <View style={styles.rowBetween}>
                    <View style={styles.row}>
                      <MapPin size={18} color="#ef4444" />
                      <View style={{ marginLeft: 8 }}>
                        <Text style={styles.bookingFromTo}>
                          {booking.from} → {booking.to}
                        </Text>
                        <Text style={styles.bookingDate}>{booking.date}</Text>
                      </View>
                    </View>
                    <Text
                      style={[
                        styles.statusBadge,
                        {
                          color: colors.color,
                          backgroundColor: colors.backgroundColor,
                        },
                      ]}
                    >
                      {booking.status}
                    </Text>
                  </View>
                </View>
              );
            })}

            {recentBookings.length === 0 && (
              <Text style={styles.emptyText}>No recent bookings found.</Text>
            )}
          </View>

          {/* Quick Actions */}
          <View style={[styles.card, { flex: 1 }]}>
            <Text style={styles.sectionTitle}>Quick Actions</Text>
            <TouchableOpacity style={styles.quickButtonGray} onPress={onTrackPackage}>
              <Package size={20} color="#374151" />
              <Text style={styles.quickButtonTextGray}>Track Package</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickButtonRed} onPress={onStartBooking}>
              <Truck size={20} color="#fff" />
              <Text style={styles.quickButtonTextRed}>New Booking</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: "#4b5563",
    fontWeight: "500",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: "#fecaca",
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  title: { fontSize: 22, fontWeight: "bold", color: "#111827" },
  subtitle: { fontSize: 16, color: "#4b5563", marginTop: 4 },
  startButton: {
    flexDirection: "row",
    backgroundColor: "#ef4444",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 30,
    alignItems: "center",
  },
  startButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 8,
  },
  errorBox: {
    backgroundColor: "#fef2f2",
    borderWidth: 1,
    borderColor: "#fecaca",
    padding: 12,
    borderRadius: 12,
    marginBottom: 20,
  },
  errorText: { color: "#dc2626", textAlign: "center" },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    minWidth: "30%",
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#fecaca",
    margin: 4,
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  statLabel: { fontSize: 14, color: "#4b5563" },
  statValue: { fontSize: 20, fontWeight: "bold", color: "#111827" },
  rowWrap: {
    flexDirection: "row",
    gap: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 12,
  },
  linkText: { color: "#ef4444", fontWeight: "600" },
  bookingCard: {
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  bookingFromTo: { fontWeight: "600", color: "#111827" },
  bookingDate: { fontSize: 12, color: "#4b5563" },
  statusBadge: {
    fontSize: 12,
    fontWeight: "600",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    overflow: "hidden",
  },
  emptyText: { color: "#4b5563", fontSize: 14 },
  quickButtonGray: {
    flexDirection: "row",
    backgroundColor: "#f3f4f6",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 12,
  },
  quickButtonRed: {
    flexDirection: "row",
    backgroundColor: "#ef4444",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  quickButtonTextGray: { color: "#374151", fontWeight: "600", marginLeft: 8 },
  quickButtonTextRed: { color: "#fff", fontWeight: "600", marginLeft: 8 },
});

export default UserDashboard;
