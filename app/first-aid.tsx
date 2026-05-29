import { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  useColorScheme,
  Modal,
  Animated,
  Linking,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { getFirstAidGuidance, askFirstAidQuestion } from '@/services/aiService';
import { FirstAidResponse } from '@/types';
import { speak, stopSpeaking } from '@/services/voiceService';
import { useAuthStore } from '@/stores/authStore';
import { useLocationStore } from '@/stores/locationStore';
import { useNetworkStore } from '@/stores/networkStore';
import * as Haptics from 'expo-haptics';

const COMMON_SITUATIONS = [
  'Person unconscious, not breathing',
  'Severe bleeding from wound',
  'Suspected spine/neck injury',
  'Burns from vehicle fire',
  'Bone fracture after crash',
  'Head injury, person confused',
  'Chest pain after accident',
  'Choking person',
];

const VOICE_PRESETS = [
  'Severe bleeding from vehicle accident',
  'Driver is unconscious and not breathing',
  'Passerby has a suspected spinal neck fracture',
  'Passenger has burns from engine fire',
  'Victim is choking and airway is blocked',
];

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

export default function FirstAidScreen() {
  const [situation, setSituation] = useState('');
  const [response, setResponse] = useState<FirstAidResponse | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [mode, setMode] = useState<'guide' | 'chat'>('guide');
  
  // Voice Overlay states
  const [isVoiceOverlayVisible, setIsVoiceOverlayVisible] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState('Listening for emergency...');
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const scrollRef = useRef<ScrollView>(null);

  // Store Connections
  const profile = useAuthStore((state) => state.profile);
  const coordinates = useLocationStore((state) => state.coordinates);
  const address = useLocationStore((state) => state.address);
  const isOnline = useNetworkStore((state) => state.isOnline);

  // Animated values for voice sound waves
  const bar1 = useRef(new Animated.Value(1)).current;
  const bar2 = useRef(new Animated.Value(1)).current;
  const bar3 = useRef(new Animated.Value(1)).current;
  const bar4 = useRef(new Animated.Value(1)).current;
  const bar5 = useRef(new Animated.Value(1)).current;

  // Soundwave animation loop
  useEffect(() => {
    let animationLoop: ReturnType<typeof setInterval>;
    if (isVoiceOverlayVisible) {
      const animateBar = (val: Animated.Value, toVal: number, dur: number) => {
        Animated.sequence([
          Animated.timing(val, {
            toValue: toVal,
            duration: dur,
            useNativeDriver: false,
          }),
          Animated.timing(val, {
            toValue: 1,
            duration: dur,
            useNativeDriver: false,
          })
        ]).start();
      };

      animationLoop = setInterval(() => {
        animateBar(bar1, Math.random() * 3 + 1, 200);
        animateBar(bar2, Math.random() * 4 + 1, 250);
        animateBar(bar3, Math.random() * 5 + 1, 180);
        animateBar(bar4, Math.random() * 4 + 1, 220);
        animateBar(bar5, Math.random() * 3 + 1, 240);
      }, 300);
    } else {
      bar1.setValue(1);
      bar2.setValue(1);
      bar3.setValue(1);
      bar4.setValue(1);
      bar5.setValue(1);
    }
    return () => clearInterval(animationLoop);
  }, [isVoiceOverlayVisible]);

  // Clean up speaking when leaving
  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  const bg = isDark ? 'bg-gray-900' : 'bg-gray-50';
  const cardBg = isDark ? 'bg-gray-800' : 'bg-white';
  const textPrimary = isDark ? 'text-white' : 'text-gray-900';
  const textSecondary = isDark ? 'text-gray-400' : 'text-gray-500';
  const borderCol = isDark ? 'border-gray-700' : 'border-gray-200';

  const getPatientContext = () => {
    return {
      name: profile?.name,
      bloodGroup: profile?.bloodGroup,
      allergies: profile?.allergies,
      medicalConditions: profile?.medicalConditions,
      location: address || (coordinates ? `${coordinates.latitude.toFixed(5)}, ${coordinates.longitude.toFixed(5)}` : undefined),
    };
  };

  const handleGetGuidance = async (text: string = situation) => {
    if (!text.trim()) return;
    setIsLoading(true);
    setResponse(null);
    try {
      const context = getPatientContext();
      const result = await getFirstAidGuidance(text, context);
      setResponse(result);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendChat = async (textToSend: string = chatInput) => {
    if (!textToSend.trim()) return;
    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: textToSend };
    setChatMessages((prev) => [...prev, userMsg]);
    setChatInput('');
    setIsLoading(true);
    try {
      const context = getPatientContext();
      const answer = await askFirstAidQuestion(textToSend, context);
      const botMsg: ChatMessage = { id: `${Date.now()}_bot`, role: 'assistant', text: answer };
      setChatMessages((prev) => [...prev, botMsg]);
      
      // Auto read aloud the guidance
      setIsSpeaking(true);
      speak(answer);
      scrollRef.current?.scrollToEnd({ animated: true });
    } finally {
      setIsLoading(false);
    }
  };

  const toggleSpeak = (text: string) => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
    } else {
      setIsSpeaking(true);
      speak(text);
    }
  };

  const handleVoiceOverlayTrigger = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    setVoiceTranscript('Listening for emergency...');
    setIsVoiceOverlayVisible(true);
  };

  const handleSimulatedVoiceSelect = (phrase: string) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setVoiceTranscript(`Recognized: "${phrase}"`);
    
    setTimeout(() => {
      setIsVoiceOverlayVisible(false);
      if (mode === 'guide') {
        setSituation(phrase);
        handleGetGuidance(phrase);
      } else {
        handleSendChat(phrase);
      }
    }, 1500);
  };

  return (
    <View className={`flex-1 ${bg}`}>
      {/* Network Alert */}
      {!isOnline && (
        <View className="bg-amber-500/10 border-b border-amber-500/30 px-4 py-2 flex-row items-center justify-center">
          <MaterialIcons name="wifi-off" size={16} color="#F59E0B" />
          <Text className="text-amber-700 dark:text-amber-400 text-xs font-semibold ml-2">
            Offline Mode: Using Local Fallback First Aid Database
          </Text>
        </View>
      )}

      {/* Safeguard Profile Sync Banner */}
      {profile && (
        <View className="mx-4 mt-3 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/30 rounded-xl p-3 flex-row items-center">
          <MaterialIcons name="security" size={18} color="#10B981" />
          <Text className="text-xs text-emerald-800 dark:text-emerald-300 font-medium ml-2 flex-1">
            Personalized Safeguard Active: AI knows your allergies ({profile.allergies || 'None'}), medical conditions ({profile.medicalConditions || 'None'}), and coordinates.
          </Text>
          <View className="bg-emerald-500 rounded-full px-2 py-0.5 ml-2">
            <Text className="text-[10px] text-white font-bold">SYNCED</Text>
          </View>
        </View>
      )}

      {/* Mode Toggle */}
      <View className={`flex-row px-4 py-3 border-b ${borderCol}`}>
        {(['guide', 'chat'] as const).map((m) => (
          <TouchableOpacity
            key={m}
            className={`flex-1 py-2.5 rounded-xl mx-1 items-center flex-row justify-center ${mode === m ? 'bg-red-600' : isDark ? 'bg-gray-800' : 'bg-gray-100'}`}
            onPress={() => {
              stopSpeaking();
              setIsSpeaking(false);
              setMode(m);
            }}
          >
            <MaterialIcons
              name={m === 'guide' ? 'assignment' : 'chat'}
              size={16}
              color={mode === m ? 'white' : isDark ? '#9CA3AF' : '#6B7280'}
              style={{ marginRight: 6 }}
            />
            <Text className={`font-bold ${mode === m ? 'text-white' : textSecondary}`}>
              {m === 'guide' ? 'Situation Guide' : 'Ask AI'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {mode === 'guide' ? (
        <ScrollView className="flex-1" contentContainerStyle={{ padding: 16 }}>
          {/* Input Panel */}
          <View className={`${cardBg} rounded-xl p-4 mb-4 shadow-sm border ${borderCol}`}>
            <View className="flex-row items-center justify-between mb-2">
              <Text className={`font-bold text-base ${textPrimary}`}>Describe the Emergency</Text>
              <TouchableOpacity
                onPress={handleVoiceOverlayTrigger}
                className="bg-red-50 dark:bg-red-950/30 p-2 rounded-full border border-red-200 dark:border-red-800/40"
              >
                <MaterialIcons name="mic" size={20} color="#DC2626" />
              </TouchableOpacity>
            </View>
            <TextInput
              className={`border ${borderCol} rounded-xl px-4 py-3 ${textPrimary} text-base mb-3`}
              placeholder="e.g. Person has heavy bleeding on their knee and is conscious..."
              multiline
              numberOfLines={3}
              value={situation}
              onChangeText={setSituation}
              placeholderTextColor={isDark ? '#6B7280' : '#9CA3AF'}
            />
            <TouchableOpacity
              className="bg-red-600 rounded-xl py-3 items-center flex-row justify-center"
              onPress={() => handleGetGuidance()}
              disabled={isLoading || !situation.trim()}
            >
              {isLoading ? (
                <ActivityIndicator color="white" />
              ) : (
                <>
                  <MaterialIcons name="healing" size={18} color="white" style={{ marginRight: 6 }} />
                  <Text className="text-white font-bold text-base">Analyze & Get First Aid</Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          {/* Quick Situations */}
          <Text className={`font-bold text-sm mb-2 ${textSecondary}`}>COMMON EMERGENCY SCENARIOS</Text>
          <View className="flex-row flex-wrap gap-2 mb-4">
            {COMMON_SITUATIONS.map((s) => (
              <TouchableOpacity
                key={s}
                className="border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/20 rounded-full px-3 py-1.5"
                onPress={() => { setSituation(s); handleGetGuidance(s); }}
              >
                <Text className="text-red-700 dark:text-red-400 text-xs font-semibold">{s}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Response Display */}
          {response && (
            <View className={`${cardBg} rounded-xl p-4 shadow-sm border ${borderCol}`}>
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100 dark:border-gray-700">
                <View className="flex-row items-center flex-1">
                  <MaterialIcons name="emergency" size={24} color="#DC2626" />
                  <Text className={`font-bold text-lg ml-2 flex-1 ${textPrimary}`}>{response.situation}</Text>
                </View>
                {/* Audio playback controls */}
                <TouchableOpacity
                  className="bg-gray-100 dark:bg-gray-700 p-2 rounded-full"
                  onPress={() => toggleSpeak(response.immediateSteps.join('. ')) }
                >
                  <MaterialIcons
                    name={isSpeaking ? 'volume-off' : 'volume-up'}
                    size={20}
                    color={isSpeaking ? '#DC2626' : isDark ? '#E5E7EB' : '#4B5563'}
                  />
                </TouchableOpacity>
              </View>

              <Text className="text-red-600 font-bold text-sm mb-2 tracking-wider">IMMEDIATE CRITICAL STEPS</Text>
              {response.immediateSteps.map((step, i) => (
                <View key={i} className="flex-row items-start mb-3">
                  <View className="bg-red-600 rounded-full w-6 h-6 items-center justify-center mr-3 mt-0.5 shadow-sm">
                    <Text className="text-white text-xs font-bold">{i + 1}</Text>
                  </View>
                  <Text className={`flex-1 text-sm leading-5 ${textPrimary}`}>{step}</Text>
                </View>
              ))}

              {response.doNotDo.length > 0 && (
                <View className="mt-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/30 rounded-xl p-3">
                  <Text className="text-amber-800 dark:text-amber-400 font-bold text-sm mb-2">DO NOT DO</Text>
                  {response.doNotDo.map((item, i) => (
                    <View key={i} className="flex-row items-start mb-1.5">
                      <MaterialIcons name="block" size={14} color="#D97706" style={{ marginTop: 3 }} />
                      <Text className="text-amber-700 dark:text-amber-300 text-sm ml-2 flex-1">{item}</Text>
                    </View>
                  ))}
                </View>
              )}

              <View className="mt-3 bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-950/30 rounded-xl p-3">
                <View className="flex-row items-center mb-1">
                  <MaterialIcons name="notifications-active" size={16} color="#DC2626" />
                  <Text className="text-red-700 dark:text-red-400 font-bold text-xs ml-1.5">CRITICAL THRESHOLD</Text>
                </View>
                <Text className="text-red-700 dark:text-red-300 text-sm mt-1 leading-5">{response.whenToCallAmbulance}</Text>
              </View>

              {/* Call Ambulance Action */}
              <TouchableOpacity
                className="mt-4 bg-red-700 rounded-xl py-3 flex-row items-center justify-center shadow-md"
                onPress={() => Linking.openURL('tel:108')}
              >
                <MaterialIcons name="phone" size={18} color="white" style={{ marginRight: 8 }} />
                <Text className="text-white font-bold text-base">DIAL AMBULANCE (108)</Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      ) : (
        <View className="flex-1">
          <ScrollView
            ref={scrollRef}
            className="flex-1 px-4 py-3"
            onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
          >
            {chatMessages.length === 0 && (
              <View className="items-center py-12">
                <MaterialIcons name="psychology" size={64} color="#DC2626" />
                <Text className={`mt-4 text-xl font-bold ${textPrimary}`}>AI First Aid Assistant</Text>
                <Text className={`mt-2 text-center px-4 leading-5 ${textSecondary}`}>
                  Ask any question regarding triage, first aid instructions, and safety precautions. Powered by Google Gemini.
                </Text>
                
                {/* Micro instructions */}
                <View className="mt-8 w-full">
                  <Text className={`font-bold text-xs mb-3 text-center tracking-wider uppercase ${textSecondary}`}>SUGGESTED DISCUSSIONS</Text>
                  {VOICE_PRESETS.slice(0, 3).map((p) => (
                    <TouchableOpacity
                      key={p}
                      onPress={() => handleSendChat(p)}
                      className={`mb-2 p-3 rounded-xl border ${borderCol} ${cardBg} flex-row items-center`}
                    >
                      <MaterialIcons name="chat-bubble-outline" size={16} color="#DC2626" style={{ marginRight: 10 }} />
                      <Text className={`text-sm flex-1 ${textPrimary}`}>{p}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}
            {chatMessages.map((msg) => (
              <View
                key={msg.id}
                className={`mb-4 max-w-[85%] ${msg.role === 'user' ? 'self-end' : 'self-start'}`}
              >
                {msg.role === 'assistant' && (
                  <View className="flex-row items-center mb-1">
                    <MaterialIcons name="support-agent" size={14} color="#DC2626" />
                    <Text className={`text-[10px] font-bold ml-1 uppercase ${textSecondary}`}>Assistant</Text>
                  </View>
                )}
                <View
                  className={`rounded-2xl px-4 py-3 ${msg.role === 'user' ? 'bg-red-600' : isDark ? 'bg-gray-800' : 'bg-white'} border ${msg.role === 'user' ? 'border-red-700' : borderCol}`}
                  style={{ elevation: 1 }}
                >
                  <Text className={`text-sm leading-5 ${msg.role === 'user' ? 'text-white' : textPrimary}`}>
                    {msg.text}
                  </Text>
                </View>
                {msg.role === 'assistant' && (
                  <View className="flex-row justify-end mt-1 px-1">
                    <TouchableOpacity
                      className="p-1 rounded bg-gray-100 dark:bg-gray-800"
                      onPress={() => toggleSpeak(msg.text)}
                    >
                      <MaterialIcons
                        name={isSpeaking ? 'volume-off' : 'volume-up'}
                        size={14}
                        color={isSpeaking ? '#DC2626' : isDark ? '#9CA3AF' : '#4B5563'}
                      />
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            ))}
            {isLoading && (
              <View className="self-start mb-3">
                <View className={`${cardBg} border ${borderCol} rounded-2xl px-4 py-3`}>
                  <ActivityIndicator size="small" color="#DC2626" />
                </View>
              </View>
            )}
          </ScrollView>

          {/* Chat Input */}
          <View className={`px-4 py-3 border-t ${isDark ? 'border-gray-700 bg-gray-900' : 'border-gray-200 bg-white'}`}>
            <View className="flex-row items-end gap-2">
              <TouchableOpacity
                onPress={handleVoiceOverlayTrigger}
                className="bg-red-50 dark:bg-red-950/30 p-3 rounded-xl border border-red-200 dark:border-red-800/40 mb-0.5"
              >
                <MaterialIcons name="mic" size={22} color="#DC2626" />
              </TouchableOpacity>
              
              <TextInput
                className={`flex-1 border rounded-xl px-4 py-3 ${isDark ? 'border-gray-600 text-white bg-gray-800' : 'border-gray-300 text-gray-900 bg-gray-50'}`}
                placeholder="Ask a first aid question..."
                placeholderTextColor={isDark ? '#6B7280' : '#9CA3AF'}
                value={chatInput}
                onChangeText={setChatInput}
                multiline
                maxLength={500}
              />
              <TouchableOpacity
                className={`bg-red-600 rounded-xl p-3 mb-0.5 ${!chatInput.trim() || isLoading ? 'opacity-50' : ''}`}
                onPress={() => handleSendChat()}
                disabled={!chatInput.trim() || isLoading}
              >
                <MaterialIcons name="send" size={22} color="white" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {/* Voice Assistant Modal Overlay */}
      <Modal
        visible={isVoiceOverlayVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setIsVoiceOverlayVisible(false)}
      >
        <View className="flex-1 bg-black/85 justify-end">
          {/* Header area tap-to-close */}
          <TouchableOpacity
            style={{ flex: 1 }}
            onPress={() => setIsVoiceOverlayVisible(false)}
          />
          
          <View className={`bg-gray-950 border-t ${isDark ? 'border-gray-800' : 'border-gray-700'} rounded-t-[32px] p-6 items-center w-full`}>
            {/* Handle bar */}
            <View className="bg-gray-700 w-12 h-1.5 rounded-full mb-6" />
            
            <Text className="text-red-500 font-bold text-xs tracking-widest uppercase mb-2">VOICE SOS ACTIVE</Text>
            <Text className="text-white text-lg font-bold text-center mb-6">{voiceTranscript}</Text>

            {/* Glowing soundwave bars */}
            <View className="flex-row items-end justify-center h-20 gap-1.5 mb-8">
              <Animated.View style={{ height: 20, transform: [{ scaleY: bar1 }] }} className="w-2.5 bg-red-600 rounded-full" />
              <Animated.View style={{ height: 20, transform: [{ scaleY: bar2 }] }} className="w-2.5 bg-red-500 rounded-full" />
              <Animated.View style={{ height: 20, transform: [{ scaleY: bar3 }] }} className="w-2.5 bg-red-600 rounded-full" />
              <Animated.View style={{ height: 20, transform: [{ scaleY: bar4 }] }} className="w-2.5 bg-red-500 rounded-full" />
              <Animated.View style={{ height: 20, transform: [{ scaleY: bar5 }] }} className="w-2.5 bg-red-600 rounded-full" />
            </View>

            <Text className="text-gray-400 text-xs font-semibold mb-3 tracking-wider uppercase">Tap to Speak Simulation</Text>
            
            {/* Helper presets */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              className="w-full mb-8 flex-row"
              contentContainerStyle={{ gap: 8, paddingHorizontal: 4 }}
            >
              {VOICE_PRESETS.map((phrase) => (
                <TouchableOpacity
                  key={phrase}
                  onPress={() => handleSimulatedVoiceSelect(phrase)}
                  className="bg-gray-900 border border-gray-800 hover:border-red-500 rounded-2xl px-4 py-3 items-center justify-center"
                >
                  <Text className="text-red-500 text-xs font-bold mb-1">🗣️ Speak</Text>
                  <Text className="text-white text-xs font-medium text-center">{phrase}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Action buttons */}
            <TouchableOpacity
              onPress={() => setIsVoiceOverlayVisible(false)}
              className="bg-gray-800 border border-gray-700 px-8 py-3.5 rounded-2xl mb-4 w-full items-center"
            >
              <Text className="text-gray-300 font-bold text-sm">CANCEL</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

