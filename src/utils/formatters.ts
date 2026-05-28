import { formatDistanceToNow } from 'date-fns';

export function formatTimeAgo(timestamp: number): string {
  return formatDistanceToNow(new Date(timestamp), { addSuffix: true });
}

export function formatPhoneNumber(phone: string): string {
  return phone.replace(/\s+/g, '').replace(/[^0-9+]/g, '');
}

export function sanitizePhone(phone: string): string {
  return phone.replace(/[\s\-().]/g, '');
}

export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength - 3)}...`;
}
