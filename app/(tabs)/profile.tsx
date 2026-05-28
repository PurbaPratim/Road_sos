import { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
  useColorScheme,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useAuthStore } from '@/stores/authStore';
import { useSOSStore } from '@/stores/sosStore';

export default function ProfileScreen() {
  const { profile, logout, updateProfile, isGuest } = useAuthStore();
  const { activityHistory, clearActivity } = useSOSStore();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(profile?.name || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [bloodGroup, setBloodGroup] = useState(profile?.bloodGroup || '');
  const [allergies, setAllergies] = useState(profile?.allergies || '');

  const bg = isDark ? 'bg-gray-900' : 'bg-gray-50';
  const cardBg = isDark ? 'bg-gray-800' : 'bg-white';
  const textPrimary = isDark ? 'text-white' : 'text-gray-900';
  const textSecondary = isDark ? 'text-gray-400' : 'text-gray-500';

  const handleSave = async () => {
    await updateProfile({ name, phone, bloodGroup, allergies });
    setEditing(false);
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: async () => { await logout(); router.replace('/(auth)/login'); } },
    ]);
  };

  return (
    <View className={`flex-1 ${bg}`}>
      <ScrollView>
        {/* Header */}
        <View className="bg-red-600 px-6 pt-14 pb-8 items-center">
          <View className="bg-white rounded-full p-5 mb-3">
            <MaterialIcons name="person" size={44} color="#DC2626" />
          </View>
          <Text className="text-white text-xl font-bold">{profile?.name || 'User'}</Text>
          {isGuest && (
            <View className="mt-2 bg-white/20 px-3 py-1 rounded-full">
              <Text className="text-white text-xs">Guest Mode</Text>
            </View>
          )}
          <Text className="text-red-100 text-sm mt-1">{profile?.email}</Text>
        </View>

        {/* Profile Info */}
        <View className="px-6 mt-6">
          <View className={`${cardBg} rounded-xl p-4 shadow-sm`} style={{ elevation: 2 }}>
            <View className="flex-row justify-between items-center mb-4">
              <Text className={`font-bold text-base ${textPrimary}`}>Medical Profile</Text>
              {!isGuest && (
                <TouchableOpacity onPress={() => editing ? handleSave() : setEditing(true)}>
                  <Text className="text-red-600 font-bold">{editing ? 'Save' : 'Edit'}</Text>
                </TouchableOpacity>
              )}
            </View>

            {[
              { label: 'Full Name', value: name, setter: setName, key: 'name' },
              { label: 'Phone', value: phone, setter: setPhone, key: 'phone' },
              { label: 'Blood Group', value: bloodGroup, setter: setBloodGroup, key: 'bloodGroup' },
              { label: 'Allergies', value: allergies, setter: setAllergies, key: 'allergies' },
            ].map((field) => (
              <View key={field.key} className="mb-3">
                <Text className={`text-xs font-medium ${textSecondary} mb-1`}>{field.label}</Text>
                {editing ? (
                  <TextInput
                    className={`border border-gray-300 rounded-lg px-3 py-2 ${textPrimary}`}
                    value={field.value}
                    onChangeText={field.setter}
                    placeholder={`Enter ${field.label.toLowerCase()}`}
                  />
                ) : (
                  <Text className={`text-sm ${textPrimary}`}>{field.value || 'Not set'}</Text>
                )}
              </View>
            ))}
          </View>
        </View>

        {/* Stats */}
        <View className="px-6 mt-4">
          <View className={`${cardBg} rounded-xl p-4 shadow-sm`} style={{ elevation: 2 }}>
            <Text className={`font-bold text-base mb-3 ${textPrimary}`}>Activity Summary</Text>
            <View className="flex-row">
              {[
                { label: 'SOS Sent', count: activityHistory.filter(a => a.type === 'sos').length, color: '#DC2626' },
                { label: 'Calls Made', count: activityHistory.filter(a => a.type === 'call').length, color: '#1D4ED8' },
                { label: 'Navigated', count: activityHistory.filter(a => a.type === 'navigate').length, color: '#16A34A' },
              ].map((stat) => (
                <View key={stat.label} className="flex-1 items-center">
                  <Text className="text-2xl font-bold" style={{ color: stat.color }}>{stat.count}</Text>
                  <Text className={`text-xs mt-1 ${textSecondary}`}>{stat.label}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Actions */}
        <View className="px-6 mt-4 mb-8">
          <TouchableOpacity
            className={`${cardBg} rounded-xl p-4 mb-3 flex-row items-center shadow-sm`}
            onPress={() => router.push('/settings')}
            style={{ elevation: 1 }}
          >
            <MaterialIcons name="settings" size={22} color="#6B7280" />
            <Text className={`ml-3 font-medium ${textPrimary}`}>Settings</Text>
            <MaterialIcons name="chevron-right" size={20} color="#9CA3AF" style={{ marginLeft: 'auto' }} />
          </TouchableOpacity>

          {activityHistory.length > 0 && (
            <TouchableOpacity
              className={`${cardBg} rounded-xl p-4 mb-3 flex-row items-center shadow-sm`}
              onPress={() => Alert.alert('Clear History', 'Clear all activity history?', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Clear', style: 'destructive', onPress: clearActivity },
              ])}
              style={{ elevation: 1 }}
            >
              <MaterialIcons name="delete-outline" size={22} color="#6B7280" />
              <Text className={`ml-3 font-medium ${textPrimary}`}>Clear Activity History</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            className="bg-red-50 border border-red-200 rounded-xl p-4 flex-row items-center justify-center"
            onPress={handleLogout}
          >
            <MaterialIcons name="logout" size={22} color="#DC2626" />
            <Text className="ml-2 text-red-600 font-bold">Logout</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}
