import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_CONFIG, API_HEADERS } from "./config";

const getAuthHeaders = async () => {
  const token = await AsyncStorage.getItem("authToken");
  return {
    ...API_HEADERS,
    Authorization: token ? `Bearer ${token}` : "",
  };
};

const ApiService = {
  // 🔹 User Login
  login: async (email: string, password: string) => {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.AUTH.LOGIN}`, {
        method: "POST",
        headers: API_HEADERS,
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Invalid email or password");
      }

      // Save token and user
      await AsyncStorage.setItem("authToken", data.token);
      await AsyncStorage.setItem("userInfo", JSON.stringify(data.user));

      return {
        token: data.token,
        user: data.user,
      };
    } catch (err: any) {
      throw new Error(err.message || "Login failed");
    }
  },

  // 🔹 User Register
  register: async (userData: any) => {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.AUTH.REGISTER}`, {
        method: "POST",
        headers: API_HEADERS,
        body: JSON.stringify(userData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed");
      }

      await AsyncStorage.setItem("authToken", data.token);
      await AsyncStorage.setItem("userInfo", JSON.stringify(data.user));

      return {
        token: data.token,
        user: data.user,
      };
    } catch (err: any) {
      throw new Error(err.message || "Registration failed");
    }
  },

  // 🔹 Logout
  logout: async () => {
    try {
      await AsyncStorage.removeItem("authToken");
      await AsyncStorage.removeItem("userInfo");
      return true;
    } catch (err) {
      console.error("Logout failed:", err);
    }
  },

  // 🔹 Get Current User Profile
  getUserProfile: async () => {
    try {
      const headers = await getAuthHeaders();
      const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.USER.PROFILE}`, {
        method: "GET",
        headers,
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to fetch user profile");
      return data;
    } catch (err: any) {
      throw new Error(err.message || "Profile fetch failed");
    }
  },

  // 🔹 Bookings List
  getUserBookings: async () => {
    try {
      const headers = await getAuthHeaders();
      const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.BOOKINGS.LIST}`, {
        method: "GET",
        headers,
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to fetch bookings");
      return data;
    } catch (err: any) {
      throw new Error(err.message || "Bookings fetch failed");
    }
  },

  // 🔹 Create Booking
  createBooking: async (bookingData: any) => {
    try {
      const headers = await getAuthHeaders();
      const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.BOOKINGS.CREATE}`, {
        method: "POST",
        headers,
        body: JSON.stringify(bookingData),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Booking creation failed");
      return data;
    } catch (err: any) {
      throw new Error(err.message || "Booking creation failed");
    }
  },

  // 🔹 Update User Profile
  updateUserProfile: async (userData: any) => {
    try {
      const headers = await getAuthHeaders();
      const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.USER.UPDATE}`, {
        method: "PUT", // or PATCH depending on your backend
        headers,
        body: JSON.stringify(userData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update profile");
      }

      // Update stored user info
      await AsyncStorage.setItem("userInfo", JSON.stringify(data.user));

      return data.user;
    } catch (err: any) {
      throw new Error(err.message || "Profile update failed");
    }
  },
};

export default ApiService;
