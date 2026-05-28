import { useQuery } from '@tanstack/react-query';
import { ServiceCategory } from '../types';
import { fetchNearbyServices } from '../services/overpassService';
import { useLocationStore } from '../stores/locationStore';
import { useSettingsStore } from '../stores/settingsStore';

export function useNearbyServices(category: ServiceCategory) {
  const { coordinates } = useLocationStore();
  const { settings } = useSettingsStore();
  const radiusMeters = settings.searchRadius * 1000;

  return useQuery({
    queryKey: ['nearby', category, coordinates?.latitude, coordinates?.longitude, radiusMeters],
    queryFn: () =>
      coordinates
        ? fetchNearbyServices(coordinates, category, radiusMeters)
        : Promise.resolve([]),
    enabled: !!coordinates,
    staleTime: 5 * 60 * 1000,
    retry: 2,
  });
}
