// screens/UserProfile.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import { User, MapPin, Save, ArrowLeft } from 'lucide-react-native';

interface UserProfileProps {
  onBack: () => void;
}

const UserProfile: React.FC<UserProfileProps> = ({ onBack }) => {
  const { user, updateUserProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    doorNumber: user?.doorNumber || '',
    buildingName: user?.buildingName || '',
    street: user?.street || '',
    city: user?.city || '',
    state: user?.state || '',
    pincode: user?.pincode || '',
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (user) {
      setFormData({
        fullName: user.fullName || '',
        email: user.email || '',
        phone: user.phone || '',
        doorNumber: user.doorNumber || '',
        buildingName: user.buildingName || '',
        street: user.street || '',
        city: user.city || '',
        state: user.state || '',
        pincode: user.pincode || '',
      });
    }
  }, [user]);

  const handleChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.fullName.trim()) newErrors.fullName = 'Name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    if (!formData.phone.trim()) newErrors.phone = 'Phone is required';
    if (!formData.doorNumber.trim()) newErrors.doorNumber = 'Door number is required';
    if (!formData.street.trim()) newErrors.street = 'Street is required';
    if (!formData.city.trim()) newErrors.city = 'City is required';
    if (!formData.state.trim()) newErrors.state = 'State is required';
    if (!formData.pincode.trim()) newErrors.pincode = 'Pincode is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;
    setIsLoading(true);
    try {
      const updatedUser = await updateUserProfile(formData);
      setFormData({
        fullName: updatedUser.fullName || '',
        email: updatedUser.email || '',
        phone: updatedUser.phone || '',
        doorNumber: updatedUser.doorNumber || '',
        buildingName: updatedUser.buildingName || '',
        street: updatedUser.street || '',
        city: updatedUser.city || '',
        state: updatedUser.state || '',
        pincode: updatedUser.pincode || '',
      });
      setIsEditing(false);
      Alert.alert('Success', 'Profile updated successfully!');
    } catch (err) {
      Alert.alert('Error', 'Failed to update profile. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    if (user) {
      setFormData({
        fullName: user.fullName || '',
        email: user.email || '',
        phone: user.phone || '',
        doorNumber: user.doorNumber || '',
        buildingName: user.buildingName || '',
        street: user.street || '',
        city: user.city || '',
        state: user.state || '',
        pincode: user.pincode || '',
      });
    }
    setErrors({});
    setIsEditing(false);
  };

  return (
    <ScrollView style={styles.container}>
      {/* Back Button */}
      <TouchableOpacity style={styles.backButton} onPress={onBack}>
        <ArrowLeft width={20} height={20} color="#DC2626" />
        <Text style={styles.backText}>Back to Dashboard</Text>
      </TouchableOpacity>

      {/* Profile Card */}
      <View style={styles.card}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <View style={styles.avatar}>
              <User width={32} height={32} color="#DC2626" />
            </View>
            <View>
              <Text style={styles.userName}>{user?.fullName}</Text>
              <Text style={styles.userSince}>
                Member since {user?.createdAt ? new Date(user.createdAt).getFullYear() : '2025'}
              </Text>
            </View>
          </View>
          {!isEditing ? (
            <TouchableOpacity style={styles.editButton} onPress={() => setIsEditing(true)}>
              <Text style={styles.editButtonText}>Edit Profile</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.editActions}>
              <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveButton} onPress={handleSave} disabled={isLoading}>
                {isLoading ? (
                  <ActivityIndicator size="small" color="#DC2626" />
                ) : (
                  <Save width={16} height={16} color="#DC2626" />
                )}
                <Text style={styles.saveText}>Save</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Form */}
        <View style={styles.form}>
          {/* Personal Information */}
          <Text style={styles.sectionTitle}>Personal Information</Text>
          <TextInput
            style={[styles.input, errors.fullName && styles.inputError]}
            value={formData.fullName}
            editable={isEditing}
            placeholder="Full Name"
            onChangeText={text => handleChange('fullName', text)}
          />
          {errors.fullName && <Text style={styles.errorText}>{errors.fullName}</Text>}

          <TextInput
            style={[styles.input, errors.email && styles.inputError]}
            value={formData.email}
            editable={false}
            placeholder="Email"
          />
          {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}

          <TextInput
            style={[styles.input, errors.phone && styles.inputError]}
            value={formData.phone}
            editable={isEditing}
            placeholder="Phone"
            keyboardType="phone-pad"
            onChangeText={text => handleChange('phone', text)}
          />
          {errors.phone && <Text style={styles.errorText}>{errors.phone}</Text>}

          {/* Address Information */}
          <Text style={styles.sectionTitle}>Address Information</Text>
          <TextInput
            style={[styles.input, errors.doorNumber && styles.inputError]}
            value={formData.doorNumber}
            editable={isEditing}
            placeholder="Door Number"
            onChangeText={text => handleChange('doorNumber', text)}
          />
          {errors.doorNumber && <Text style={styles.errorText}>{errors.doorNumber}</Text>}

          <TextInput
            style={styles.input}
            value={formData.buildingName}
            editable={isEditing}
            placeholder="Building Name"
            onChangeText={text => handleChange('buildingName', text)}
          />

          <TextInput
            style={[styles.input, errors.street && styles.inputError]}
            value={formData.street}
            editable={isEditing}
            placeholder="Street"
            onChangeText={text => handleChange('street', text)}
          />
          {errors.street && <Text style={styles.errorText}>{errors.street}</Text>}

          <TextInput
            style={[styles.input, errors.city && styles.inputError]}
            value={formData.city}
            editable={isEditing}
            placeholder="City"
            onChangeText={text => handleChange('city', text)}
          />
          {errors.city && <Text style={styles.errorText}>{errors.city}</Text>}

          <TextInput
            style={[styles.input, errors.state && styles.inputError]}
            value={formData.state}
            editable={isEditing}
            placeholder="State"
            onChangeText={text => handleChange('state', text)}
          />
          {errors.state && <Text style={styles.errorText}>{errors.state}</Text>}

          <TextInput
            style={[styles.input, errors.pincode && styles.inputError]}
            value={formData.pincode}
            editable={isEditing}
            placeholder="Pincode"
            keyboardType="numeric"
            onChangeText={text => handleChange('pincode', text)}
          />
          {errors.pincode && <Text style={styles.errorText}>{errors.pincode}</Text>}
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FEF2F2', paddingTop: 20 },
  backButton: { flexDirection: 'row', alignItems: 'center', margin: 16 },
  backText: { color: '#DC2626', marginLeft: 6 },
  card: { margin: 16, backgroundColor: '#fff', borderRadius: 24, overflow: 'hidden' },
  header: { backgroundColor: '#DC2626', padding: 16 },
  headerContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  avatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  userName: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  userSince: { color: '#FEE2E2' },
  editButton: { backgroundColor: '#fff', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 24 },
  editButtonText: { color: '#DC2626', fontWeight: 'bold' },
  editActions: { flexDirection: 'row', gap: 8 },
  cancelButton: { backgroundColor: '#DC2626', padding: 8, borderRadius: 16 },
  cancelText: { color: '#fff', fontWeight: 'bold' },
  saveButton: { flexDirection: 'row', alignItems: 'center', padding: 8, backgroundColor: '#fff', borderRadius: 16, marginLeft: 8 },
  saveText: { color: '#DC2626', fontWeight: 'bold', marginLeft: 4 },
  form: { padding: 16 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#111827', marginVertical: 8 },
  input: { backgroundColor: '#F9FAFB', borderColor: '#D1D5DB', borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 8 },
  inputError: { borderColor: '#DC2626', backgroundColor: '#FEE2E2' },
  errorText: { color: '#DC2626', fontSize: 12, marginBottom: 4 },
});

export default UserProfile;
