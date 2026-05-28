export interface Coordinates {
  latitude: number;
  longitude: number;
}

export type ServiceCategory =
  | 'hospital'
  | 'trauma_centre'
  | 'ambulance'
  | 'police'
  | 'fire_station'
  | 'vehicle_rescue'
  | 'puncture_shop'
  | 'tow_service'
  | 'pharmacy'
  | 'blood_bank';

export interface NearbyService {
  id: string;
  name: string;
  category: ServiceCategory;
  address: string;
  phone?: string;
  distance: number; // meters
  coordinates: Coordinates;
  isOpen?: boolean;
  rating?: number;
  source: 'osm' | 'overpass' | 'google' | 'cache';
  treatmentType?: 'first_aid' | 'advanced';
}

export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  relationship: string;
  isPrimary: boolean;
}

export interface UserProfile {
  uid: string;
  name: string;
  phone: string;
  email: string;
  bloodGroup?: string;
  allergies?: string;
  medicalConditions?: string;
  emergencyContacts: EmergencyContact[];
  country?: string;
  photoURL?: string;
}

export interface SOSEvent {
  id: string;
  timestamp: number;
  coordinates: Coordinates;
  address?: string;
  status: 'active' | 'cancelled' | 'resolved';
  contactsNotified: string[];
}

export interface ActivityRecord {
  id: string;
  type: 'sos' | 'call' | 'navigate' | 'search';
  timestamp: number;
  description: string;
  serviceId?: string;
  serviceName?: string;
}

export interface GlobalEmergencyNumbers {
  country: string;
  countryCode: string;
  police: string;
  ambulance: string;
  fire: string;
  generalEmergency?: string;
  trafficPolice?: string;
}

export interface OfflineAction {
  id: string;
  type: 'sos' | 'notify_contacts' | 'share_location';
  payload: Record<string, unknown>;
  timestamp: number;
  retryCount: number;
}

export interface FirstAidResponse {
  situation: string;
  immediateSteps: string[];
  doNotDo: string[];
  whenToCallAmbulance: string;
  additionalInfo?: string;
}
