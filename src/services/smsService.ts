import { Linking } from 'react-native';
import { Coordinates, EmergencyContact } from '../types';
import { reverseGeocode } from './locationService';

export async function sendSOSSms(
  contacts: EmergencyContact[],
  coords: Coordinates,
  senderName: string
): Promise<void> {
  const address = await reverseGeocode(coords);
  const mapsLink = `https://maps.google.com/?q=${coords.latitude},${coords.longitude}`;
  const message = `🚨 EMERGENCY ALERT from ${senderName}!\nI need immediate help!\nLocation: ${address}\nGoogle Maps: ${mapsLink}\nThis is an automated SOS from RoadSoS app.`;

  // Send to all contacts sequentially
  for (const contact of contacts) {
    const smsUrl = `sms:${contact.phone}?body=${encodeURIComponent(message)}`;
    const canOpen = await Linking.canOpenURL(smsUrl);
    if (canOpen) {
      await Linking.openURL(smsUrl);
      break; // Open SMS for first contact, user sends rest
    }
  }
}

export async function shareLocationWhatsApp(
  coords: Coordinates,
  senderName: string,
  phone?: string
): Promise<void> {
  const address = await reverseGeocode(coords);
  const mapsLink = `https://maps.google.com/?q=${coords.latitude},${coords.longitude}`;
  const message = `🚨 Emergency! ${senderName} needs help!\nLocation: ${address}\nMap: ${mapsLink}`;

  const baseUrl = phone
    ? `whatsapp://send?phone=${phone}&text=${encodeURIComponent(message)}`
    : `whatsapp://send?text=${encodeURIComponent(message)}`;

  const canOpen = await Linking.canOpenURL(baseUrl);
  if (canOpen) {
    await Linking.openURL(baseUrl);
  } else {
    // Fallback: web WhatsApp
    await Linking.openURL(`https://wa.me/?text=${encodeURIComponent(message)}`);
  }
}

export async function callNumber(phone: string): Promise<void> {
  const url = `tel:${phone}`;
  const canOpen = await Linking.canOpenURL(url);
  if (canOpen) {
    await Linking.openURL(url);
  }
}

export async function openGoogleMapsDirections(
  destination: Coordinates,
  origin?: Coordinates
): Promise<void> {
  let url: string;
  if (origin) {
    url = `https://maps.google.com/maps?saddr=${origin.latitude},${origin.longitude}&daddr=${destination.latitude},${destination.longitude}`;
  } else {
    url = `https://maps.google.com/maps?daddr=${destination.latitude},${destination.longitude}`;
  }

  const mapsApp = `comgooglemaps://?daddr=${destination.latitude},${destination.longitude}&directionsmode=driving`;
  const canOpenMaps = await Linking.canOpenURL(mapsApp);
  await Linking.openURL(canOpenMaps ? mapsApp : url);
}

export async function openAppleMapsDirections(destination: Coordinates): Promise<void> {
  const url = `maps://maps.apple.com/?daddr=${destination.latitude},${destination.longitude}&dirflg=d`;
  const canOpen = await Linking.canOpenURL(url);
  if (canOpen) {
    await Linking.openURL(url);
  } else {
    await openGoogleMapsDirections(destination);
  }
}
