import { useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  useColorScheme,
} from 'react-native';
import { router } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useAuthStore } from '@/stores/authStore';
import { useLocationStore } from '@/stores/locationStore';
import { useNetworkStore } from '@/stores/networkStore';
import { useSOSStore } from '@/stores/sosStore';
import { callNumber } from '@/services/smsService';
import { getEmergencyByCountry } from '@/constants/emergencyNumbers';

export default function HomeScreen() {
  const { profile } = useAuthStore();
  const { coordinates, countryCode, initialize, isLoading } = useLocationStore();
  const { isOnline } = useNetworkStore();
  const { activityHistory, loadActivity } = useSOSStore();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const emergency = getEmergencyByCountry(countryCode);

  useEffect(() => {
    initialize();
    loadActivity();
  }, []);

  const bg = isDark ? 'bg-gray-900' : 'bg-gray-50';
  const cardBg = isDark ? 'bg-gray-800' : 'bg-white';
  const textPrimary = isDark ? 'text-white' : 'text-gray-900';
  const textSecondary = isDark ? 'text-gray-400' : 'text-gray-500';

  return (
    <View className={`flex-1 ${bg}`}>
      {/* Offline Banner */}
      {!isOnline && (
        <View className="bg-amber-500 px-4 py-2 flex-row items-center">
          <MaterialIcons name="wifi-off" size={16} color="white" />
          <Text className="text-white ml-2 text-sm font-medium">Offline — Showing cached data</Text>
        </View>
      )}

      <ScrollView
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={initialize} />}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="bg-red-600 px-6 pt-14 pb-8">
          <View className="flex-row justify-between items-start">
            <View>
              <Text className="text-red-100 text-sm">Welcome back,</Text>
              <Text className="text-white text-xl font-bold">{profile?.name || 'User'}</Text>
              {coordinates && (
                <View className="flex-row items-center mt-1">
                  <MaterialIcons name="location-on" size={14} color="#FCA5A5" />
                  <Text className="text-red-100 text-xs ml-1">{emergency.country}</Text>
                </View>
              )}
            </View>
            <TouchableOpacity onPress={() => router.push('/(tabs)/profile')}>
              <View className="bg-white/20 rounded-full p-2">
                <MaterialIcons name="person" size={24} color="white" />
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* SOS Button */}
        <View className="px-6 -mt-6">
          <TouchableOpacity
            className="bg-red-600 rounded-2xl p-6 items-center shadow-lg"
            onPress={() => router.push('/sos')}
            style={{ elevation: 8 }}
          >
            <View className="bg-white/20 rounded-full p-4 mb-3">
              <MaterialIcons name="sos" size={48} color="white" />
            </View>
            <Text className="text-white text-2xl font-bold">EMERGENCY SOS</Text>
            <Text className="text-red-100 text-sm mt-1">Tap to send SOS alert</Text>
          </TouchableOpacity>
        </View>

        {/* Quick Emergency Numbers */}
        <View className="px-6 mt-6">
          <Text className={`text-base font-bold mb-3 ${textPrimary}`}>Quick Call</Text>
          <View className="flex-row gap-3">
            {[
              { label: 'Ambulance', number: emergency.ambulance, icon: 'airport-shuttle', color: '#DC2626' },
              { label: 'Police', number: emergency.police, icon: 'local-police', color: '#1D4ED8' },
              { label: 'Fire', number: emergency.fire, icon: 'local-fire-department', color: '#D97706' },
            ].map((item) => (
              <TouchableOpacity
                key={item.label}
                className={`flex-1 ${cardBg} rounded-xl p-3 items-center shadow-sm`}
                onPress={() => callNumber(item.number)}
                style={{ elevation: 2 }}
              >
                <View className="rounded-full p-2 mb-2" style={{ backgroundColor: `${item.color}20` }}>
                  <MaterialIcons name={item.icon as 'airport-shuttle'} size={24} color={item.color} />
                </View>
                <Text className={`text-xs font-medium ${textSecondary}`}>{item.label}</Text>
                <Text style={{ color: item.color }} className="text-base font-bold">{item.number}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Quick Actions */}
        <View className="px-6 mt-6">
          <Text className={`text-base font-bold mb-3 ${textPrimary}`}>Quick Access</Text>
          <View className="flex-row flex-wrap">
            {[
              { label: 'Nearby Services', icon: 'place', route: '/(tabs)/nearby', color: '#DC2626' },
              { label: 'First Aid AI', icon: 'healing', route: '/first-aid', color: '#16A34A' },
              { label: 'My Contacts', icon: 'contacts', route: '/(tabs)/contacts', color: '#7C3AED' },
              { label: 'Settings', icon: 'settings', route: '/settings', color: '#0369A1' },
            ].map((item) => (
              <TouchableOpacity
                key={item.label}
                className={`${cardBg} rounded-xl p-4 flex-row items-center shadow-sm mb-3`}
                style={{ elevation: 2, width: '50%', paddingHorizontal: 6 }}
                onPress={() => router.push(item.route as never)}
              >
                <View className="rounded-full p-2 mr-3" style={{ backgroundColor: `${item.color}20` }}>
                  <MaterialIcons name={item.icon as 'place'} size={22} color={item.color} />
                </View>
                <Text className={`font-semibold text-sm flex-1 ${textPrimary}`}>{item.label}</Text>
                <MaterialIcons name="chevron-right" size={18} color={isDark ? '#6B7280' : '#9CA3AF'} />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Recent Activity */}
        {activityHistory.length > 0 && (
          <View className="px-6 mt-4 mb-8">
            <Text className={`text-base font-bold mb-3 ${textPrimary}`}>Recent Activity</Text>
            {activityHistory.slice(0, 3).map((activity) => (
              <View key={activity.id} className={`${cardBg} rounded-xl p-4 mb-2 flex-row items-center shadow-sm`} style={{ elevation: 1 }}>
                <MaterialIcons
                  name={activity.type === 'sos' ? 'sos' : activity.type === 'call' ? 'phone' : 'place'}
                  size={20}
                  color="#DC2626"
                />
                <View className="ml-3 flex-1">
                  <Text className={`text-sm font-medium ${textPrimary}`}>{activity.description}</Text>
                  <Text className={`text-xs ${textSecondary}`}>
                    {new Date(activity.timestamp).toLocaleDateString()}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}

        <View className="h-4" />
      </ScrollView>
    </View>
  );
}
