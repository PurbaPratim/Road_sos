import { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  ScrollView,
  ActivityIndicator,
  useColorScheme,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { ServiceCategory, NearbyService } from '@/types';
import { fetchNearbyServices } from '@/services/overpassService';
import { useLocationStore } from '@/stores/locationStore';
import { callNumber, openGoogleMapsDirections } from '@/services/smsService';
import { formatDistance } from '@/services/locationService';
import { CATEGORY_CONFIG, ALL_CATEGORIES } from '@/constants/categories';
import { useSOSStore } from '@/stores/sosStore';

export default function NearbyScreen() {
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory>('hospital');
  const [searchText, setSearchText] = useState('');
  const { coordinates } = useLocationStore();
  const { addActivity } = useSOSStore();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const { data: services, isLoading, error, refetch } = useQuery({
    queryKey: ['nearby', selectedCategory, coordinates?.latitude, coordinates?.longitude],
    queryFn: () =>
      coordinates
        ? fetchNearbyServices(coordinates, selectedCategory)
        : Promise.resolve([]),
    enabled: !!coordinates,
    staleTime: 5 * 60 * 1000,
  });

  const filtered = (services || []).filter((s: NearbyService) =>
    s.name.toLowerCase().includes(searchText.toLowerCase()) ||
    s.address.toLowerCase().includes(searchText.toLowerCase())
  );

  // For hospital/trauma_centre, split by treatmentType
  let firstAid: NearbyService[] = [];
  let advanced: NearbyService[] = [];
  if (selectedCategory === 'hospital' || selectedCategory === 'trauma_centre') {
    firstAid = filtered.filter(s => s.treatmentType === 'first_aid');
    advanced = filtered.filter(s => s.treatmentType === 'advanced' || !s.treatmentType);
  }

  const bg = isDark ? 'bg-gray-900' : 'bg-gray-50';
  const cardBg = isDark ? 'bg-gray-800' : 'bg-white';
  const textPrimary = isDark ? 'text-white' : 'text-gray-900';
  const textSecondary = isDark ? 'text-gray-400' : 'text-gray-500';

  return (
    <View className={`flex-1 ${bg}`}>
      {/* Header */}
      <View className="bg-red-600 px-6 pt-14 pb-4">
        <Text className="text-white text-2xl font-bold mb-3">Nearby Services</Text>
        <View className="bg-white/20 rounded-xl px-4 py-2 flex-row items-center">
          <MaterialIcons name="search" size={20} color="white" />
          <TextInput
            className="flex-1 ml-2 text-white text-base"
            placeholder="Search services..."
            placeholderTextColor="rgba(255,255,255,0.6)"
            value={searchText}
            onChangeText={setSearchText}
          />
          {searchText.length > 0 && (
            <TouchableOpacity onPress={() => setSearchText('')}>
              <MaterialIcons name="close" size={18} color="white" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Category Filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="flex-none border-b border-gray-200"
        contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 12, gap: 8, flexDirection: 'row' }}
      >
        {ALL_CATEGORIES.map((cat) => {
          const config = CATEGORY_CONFIG[cat];
          const isSelected = selectedCategory === cat;
          return (
            <TouchableOpacity
              key={cat}
              onPress={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-full flex-row items-center ${isSelected ? '' : isDark ? 'bg-gray-800' : 'bg-white'}`}
              style={{
                backgroundColor: isSelected ? config.color : undefined,
                borderWidth: isSelected ? 0 : 1,
                borderColor: isDark ? '#374151' : '#E5E7EB',
              }}
            >
              <Text className={`text-sm font-semibold ${isSelected ? 'text-white' : textPrimary}`}>
                {config.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Results */}
      {!coordinates ? (
        <View className="flex-1 items-center justify-center">
          <MaterialIcons name="location-off" size={64} color="#DC2626" />
          <Text className={`mt-4 text-lg font-bold ${textPrimary}`}>Location Required</Text>
          <Text className={`mt-2 text-center px-8 ${textSecondary}`}>
            Enable location to find nearby emergency services
          </Text>
        </View>
      ) : isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#DC2626" />
          <Text className={`mt-3 ${textSecondary}`}>Searching nearby {CATEGORY_CONFIG[selectedCategory].label}...</Text>
        </View>
      ) : error ? (
        <View className="flex-1 items-center justify-center px-8">
          <MaterialIcons name="wifi-off" size={64} color="#D97706" />
          <Text className={`mt-4 text-lg font-bold ${textPrimary}`}>Could not fetch data</Text>
          <TouchableOpacity onPress={() => refetch()} className="mt-4 bg-red-600 px-6 py-3 rounded-xl">
            <Text className="text-white font-bold">Retry</Text>
          </TouchableOpacity>
        </View>
      ) : filtered.length === 0 ? (
        <View className="flex-1 items-center justify-center">
          <MaterialIcons name="search-off" size={64} color="#9CA3AF" />
          <Text className={`mt-4 text-lg font-bold ${textPrimary}`}>None found nearby</Text>
          <Text className={`mt-2 ${textSecondary}`}>Try expanding search area</Text>
        </View>
      ) : (
        (selectedCategory === 'hospital' || selectedCategory === 'trauma_centre') ? (
          <ScrollView contentContainerStyle={{ padding: 16, gap: 20 }}>
            {firstAid.length > 0 && (
              <View>
                <Text className={`text-base font-bold mb-2 ${textPrimary}`}>🚑 Immediate First Aid Nearby</Text>
                {firstAid.map(item => (
                  <ServiceCard
                    key={item.id}
                    service={item}
                    userCoords={coordinates}
                    cardBg={cardBg}
                    textPrimary={textPrimary}
                    textSecondary={textSecondary}
                    onCall={() => {
                      if (item.phone) {
                        callNumber(item.phone);
                        addActivity({ type: 'call', description: `Called ${item.name}`, serviceId: item.id, serviceName: item.name });
                      }
                    }}
                    onNavigate={() => {
                      openGoogleMapsDirections(item.coordinates, coordinates);
                      addActivity({ type: 'navigate', description: `Navigating to ${item.name}`, serviceId: item.id, serviceName: item.name });
                    }}
                  />
                ))}
              </View>
            )}
            {advanced.length > 0 && (
              <View className="mt-6">
                <Text className={`text-base font-bold mb-2 ${textPrimary}`}>🏥 Advanced Treatment Hospitals</Text>
                {advanced.map(item => (
                  <ServiceCard
                    key={item.id}
                    service={item}
                    userCoords={coordinates}
                    cardBg={cardBg}
                    textPrimary={textPrimary}
                    textSecondary={textSecondary}
                    onCall={() => {
                      if (item.phone) {
                        callNumber(item.phone);
                        addActivity({ type: 'call', description: `Called ${item.name}`, serviceId: item.id, serviceName: item.name });
                      }
                    }}
                    onNavigate={() => {
                      openGoogleMapsDirections(item.coordinates, coordinates);
                      addActivity({ type: 'navigate', description: `Navigating to ${item.name}`, serviceId: item.id, serviceName: item.name });
                    }}
                  />
                ))}
              </View>
            )}
          </ScrollView>
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ padding: 16, gap: 12 }}
            renderItem={({ item }) => (
              <ServiceCard
                service={item}
                userCoords={coordinates}
                cardBg={cardBg}
                textPrimary={textPrimary}
                textSecondary={textSecondary}
                onCall={() => {
                  if (item.phone) {
                    callNumber(item.phone);
                    addActivity({ type: 'call', description: `Called ${item.name}`, serviceId: item.id, serviceName: item.name });
                  }
                }}
                onNavigate={() => {
                  openGoogleMapsDirections(item.coordinates, coordinates);
                  addActivity({ type: 'navigate', description: `Navigating to ${item.name}`, serviceId: item.id, serviceName: item.name });
                }}
              />
            )}
            ListHeaderComponent={
              <Text className={`text-sm font-medium mb-2 ${textSecondary}`}>
                {filtered.length} {CATEGORY_CONFIG[selectedCategory].label} found
              </Text>
            }
          />
        )
      )}
    </View>
  );
}

interface CardProps {
  service: NearbyService;
  userCoords: { latitude: number; longitude: number };
  cardBg: string;
  textPrimary: string;
  textSecondary: string;
  onCall: () => void;
  onNavigate: () => void;
}

function ServiceCard({ service, cardBg, textPrimary, textSecondary, onCall, onNavigate }: CardProps) {
  const config = CATEGORY_CONFIG[service.category];

  return (
    <View className={`${cardBg} rounded-xl p-4 shadow-sm`} style={{ elevation: 2 }}>
      <View className="flex-row items-start">
        <View className="rounded-xl p-2 mr-3" style={{ backgroundColor: `${config.color}15` }}>
          <MaterialIcons name={config.icon as 'place'} size={24} color={config.color} />
        </View>
        <View className="flex-1">
          <Text className={`font-bold text-base ${textPrimary}`} numberOfLines={1}>
            {service.name}
          </Text>
          <Text className={`text-xs mt-0.5 ${textSecondary}`} numberOfLines={2}>
            {service.address || 'Address not available'}
          </Text>
          <View className="flex-row items-center mt-1">
            <MaterialIcons name="near-me" size={12} color="#DC2626" />
            <Text className="text-red-600 text-xs font-medium ml-1">{formatDistance(service.distance)}</Text>
          </View>
        </View>
      </View>

      <View className="flex-row mt-3 gap-2">
        {service.phone && (
          <TouchableOpacity
            className="flex-1 bg-red-600 rounded-xl py-2.5 flex-row items-center justify-center"
            onPress={onCall}
          >
            <MaterialIcons name="phone" size={16} color="white" />
            <Text className="text-white font-bold text-sm ml-1">Call</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          className={`flex-1 border border-red-600 rounded-xl py-2.5 flex-row items-center justify-center`}
          onPress={onNavigate}
        >
          <MaterialIcons name="directions" size={16} color="#DC2626" />
          <Text className="text-red-600 font-bold text-sm ml-1">Navigate</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
