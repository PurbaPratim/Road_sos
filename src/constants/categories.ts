import { ServiceCategory } from '../types';

export interface CategoryConfig {
  label: string;
  icon: string;
  color: string;
  bgColor: string;
  priority: number;
}

export const CATEGORY_CONFIG: Record<ServiceCategory, CategoryConfig> = {
  hospital: {
    label: 'Hospital',
    icon: 'local-hospital',
    color: '#DC2626',
    bgColor: '#FEE2E2',
    priority: 1,
  },
  trauma_centre: {
    label: 'Trauma Centre',
    icon: 'emergency',
    color: '#9B2335',
    bgColor: '#FCE4EC',
    priority: 2,
  },
  ambulance: {
    label: 'Ambulance',
    icon: 'airport-shuttle',
    color: '#B91C1C',
    bgColor: '#FEF2F2',
    priority: 3,
  },
  police: {
    label: 'Police',
    icon: 'local-police',
    color: '#1D4ED8',
    bgColor: '#DBEAFE',
    priority: 4,
  },
  fire_station: {
    label: 'Fire Station',
    icon: 'local-fire-department',
    color: '#D97706',
    bgColor: '#FEF3C7',
    priority: 5,
  },
  vehicle_rescue: {
    label: 'Vehicle Rescue',
    icon: 'car-repair',
    color: '#7C3AED',
    bgColor: '#EDE9FE',
    priority: 6,
  },
  puncture_shop: {
    label: 'Puncture Shop',
    icon: 'tire-repair',
    color: '#059669',
    bgColor: '#D1FAE5',
    priority: 7,
  },
  tow_service: {
    label: 'Tow Service',
    icon: 'local-shipping',
    color: '#0369A1',
    bgColor: '#E0F2FE',
    priority: 8,
  },
  pharmacy: {
    label: 'Pharmacy',
    icon: 'local-pharmacy',
    color: '#15803D',
    bgColor: '#DCFCE7',
    priority: 9,
  },
  blood_bank: {
    label: 'Blood Bank',
    icon: 'bloodtype',
    color: '#DC2626',
    bgColor: '#FFF1F2',
    priority: 10,
  },
};

export const EMERGENCY_CATEGORIES: ServiceCategory[] = [
  'hospital',
  'trauma_centre',
  'ambulance',
  'police',
  'fire_station',
];

export const ALL_CATEGORIES: ServiceCategory[] = [
  'hospital',
  'trauma_centre',
  'ambulance',
  'police',
  'fire_station',
  'vehicle_rescue',
  'puncture_shop',
  'tow_service',
  'pharmacy',
  'blood_bank',
];
