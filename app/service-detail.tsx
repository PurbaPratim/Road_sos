import { View, Text, ScrollView, TouchableOpacity, Linking, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function ServiceDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    name: string;
    phone: string;
    address: string;
    category: string;
    distance: string;
  }>();

  const handleCall = async () => {
  const number = params.phone;
  if (!number) {
    Alert.alert('Error', 'No phone number available');
    return;
  }
  const url = `tel:${number}`;
  try {
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
    } else {
      Alert.alert('Error', 'Calling is not supported on this device');
    }
  } catch (e) {
    Alert.alert('Error', 'Could not open phone dialer');
  }
};

  const handleNavigate = () => {
    // Use params if lat/lon passed, fallback to address search
    const query = encodeURIComponent(params.address || params.name || '');
    Linking.openURL(`https://maps.google.com/?q=${query}`).catch(() =>
      Alert.alert('Error', 'Could not open maps')
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#0f172a' }}>
      {/* Header */}
      <View style={{ backgroundColor: '#1e293b', paddingTop: 50, paddingBottom: 16, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center' }}>
        <TouchableOpacity onPress={() => router.back()} style={{ marginRight: 12 }}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={{ color: '#fff', fontSize: 20, fontWeight: '700', flex: 1 }} numberOfLines={1}>
          {params.name || 'Service Details'}
        </Text>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16 }}>
        {/* Category badge */}
        {params.category ? (
          <View style={{ backgroundColor: '#dc2626', alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, marginBottom: 16 }}>
            <Text style={{ color: '#fff', fontSize: 12, fontWeight: '600', textTransform: 'capitalize' }}>
              {params.category}
            </Text>
          </View>
        ) : null}

        {/* Info card */}
        <View style={{ backgroundColor: '#1e293b', borderRadius: 12, padding: 16, marginBottom: 16, gap: 12 }}>
          {params.address ? (
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
              <Ionicons name="location-outline" size={20} color="#94a3b8" style={{ marginTop: 2 }} />
              <Text style={{ color: '#e2e8f0', fontSize: 15, flex: 1 }}>{params.address}</Text>
            </View>
          ) : null}

          {params.phone ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Ionicons name="call-outline" size={20} color="#94a3b8" />
              <Text style={{ color: '#e2e8f0', fontSize: 15 }}>{params.phone}</Text>
            </View>
          ) : null}

          {params.distance ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Ionicons name="navigate-outline" size={20} color="#94a3b8" />
              <Text style={{ color: '#94a3b8', fontSize: 15 }}>{params.distance} away</Text>
            </View>
          ) : null}
        </View>

        {/* Action buttons */}
        <View style={{ gap: 12 }}>
          {params.phone ? (
            <TouchableOpacity
              onPress={handleCall}
              style={{ backgroundColor: '#16a34a', borderRadius: 12, padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}
            >
              <Ionicons name="call" size={22} color="#fff" />
              <Text style={{ color: '#fff', fontSize: 16, fontWeight: '700' }}>Call Now</Text>
            </TouchableOpacity>
          ) : null}

          <TouchableOpacity
            onPress={handleNavigate}
            style={{ backgroundColor: '#2563eb', borderRadius: 12, padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}
          >
            <Ionicons name="navigate" size={22} color="#fff" />
            <Text style={{ color: '#fff', fontSize: 16, fontWeight: '700' }}>Get Directions</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}
