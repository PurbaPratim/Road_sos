import { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  useColorScheme,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { getFirstAidGuidance, askFirstAidQuestion } from '@/services/aiService';
import { FirstAidResponse } from '@/types';
import { speak } from '@/services/voiceService';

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
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const scrollRef = useRef<ScrollView>(null);

  const bg = isDark ? 'bg-gray-900' : 'bg-gray-50';
  const cardBg = isDark ? 'bg-gray-800' : 'bg-white';
  const textPrimary = isDark ? 'text-white' : 'text-gray-900';
  const textSecondary = isDark ? 'text-gray-400' : 'text-gray-500';

  const handleGetGuidance = async (text: string = situation) => {
    if (!text.trim()) return;
    setIsLoading(true);
    setResponse(null);
    try {
      const result = await getFirstAidGuidance(text);
      setResponse(result);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendChat = async () => {
    if (!chatInput.trim()) return;
    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: chatInput };
    setChatMessages((prev) => [...prev, userMsg]);
    setChatInput('');
    setIsLoading(true);
    try {
      const answer = await askFirstAidQuestion(chatInput);
      const botMsg: ChatMessage = { id: `${Date.now()}_bot`, role: 'assistant', text: answer };
      setChatMessages((prev) => [...prev, botMsg]);
      speak(answer);
      scrollRef.current?.scrollToEnd({ animated: true });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View className={`flex-1 ${bg}`}>
      {/* Mode Toggle */}
      <View className="flex-row px-4 py-3 border-b border-gray-200">
        {(['guide', 'chat'] as const).map((m) => (
          <TouchableOpacity
            key={m}
            className={`flex-1 py-2 rounded-xl mx-1 items-center ${mode === m ? 'bg-red-600' : isDark ? 'bg-gray-800' : 'bg-gray-100'}`}
            onPress={() => setMode(m)}
          >
            <Text className={`font-bold ${mode === m ? 'text-white' : textSecondary}`}>
              {m === 'guide' ? 'Situation Guide' : 'Ask AI'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {mode === 'guide' ? (
        <ScrollView className="flex-1" contentContainerStyle={{ padding: 16 }}>
          {/* Input */}
          <View className={`${cardBg} rounded-xl p-4 mb-4 shadow-sm`}>
            <Text className={`font-bold text-base mb-2 ${textPrimary}`}>Describe the Situation</Text>
            <TextInput
              className={`border border-gray-300 rounded-xl px-4 py-3 ${textPrimary} text-base mb-3`}
              placeholder="e.g. Person is unconscious and not breathing..."
              multiline
              numberOfLines={3}
              value={situation}
              onChangeText={setSituation}
              placeholderTextColor={isDark ? '#6B7280' : '#9CA3AF'}
            />
            <TouchableOpacity
              className="bg-red-600 rounded-xl py-3 items-center"
              onPress={() => handleGetGuidance()}
              disabled={isLoading || !situation.trim()}
            >
              {isLoading ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text className="text-white font-bold">Get First Aid Guide</Text>
              )}
            </TouchableOpacity>
          </View>

          {/* Quick Situations */}
          <Text className={`font-bold text-sm mb-2 ${textSecondary}`}>COMMON SITUATIONS</Text>
          <View className="flex-row flex-wrap gap-2 mb-4">
            {COMMON_SITUATIONS.map((s) => (
              <TouchableOpacity
                key={s}
                className="border border-red-200 bg-red-50 rounded-full px-3 py-1.5"
                onPress={() => { setSituation(s); handleGetGuidance(s); }}
              >
                <Text className="text-red-700 text-xs font-medium">{s}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Response */}
          {response && (
            <View className={`${cardBg} rounded-xl p-4 shadow-sm`}>
              <View className="flex-row items-center mb-3">
                <MaterialIcons name="healing" size={22} color="#DC2626" />
                <Text className={`font-bold text-base ml-2 ${textPrimary}`}>{response.situation}</Text>
              </View>

              <Text className="text-red-600 font-bold text-sm mb-2">IMMEDIATE STEPS</Text>
              {response.immediateSteps.map((step, i) => (
                <View key={i} className="flex-row items-start mb-2">
                  <View className="bg-red-600 rounded-full w-6 h-6 items-center justify-center mr-2 mt-0.5">
                    <Text className="text-white text-xs font-bold">{i + 1}</Text>
                  </View>
                  <Text className={`flex-1 text-sm ${textPrimary}`}>{step}</Text>
                </View>
              ))}

              {response.doNotDo.length > 0 && (
                <View className="mt-3 bg-amber-50 rounded-xl p-3">
                  <Text className="text-amber-800 font-bold text-sm mb-2">DO NOT</Text>
                  {response.doNotDo.map((item, i) => (
                    <View key={i} className="flex-row items-start mb-1">
                      <MaterialIcons name="block" size={14} color="#D97706" style={{ marginTop: 2 }} />
                      <Text className="text-amber-700 text-sm ml-1 flex-1">{item}</Text>
                    </View>
                  ))}
                </View>
              )}

              <View className="mt-3 bg-red-50 rounded-xl p-3">
                <MaterialIcons name="emergency" size={16} color="#DC2626" />
                <Text className="text-red-700 text-sm mt-1">{response.whenToCallAmbulance}</Text>
              </View>

              <TouchableOpacity
                className="flex-row items-center justify-center mt-3 py-2"
                onPress={() => speak(response.immediateSteps.join('. '))}
              >
                <MaterialIcons name="volume-up" size={18} color="#6B7280" />
                <Text className={`ml-2 text-sm ${textSecondary}`}>Read Aloud</Text>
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
                <MaterialIcons name="smart-toy" size={64} color="#DC2626" />
                <Text className={`mt-4 text-lg font-bold ${textPrimary}`}>AI First Aid Assistant</Text>
                <Text className={`mt-2 text-center px-4 ${textSecondary}`}>
                  Ask any first aid question. Powered by Claude AI.
                </Text>
              </View>
            )}
            {chatMessages.map((msg) => (
              <View
                key={msg.id}
                className={`mb-3 max-w-[85%] ${msg.role === 'user' ? 'self-end' : 'self-start'}`}
              >
                <View
                  className={`rounded-2xl px-4 py-3 ${msg.role === 'user' ? 'bg-red-600' : isDark ? 'bg-gray-800' : 'bg-white'}`}
                  style={{ elevation: 1 }}
                >
                  <Text className={msg.role === 'user' ? 'text-white' : textPrimary}>
                    {msg.text}
                  </Text>
                </View>
              </View>
            ))}
            {isLoading && (
              <View className="self-start mb-3">
                <View className={`${cardBg} rounded-2xl px-4 py-3`}>
                  <ActivityIndicator size="small" color="#DC2626" />
                </View>
              </View>
            )}
          </ScrollView>

          {/* Chat Input */}
          <View className={`px-4 py-3 border-t ${isDark ? 'border-gray-700 bg-gray-900' : 'border-gray-200 bg-white'}`}>
            <View className="flex-row items-end gap-2">
              <TextInput
                className={`flex-1 border rounded-xl px-4 py-3 ${isDark ? 'border-gray-600 text-white bg-gray-800' : 'border-gray-300 text-gray-900'}`}
                placeholder="Ask a first aid question..."
                placeholderTextColor={isDark ? '#6B7280' : '#9CA3AF'}
                value={chatInput}
                onChangeText={setChatInput}
                multiline
                maxLength={500}
              />
              <TouchableOpacity
                className={`bg-red-600 rounded-xl p-3 ${!chatInput.trim() || isLoading ? 'opacity-50' : ''}`}
                onPress={handleSendChat}
                disabled={!chatInput.trim() || isLoading}
              >
                <MaterialIcons name="send" size={22} color="white" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}
