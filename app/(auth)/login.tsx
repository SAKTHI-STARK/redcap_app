// components/Login.tsx
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  BackHandler,
} from "react-native";
import { useAuth } from "../../contexts/AuthContext"; // adjust path if needed
import { Mail, Lock, Eye, EyeOff, ArrowLeft } from "lucide-react-native";

interface LoginProps {
  onBack: () => void;
  onSwitchToRegister: () => void;
  onForgotPassword: () => void;
}

const Login: React.FC<LoginProps> = ({
  onBack,
  onSwitchToRegister,
  onForgotPassword,
}) => {
  const { login, isAuthenticated, loading, error, clearError } = useAuth();

  const [formData, setFormData] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  // 🔙 Handle back button (Android)
  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        onBack();
        return true; // prevent default exit
      }
    );
    return () => backHandler.remove();
  }, [onBack]);

  // ✅ Redirect if already logged in
  useEffect(() => {
    if (isAuthenticated) {
      onBack();
    }
  }, [isAuthenticated, onBack]);

  const handleChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
    if (error) clearError();
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};
    if (!formData.email) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Please enter a valid email";
    }
    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    try {
      await login(formData.email, formData.password);
    } catch (err: any) {
      console.error("Login failed:", err.message);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.inner}>
        {/* Back Button */}
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <ArrowLeft size={20} color="#DC2626" />
          <Text style={styles.backText}>Back to Home</Text>
        </TouchableOpacity>

        {/* Login Card */}
        <View style={styles.card}>
          <Text style={styles.title}>Welcome Back</Text>
          <Text style={styles.subtitle}>Sign in to your RedCap account</Text>

          {/* Email */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email Address</Text>
            <View style={styles.inputWrapper}>
              <Mail size={20} color="#9CA3AF" style={styles.icon} />
              <TextInput
                style={[
                  styles.input,
                  errors.email && styles.inputError,
                ]}
                placeholder="Enter your email"
                keyboardType="email-address"
                autoCapitalize="none"
                value={formData.email}
                onChangeText={(text) => handleChange("email", text)}
              />
            </View>
            {errors.email && <Text style={styles.error}>{errors.email}</Text>}
          </View>

          {/* Password */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Password</Text>
            <View style={styles.inputWrapper}>
              <Lock size={20} color="#9CA3AF" style={styles.icon} />
              <TextInput
                style={[
                  styles.input,
                  errors.password && styles.inputError,
                ]}
                placeholder="Enter your password"
                secureTextEntry={!showPassword}
                value={formData.password}
                onChangeText={(text) => handleChange("password", text)}
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={styles.eyeBtn}
              >
                {showPassword ? (
                  <EyeOff size={20} color="#6B7280" />
                ) : (
                  <Eye size={20} color="#6B7280" />
                )}
              </TouchableOpacity>
            </View>
            {errors.password && (
              <Text style={styles.error}>{errors.password}</Text>
            )}
          </View>

          {/* Forgot Password */}
          <TouchableOpacity
            onPress={onForgotPassword}
            style={styles.forgotBtn}
          >
            <Text style={styles.forgotText}>Forgot Password?</Text>
          </TouchableOpacity>

          {/* Server Error */}
          {error && (
            <View style={styles.errorBox}>
              <Text style={styles.error}>
                {error.includes("JSON")
                  ? "Unable to connect to server. Please try again later."
                  : error.includes("Invalid email or password")
                  ? "Invalid email or password. Please try again."
                  : error}
              </Text>
            </View>
          )}

          {/* Submit */}
          <TouchableOpacity
            onPress={handleSubmit}
            disabled={loading}
            style={[styles.submitBtn, loading && styles.disabledBtn]}
          >
            {loading ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.submitText}>Sign In</Text>
            )}
          </TouchableOpacity>

          {/* Switch to Register */}
          <View style={styles.switchBox}>
            <Text style={styles.switchText}>Don't have an account? </Text>
            <TouchableOpacity onPress={onSwitchToRegister}>
              <Text style={styles.switchLink}>Create one here</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

export default Login;

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#FEE2E2",
    justifyContent: "center",
    padding: 16,
  },
  inner: { flex: 1, alignItems: "center" },
  backBtn: { flexDirection: "row", alignItems: "center", marginBottom: 16 },
  backText: { marginLeft: 8, color: "#DC2626", fontWeight: "600" },
  card: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    padding: 24,
    width: "100%",
    maxWidth: 400,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
  },
  title: { fontSize: 24, fontWeight: "bold", textAlign: "center", marginBottom: 4 },
  subtitle: { textAlign: "center", color: "#6B7280", marginBottom: 24 },
  inputGroup: { marginBottom: 16 },
  label: { marginBottom: 6, color: "#374151", fontWeight: "500" },
  inputWrapper: { flexDirection: "row", alignItems: "center" },
  icon: { position: "absolute", left: 8, zIndex: 1 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 8,
    paddingLeft: 36,
    paddingRight: 36,
    height: 48,
    backgroundColor: "#FFF",
  },
  inputError: { borderColor: "#DC2626", backgroundColor: "#FEE2E2" },
  error: { color: "#DC2626", fontSize: 12, marginTop: 4 },
  eyeBtn: { position: "absolute", right: 8 },
  forgotBtn: { alignSelf: "flex-end", marginBottom: 12 },
  forgotText: { color: "#DC2626", fontSize: 14 },
  errorBox: {
    backgroundColor: "#FEE2E2",
    borderColor: "#FCA5A5",
    borderWidth: 1,
    borderRadius: 8,
    padding: 8,
    marginBottom: 12,
  },
  submitBtn: {
    backgroundColor: "#DC2626",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 16,
  },
  submitText: { color: "#FFF", fontWeight: "600", fontSize: 16 },
  disabledBtn: { opacity: 0.6 },
  switchBox: { flexDirection: "row", justifyContent: "center" },
  switchText: { color: "#6B7280" },
  switchLink: { color: "#DC2626", fontWeight: "600" },
});
