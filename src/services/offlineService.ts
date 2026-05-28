import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { OfflineAction, Coordinates } from '../types';
import { warmNearbyCache } from './overpassService';
import { sendSOSSms } from './smsService';

const QUEUE_KEY = 'offline_action_queue';
const MAX_RETRY = 3;

let isOnline = true;
let queueProcessor: ReturnType<typeof setInterval> | null = null;

export function startNetworkMonitor(onStatusChange: (online: boolean) => void): () => void {
  const unsubscribe = NetInfo.addEventListener((state) => {
    const online = state.isConnected === true && state.isInternetReachable !== false;
    if (online !== isOnline) {
      isOnline = online;
      onStatusChange(online);
      if (online) {
        processQueue();
      }
    }
  });

  return unsubscribe;
}

export function getIsOnline(): boolean {
  return isOnline;
}

export async function queueAction(action: Omit<OfflineAction, 'id' | 'retryCount'>): Promise<void> {
  const queue = await getQueue();
  const newAction: OfflineAction = {
    ...action,
    id: `action_${Date.now()}_${Math.random().toString(36).slice(2)}`,
    retryCount: 0,
  };
  queue.push(newAction);
  await saveQueue(queue);
}

async function getQueue(): Promise<OfflineAction[]> {
  try {
    const raw = await AsyncStorage.getItem(QUEUE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

async function saveQueue(queue: OfflineAction[]): Promise<void> {
  await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
}

async function processQueue(): Promise<void> {
  const queue = await getQueue();
  const remaining: OfflineAction[] = [];

  for (const action of queue) {
    if (action.retryCount >= MAX_RETRY) continue;
    try {
      await executeAction(action);
    } catch {
      remaining.push({ ...action, retryCount: action.retryCount + 1 });
    }
  }

  await saveQueue(remaining);
}

async function executeAction(action: OfflineAction): Promise<void> {
  switch (action.type) {
    case 'notify_contacts': {
      const { contacts, coords, senderName } = action.payload as {
        contacts: import('../types').EmergencyContact[];
        coords: Coordinates;
        senderName: string;
      };
      await sendSOSSms(contacts, coords, senderName);
      break;
    }
    case 'sos':
    case 'share_location':
      // These are handled by the SOS store on reconnect
      break;
  }
}

export async function warmCache(coords: Coordinates): Promise<void> {
  try {
    await warmNearbyCache(coords);
  } catch {}
}

export function startQueueProcessor(): void {
  if (queueProcessor) return;
  queueProcessor = setInterval(async () => {
    if (isOnline) await processQueue();
  }, 30000); // retry every 30s when online
}

export function stopQueueProcessor(): void {
  if (queueProcessor) {
    clearInterval(queueProcessor);
    queueProcessor = null;
  }
}
