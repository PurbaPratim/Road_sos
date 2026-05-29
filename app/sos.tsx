import { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  Vibration,
  useColorScheme,
  ScrollView,
  Alert,
  Linking,
} from 'react-native';
import { router } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useSOSStore } from '@/stores/sosStore';
import { useLocationStore } from '@/stores/locationStore';
import { useAuthStore } from '@/stores/authStore';
import { useNetworkStore } from '@/stores/networkStore';
import { shareLocationWhatsApp } from '@/services/smsService';
import { getEmergencyByCountry } from '@/constants/emergencyNumbers';
import { speakCountdown } from '@/services/voiceService';

export default function SOSScreen() {
  const { startCountdown, cancelCountdown, countdownActive, countdownSeconds, activeSOSEvent, resolveSOSEvent, isSending } = useSOSStore();
  const { coordinates, countryCode } = useLocationStore();
  const { profile } = useAuthStore();
  const { isOnline } = useNetworkStore();

  const pulseAnim = useRef(new Animated.Value(1)).current;
  const emergency = getEmergencyByCountry(countryCode);

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.12, duration: 600, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, []);

  useEffect(() => {
    if (countdownActive) {
      Vibration.vibrate(200);
      speakCountdown(countdownSeconds);
    }
  }, [countdownSeconds, countdownActive]);

  const handleSOSPress = () => {
    if (!coordinates) {
      Alert.alert('Location Required', 'Enable location services to send SOS.');
      return;
    }
    if (countdownActive) return;
    startCountdown(coordinates);
  };

  // ✅ FIXED: proper async call with canOpenURL check
  const handleCallEmergency = async (number: string) => {
    const url = `tel:${number}`;
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Cannot Call', 'Phone calls are not supported on this device.');
      }
    } catch {
      Alert.alert('Error', `Could not call ${number}. Please dial manually.`);
    }
  };

  return (
    <View className="flex-1 bg-red-600">
      <ScrollView bounces={false}>
        {/* Header */}
        <View className="flex-row items-center px-6 pt-14 pb-4">
          <TouchableOpacity
            onPress={() => {
              if (countdownActive) cancelCountdown();
              router.back();
            }}
            className="mr-4"
          >
            <MaterialIcons name="close" size={28} color="white" />
          </TouchableOpacity>
          <Text className="text-white text-xl font-bold flex-1">Emergency SOS</Text>
          {!isOnline && (
            <View className="bg-white/20 px-3 py-1 rounded-full flex-row items-center">
              <MaterialIcons name="wifi-off" size={12} color="white" />
              <Text className="text-white text-xs ml-1">Offline</Text>
            </View>
          )}
        </View>

        {/* Main SOS Button */}
        {!activeSOSEvent ? (
          <View className="items-center py-8">
            {countdownActive ? (
              <View className="items-center">
                <Text className="text-white text-xl mb-6">Sending SOS in...</Text>
                <Animated.View
                  style={{ width: 200, height: 200, borderRadius: 100, backgroundColor: 'white', alignItems: 'center', justifyContent: 'center', transform: [{ scale: pulseAnim }] }}
                >
                  <Text className="text-red-600 text-7xl font-black">{countdownSeconds}</Text>
                </Animated.View>
                <TouchableOpacity
                  className="mt-8 bg-white/20 border-2 border-white rounded-2xl px-10 py-4"
                  onPress={cancelCountdown}
                >
                  <Text className="text-white text-xl font-black">CANCEL SOS</Text>
                </TouchableOpacity>
                <Text className="text-red-100 text-sm mt-4 text-center px-8">
                  Hold to cancel. SOS will auto-send in {countdownSeconds} seconds
                </Text>
              </View>
            ) : (
              <View className="items-center">
                <TouchableOpacity onPress={handleSOSPress} activeOpacity={0.85}>
                  <Animated.View
                    style={[{
                      width: 200,
                      height: 200,
                      borderRadius: 100,
                      backgroundColor: 'white',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transform: [{ scale: pulseAnim }],
                      elevation: 12,
                      shadowColor: '#000',
                      shadowOffset: { width: 0, height: 6 },
                      shadowOpacity: 0.4,
                      shadowRadius: 8,
                    }]}
                  >
                    <MaterialIcons name="sos" size={80} color="#DC2626" />
                  </Animated.View>
                </TouchableOpacity>
                <Text className="text-white text-2xl font-black mt-6">TAP FOR SOS</Text>
                <Text className="text-red-100 mt-2 text-base">5-second countdown before sending</Text>
              </View>
            )}
          </View>
        ) : (
          <View className="items-center py-8 px-6">
            <View className="bg-white rounded-full p-6 mb-4">
              <MaterialIcons name="check-circle" size={64} color="#16A34A" />
            </View>
            <Text className="text-white text-2xl font-black">SOS SENT!</Text>
            <Text className="text-red-100 text-center mt-2">
              Emergency contacts notified. Help is on the way.
            </Text>
            {activeSOSEvent.address && (
              <View className="bg-white/20 rounded-xl p-3 mt-4 w-full">
                <Text className="text-white text-xs text-center">{activeSOSEvent.address}</Text>
              </View>
            )}
            <View className="flex-row gap-3 mt-6 w-full">
              <TouchableOpacity
                className="flex-1 bg-white rounded-xl py-4 items-center"
                onPress={() => {
                  if (coordinates) shareLocationWhatsApp(coordinates, profile?.name || 'User');
                }}
              >
                <MaterialIcons name="share" size={20} color="#DC2626" />
                <Text className="text-red-600 font-bold text-sm mt-1">Share Location</Text>
              </TouchableOpacity>
              <TouchableOpacity
                className="flex-1 bg-white/20 border border-white rounded-xl py-4 items-center"
                onPress={resolveSOSEvent}
              >
                <MaterialIcons name="check" size={20} color="white" />
                <Text className="text-white font-bold text-sm mt-1">I'm Safe</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {isSending && (
          <View className="items-center py-4">
            <Text className="text-white text-base">Sending alert...</Text>
          </View>
        )}

        {/* Emergency Numbers */}
        <View className="mx-6 mb-4">
          <Text className="text-white text-base font-bold mb-3">Emergency Numbers — {emergency.country}</Text>
          <View className="gap-2">
            {[
              { label: 'Ambulance', number: emergency.ambulance, icon: 'airport-shuttle', urgent: true },
              { label: 'Police', number: emergency.police, icon: 'local-police', urgent: false },
              { label: 'Fire Brigade', number: emergency.fire, icon: 'local-fire-department', urgent: false },
              ...(emergency.generalEmergency ? [{ label: 'General Emergency', number: emergency.generalEmergency, icon: 'emergency', urgent: true }] : []),
            ].map((item) => (
              <TouchableOpacity
                key={item.label}
                className="bg-white/20 rounded-xl p-4 flex-row items-center"
                onPress={() => handleCallEmergency(item.number)}
              >
                <MaterialIcons name={item.icon as 'emergency'} size={24} color="white" />
                <View className="ml-3 flex-1">
                  <Text className="text-white font-bold">{item.label}</Text>
                  <Text className="text-red-100 text-sm">{item.number}</Text>
                </View>
                <View className="bg-white rounded-full p-2">
                  <MaterialIcons name="phone" size={20} color="#DC2626" />
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Quick Actions */}
        <View className="mx-6 mb-6">
          <Text className="text-white text-base font-bold mb-3">Quick Actions</Text>
          <View className="flex-row gap-3">
            {[
              { label: 'First Aid', icon: 'healing', action: () => router.push('/first-aid') },
              { label: 'Hospitals', icon: 'local-hospital', action: () => { router.back(); router.push('/(tabs)/nearby'); } },
              {
                label: 'WhatsApp',
                icon: 'message',
                action: () => coordinates && shareLocationWhatsApp(coordinates, profile?.name || 'User'),
              },
            ].map((item) => (
              <TouchableOpacity
                key={item.label}
                className="flex-1 bg-white/15 rounded-xl p-3 items-center"
                onPress={item.action}
              >
                <MaterialIcons name={item.icon as 'healing'} size={22} color="white" />
                <Text className="text-white text-xs font-medium mt-1">{item.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}