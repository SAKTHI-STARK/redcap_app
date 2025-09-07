// app/(tabs)/BookingScreen.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  StyleSheet,
  Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useAuth } from '../../contexts/AuthContext';

interface BookingData {
  pickupDoorNumber: string;
  pickupBuildingName?: string;
  pickupStreet: string;
  pickupCity: string;
  pickupState: string;
  pickupPincode: string;
  pickupDate: string;

  deliveryDoorNumber: string;
  deliveryBuildingName?: string;
  deliveryStreet: string;
  deliveryCity: string;
  deliveryState: string;
  deliveryPincode: string;

  packageType: string;
  description: string;

  vehicleType: string;

  senderName: string;
  senderPhone: string;
  receiverName: string;
  receiverPhone: string;
}

interface BookingScreenProps {
  onBack: () => void;
  onBookingComplete?: (bookingId: string, bookingData: BookingData) => void;
}

const vehicleTypes = [
  { id: 'bike', name: 'Two Wheeler', capacity: 'Up to 20kg', price: '₹50-150' },
  { id: 'auto', name: 'Auto Rickshaw', capacity: 'Up to 100kg', price: '₹100-300' },
  { id: 'mini-truck', name: 'Mini Truck', capacity: 'Up to 500kg', price: '₹500-1500' },
  { id: 'truck', name: 'Truck', capacity: 'Up to 2000kg', price: '₹1500-5000' },
];

const packageTypes = ['Documents', 'Electronics', 'Clothing', 'Food Items', 'Furniture', 'Fragile Items', 'Other'];

const BookingScreen: React.FC<BookingScreenProps> = ({ onBack, onBookingComplete }) => {
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [bookingData, setBookingData] = useState<BookingData>({
    pickupDoorNumber: '',
    pickupBuildingName: '',
    pickupStreet: '',
    pickupCity: '',
    pickupState: '',
    pickupPincode: '',
    pickupDate: '',

    deliveryDoorNumber: '',
    deliveryBuildingName: '',
    deliveryStreet: '',
    deliveryCity: '',
    deliveryState: '',
    deliveryPincode: '',

    packageType: '',
    description: '',

    vehicleType: '',

    senderName: user?.fullName || '',
    senderPhone: user?.phone || '',
    receiverName: '',
    receiverPhone: '',
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const handleChange = (name: keyof BookingData, value: string) => {
    setBookingData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validateStep = (step: number) => {
    const newErrors: { [key: string]: string } = {};
    if (step === 1) {
      if (!bookingData.pickupDoorNumber) newErrors.pickupDoorNumber = 'Required';
      if (!bookingData.pickupStreet) newErrors.pickupStreet = 'Required';
      if (!bookingData.pickupCity) newErrors.pickupCity = 'Required';
      if (!bookingData.pickupState) newErrors.pickupState = 'Required';
      if (!bookingData.pickupPincode || !/^\d{6}$/.test(bookingData.pickupPincode)) newErrors.pickupPincode = 'Invalid';
      if (!bookingData.pickupDate) newErrors.pickupDate = 'Required';
    } else if (step === 2) {
      if (!bookingData.deliveryDoorNumber) newErrors.deliveryDoorNumber = 'Required';
      if (!bookingData.deliveryStreet) newErrors.deliveryStreet = 'Required';
      if (!bookingData.deliveryCity) newErrors.deliveryCity = 'Required';
      if (!bookingData.deliveryState) newErrors.deliveryState = 'Required';
      if (!bookingData.deliveryPincode || !/^\d{6}$/.test(bookingData.deliveryPincode)) newErrors.deliveryPincode = 'Invalid';
    } else if (step === 3) {
      if (!bookingData.packageType) newErrors.packageType = 'Required';
      if (!bookingData.description) newErrors.description = 'Required';
    } else if (step === 4) {
      if (!bookingData.vehicleType) newErrors.vehicleType = 'Required';
    } else if (step === 5) {
      if (!bookingData.senderName) newErrors.senderName = 'Required';
      if (!bookingData.senderPhone || !/^[6-9]\d{9}$/.test(bookingData.senderPhone)) newErrors.senderPhone = 'Invalid';
      if (!bookingData.receiverName) newErrors.receiverName = 'Required';
      if (!bookingData.receiverPhone || !/^[6-9]\d{9}$/.test(bookingData.receiverPhone)) newErrors.receiverPhone = 'Invalid';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const nextStep = () => {
    if (validateStep(currentStep)) setCurrentStep(prev => prev + 1);
  };
  const prevStep = () => setCurrentStep(prev => prev - 1);

  const handleSubmit = async () => {
    if (!validateStep(5)) return;

    try {
      const token = await AsyncStorage.getItem('authToken');
      const payload = {
        ...bookingData,
        pickupDate: new Date(bookingData.pickupDate).toISOString().slice(0, 19).replace('T', ' '),
      };

      const response = await fetch(`${process.env.API_URL}/api/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'Booking failed');

      Alert.alert('Success', 'Booking created successfully');
      onBookingComplete?.(result.booking.id, result.booking);
    } catch (err: any) {
      console.error(err);
      Alert.alert('Error', err.message || 'Booking failed');
    }
  };

  const handleDateChange = (event: any, date?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (date) handleChange('pickupDate', date.toISOString().split('T')[0]);
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <View>
            <Text style={styles.label}>Pickup Door Number *</Text>
            <TextInput
              value={bookingData.pickupDoorNumber}
              onChangeText={text => handleChange('pickupDoorNumber', text)}
              style={[styles.input, errors.pickupDoorNumber && styles.errorInput]}
            />
            <Text style={styles.label}>Pickup Street *</Text>
            <TextInput
              value={bookingData.pickupStreet}
              onChangeText={text => handleChange('pickupStreet', text)}
              style={[styles.input, errors.pickupStreet && styles.errorInput]}
            />
            <Text style={styles.label}>Pickup City *</Text>
            <TextInput
              value={bookingData.pickupCity}
              onChangeText={text => handleChange('pickupCity', text)}
              style={[styles.input, errors.pickupCity && styles.errorInput]}
            />
            <Text style={styles.label}>Pickup State *</Text>
            <TextInput
              value={bookingData.pickupState}
              onChangeText={text => handleChange('pickupState', text)}
              style={[styles.input, errors.pickupState && styles.errorInput]}
            />
            <Text style={styles.label}>Pickup Pincode *</Text>
            <TextInput
              keyboardType="numeric"
              value={bookingData.pickupPincode}
              onChangeText={text => handleChange('pickupPincode', text)}
              style={[styles.input, errors.pickupPincode && styles.errorInput]}
            />
            <Text style={styles.label}>Pickup Date *</Text>
            <TouchableOpacity onPress={() => setShowDatePicker(true)} style={styles.input}>
              <Text>{bookingData.pickupDate || 'Select Date'}</Text>
            </TouchableOpacity>
            {showDatePicker && (
              <DateTimePicker
                value={bookingData.pickupDate ? new Date(bookingData.pickupDate) : new Date()}
                mode="date"
                display="default"
                onChange={handleDateChange}
                minimumDate={new Date()}
              />
            )}
          </View>
        );
      // Add similar cases for steps 2-5 (Delivery, Package, Vehicle, Contacts)
      case 6:
        return (
          <View>
            <Text style={styles.heading}>Booking Summary</Text>
            <Text>Pickup: {bookingData.pickupDoorNumber}, {bookingData.pickupStreet}, {bookingData.pickupCity}</Text>
            <Text>Delivery: {bookingData.deliveryDoorNumber}, {bookingData.deliveryStreet}, {bookingData.deliveryCity}</Text>
            <Text>Package: {bookingData.packageType} - {bookingData.description}</Text>
            <Text>Vehicle: {vehicleTypes.find(v => v.id === bookingData.vehicleType)?.name}</Text>
            <Text>Sender: {bookingData.senderName} ({bookingData.senderPhone})</Text>
            <Text>Receiver: {bookingData.receiverName} ({bookingData.receiverPhone})</Text>
          </View>
        );
      default:
        return null;
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      {renderStep()}
      <View style={styles.navButtons}>
        <TouchableOpacity onPress={prevStep} disabled={currentStep === 1} style={styles.prevBtn}>
          <Text>Previous</Text>
        </TouchableOpacity>
        {currentStep < 6 ? (
          <TouchableOpacity onPress={nextStep} style={styles.nextBtn}>
            <Text style={{ color: '#fff' }}>Next</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity onPress={handleSubmit} style={styles.nextBtn}>
            <Text style={{ color: '#fff' }}>Confirm</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, marginBottom: 12 },
  errorInput: { borderColor: 'red' },
  label: { fontWeight: 'bold', marginBottom: 4 },
  heading: { fontSize: 18, fontWeight: 'bold', marginBottom: 12 },
  navButtons: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 20 },
  prevBtn: { padding: 12, backgroundColor: '#eee', borderRadius: 8 },
  nextBtn: { padding: 12, backgroundColor: '#e53935', borderRadius: 8 },
});

export default BookingScreen;
