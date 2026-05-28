import { useEffect, useRef } from 'react';
import { useSettingsStore } from '../stores/settingsStore';
import { startVoiceListening, stopVoiceListening } from '../services/voiceService';

export function useVoiceSOS(onSOSTriggered: () => void) {
  const { settings } = useSettingsStore();
  const isListening = useRef(false);

  useEffect(() => {
    if (settings.voiceSOS && !isListening.current) {
      isListening.current = true;
      startVoiceListening(onSOSTriggered);
    } else if (!settings.voiceSOS && isListening.current) {
      isListening.current = false;
      stopVoiceListening();
    }

    return () => {
      if (isListening.current) {
        stopVoiceListening();
        isListening.current = false;
      }
    };
  }, [settings.voiceSOS, onSOSTriggered]);
}
