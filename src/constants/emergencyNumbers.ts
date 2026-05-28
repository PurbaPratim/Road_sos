import { GlobalEmergencyNumbers } from '../types';

export const EMERGENCY_NUMBERS: GlobalEmergencyNumbers[] = [
  { country: 'India', countryCode: 'IN', police: '100', ambulance: '108', fire: '101', generalEmergency: '112', trafficPolice: '103' },
  { country: 'United States', countryCode: 'US', police: '911', ambulance: '911', fire: '911', generalEmergency: '911' },
  { country: 'United Kingdom', countryCode: 'GB', police: '999', ambulance: '999', fire: '999', generalEmergency: '999' },
  { country: 'Australia', countryCode: 'AU', police: '000', ambulance: '000', fire: '000', generalEmergency: '000' },
  { country: 'Canada', countryCode: 'CA', police: '911', ambulance: '911', fire: '911', generalEmergency: '911' },
  { country: 'Germany', countryCode: 'DE', police: '110', ambulance: '112', fire: '112', generalEmergency: '112' },
  { country: 'France', countryCode: 'FR', police: '17', ambulance: '15', fire: '18', generalEmergency: '112' },
  { country: 'Japan', countryCode: 'JP', police: '110', ambulance: '119', fire: '119', generalEmergency: '119' },
  { country: 'China', countryCode: 'CN', police: '110', ambulance: '120', fire: '119', generalEmergency: '120' },
  { country: 'Brazil', countryCode: 'BR', police: '190', ambulance: '192', fire: '193', generalEmergency: '192' },
  { country: 'South Africa', countryCode: 'ZA', police: '10111', ambulance: '10177', fire: '10177', generalEmergency: '112' },
  { country: 'UAE', countryCode: 'AE', police: '999', ambulance: '998', fire: '997', generalEmergency: '999' },
  { country: 'Saudi Arabia', countryCode: 'SA', police: '911', ambulance: '911', fire: '911', generalEmergency: '911' },
  { country: 'Singapore', countryCode: 'SG', police: '999', ambulance: '995', fire: '995', generalEmergency: '999' },
  { country: 'Malaysia', countryCode: 'MY', police: '999', ambulance: '999', fire: '994', generalEmergency: '999' },
  { country: 'Pakistan', countryCode: 'PK', police: '15', ambulance: '1122', fire: '16', generalEmergency: '1122' },
  { country: 'Bangladesh', countryCode: 'BD', police: '999', ambulance: '199', fire: '199', generalEmergency: '999' },
  { country: 'Sri Lanka', countryCode: 'LK', police: '119', ambulance: '110', fire: '111', generalEmergency: '119' },
  { country: 'Nepal', countryCode: 'NP', police: '100', ambulance: '102', fire: '101', generalEmergency: '112' },
  { country: 'Italy', countryCode: 'IT', police: '113', ambulance: '118', fire: '115', generalEmergency: '112' },
  { country: 'Spain', countryCode: 'ES', police: '091', ambulance: '061', fire: '080', generalEmergency: '112' },
  { country: 'Russia', countryCode: 'RU', police: '102', ambulance: '103', fire: '101', generalEmergency: '112' },
  { country: 'Mexico', countryCode: 'MX', police: '911', ambulance: '911', fire: '911', generalEmergency: '911' },
  { country: 'South Korea', countryCode: 'KR', police: '112', ambulance: '119', fire: '119', generalEmergency: '119' },
  { country: 'Indonesia', countryCode: 'ID', police: '110', ambulance: '119', fire: '113', generalEmergency: '112' },
  { country: 'Thailand', countryCode: 'TH', police: '191', ambulance: '1669', fire: '199', generalEmergency: '191' },
  { country: 'Philippines', countryCode: 'PH', police: '911', ambulance: '911', fire: '911', generalEmergency: '911' },
  { country: 'Nigeria', countryCode: 'NG', police: '199', ambulance: '199', fire: '199', generalEmergency: '112' },
  { country: 'Kenya', countryCode: 'KE', police: '999', ambulance: '999', fire: '999', generalEmergency: '999' },
  { country: 'Egypt', countryCode: 'EG', police: '122', ambulance: '123', fire: '180', generalEmergency: '123' },
  { country: 'Turkey', countryCode: 'TR', police: '155', ambulance: '112', fire: '110', generalEmergency: '112' },
  { country: 'Argentina', countryCode: 'AR', police: '101', ambulance: '107', fire: '100', generalEmergency: '911' },
  { country: 'Colombia', countryCode: 'CO', police: '123', ambulance: '125', fire: '119', generalEmergency: '123' },
  { country: 'Iran', countryCode: 'IR', police: '110', ambulance: '115', fire: '125', generalEmergency: '115' },
  { country: 'Israel', countryCode: 'IL', police: '100', ambulance: '101', fire: '102', generalEmergency: '101' },
];

export const DEFAULT_EMERGENCY = EMERGENCY_NUMBERS[0];

export function getEmergencyByCountry(countryCode: string): GlobalEmergencyNumbers {
  return (
    EMERGENCY_NUMBERS.find((e) => e.countryCode === countryCode) ||
    { country: 'International', countryCode: 'INT', police: '112', ambulance: '112', fire: '112', generalEmergency: '112' }
  );
}
