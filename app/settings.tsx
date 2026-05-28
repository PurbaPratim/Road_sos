import {
  View,
  Text,
  Switch,
  TouchableOpacity,
  ScrollView,
  useColorScheme,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSettingsStore } from '@/stores/settingsStore';
import { useLocationStore } from '@/stores/locationStore';

export default function SettingsScreen() {
  const { settings, update } = useSettingsStore();
  const { countryCode } = useLocationStore();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const bg = isDark ? 'bg-gray-900' : 'bg-gray-50';
  const cardBg = isDark ? 'bg-gray-800' : 'bg-white';
  const textPrimary = isDark ? 'text-white' : 'text-gray-900';
  const textSecondary = isDark ? 'text-gray-400' : 'text-gray-500';

  const sections = [
    {
      title: 'Appearance',
      items: [
        {
          label: 'High Contrast',
          description: 'Better visibility in bright conditions',
          icon: 'contrast',
          value: settings.highContrast,
          onChange: (v: boolean) => update({ highContrast: v }),
        },
        {
          label: 'Large Text',
          description: 'Easier to read during emergencies',
          icon: 'text-fields',
          value: settings.largeFonts,
          onChange: (v: boolean) => update({ largeFonts: v }),
        },
      ],
    },
    {
      title: 'Emergency',
      items: [
        {
          label: 'Voice SOS',
          description: 'Activate SOS via voice commands',
          icon: 'mic',
          value: settings.voiceSOS,
          onChange: (v: boolean) => update({ voiceSOS: v }),
        },
        {
          label: 'Auto-Share Location',
          description: 'Auto-share during SOS activation',
          icon: 'share-location',
          value: settings.autoShareLocation,
          onChange: (v: boolean) => update({ autoShareLocation: v }),
        },
        {
          label: 'Haptic Feedback',
          description: 'Vibration during SOS countdown',
          icon: 'vibration',
          value: settings.hapticFeedback,
          onChange: (v: boolean) => update({ hapticFeedback: v }),
        },
      ],
    },
  ];

  return (
    <View className={`flex-1 ${bg}`}>
      <View className="bg-red-600 px-6 pt-14 pb-6 flex-row items-center">
        <TouchableOpacity onPress={() => router.back()} className="mr-4">
          <MaterialIcons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text className="text-white text-xl font-bold">Settings</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16 }}>
        {/* Location */}
        <View className={`${cardBg} rounded-xl p-4 mb-4 shadow-sm`} style={{ elevation: 1 }}>
          <View className="flex-row items-center mb-3">
            <MaterialIcons name="public" size={20} color="#DC2626" />
            <Text className={`font-bold ml-2 ${textPrimary}`}>Detected Country</Text>
          </View>
          <Text className={`text-sm ${textSecondary}`}>
            Country Code: <Text className={`font-bold ${textPrimary}`}>{countryCode}</Text>
          </Text>
          <Text className={`text-xs mt-1 ${textSecondary}`}>
            Emergency numbers auto-configured for your location
          </Text>
        </View>

        {/* Search Radius */}
        <View className={`${cardBg} rounded-xl p-4 mb-4 shadow-sm`} style={{ elevation: 1 }}>
          <Text className={`font-bold mb-2 ${textPrimary}`}>Search Radius: {settings.searchRadius} km</Text>
          <View className="flex-row gap-2">
            {[5, 10, 20, 50].map((km) => (
              <TouchableOpacity
                key={km}
                className={`flex-1 py-2 rounded-xl items-center ${settings.searchRadius === km ? 'bg-red-600' : isDark ? 'bg-gray-700' : 'bg-gray-100'}`}
                onPress={() => update({ searchRadius: km })}
              >
                <Text className={`font-bold text-sm ${settings.searchRadius === km ? 'text-white' : textPrimary}`}>
                  {km}km
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {sections.map((section) => (
          <View key={section.title} className="mb-4">
            <Text className={`text-xs font-bold mb-2 px-1 ${textSecondary}`}>{section.title.toUpperCase()}</Text>
            <View className={`${cardBg} rounded-xl shadow-sm overflow-hidden`} style={{ elevation: 1 }}>
              {section.items.map((item, idx) => (
                <View
                  key={item.label}
                  className={`flex-row items-center px-4 py-4 ${idx < section.items.length - 1 ? `border-b ${isDark ? 'border-gray-700' : 'border-gray-100'}` : ''}`}
                >
                  <View className="bg-red-50 rounded-full p-2 mr-3">
                    <MaterialIcons name={item.icon as 'mic'} size={20} color="#DC2626" />
                  </View>
                  <View className="flex-1">
                    <Text className={`font-semibold ${textPrimary}`}>{item.label}</Text>
                    <Text className={`text-xs mt-0.5 ${textSecondary}`}>{item.description}</Text>
                  </View>
                  <Switch
                    value={item.value}
                    onValueChange={item.onChange}
                    trackColor={{ false: '#E5E7EB', true: '#FCA5A5' }}
                    thumbColor={item.value ? '#DC2626' : '#9CA3AF'}
                  />
                </View>
              ))}
            </View>
          </View>
        ))}

        {/* About */}
        <View className={`${cardBg} rounded-xl p-4 shadow-sm`} style={{ elevation: 1 }}>
          <Text className={`font-bold text-base mb-3 ${textPrimary}`}>About RoadSoS</Text>
          <Text className={`text-sm ${textSecondary}`}>
            Built for Road Safety Hackathon 2026{'\n'}
            Organized by CoERS, RBG Labs, IIT Madras{'\n'}
            Theme: AI in Road Safety
          </Text>
          <Text className={`text-xs mt-2 ${textSecondary}`}>Version 1.0.0</Text>
        </View>

        <View className="h-8" />
      </ScrollView>
    </View>
  );
}
