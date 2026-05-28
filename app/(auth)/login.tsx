import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { MaterialIcons } from '@expo/vector-icons';
import { useAuthStore } from '@/stores/authStore';

interface LoginForm {
  email: string;
  password: string;
}

export default function LoginScreen() {
  const { login, loginAsGuest, isLoading } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);

  const { control, handleSubmit, formState: { errors } } = useForm<LoginForm>();

  const onSubmit = async (data: LoginForm) => {
    try {
      await login(data.email, data.password);
      router.replace('/(tabs)');
    } catch (e) {
      Alert.alert('Login Failed', (e as Error).message);
    }
  };

  const handleGuestLogin = async () => {
    try {
      await loginAsGuest();
      router.replace('/(tabs)');
    } catch (e) {
      Alert.alert('Error', (e as Error).message);
    }
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-white"
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View className="bg-red-600 px-6 pt-16 pb-10">
          <View className="items-center mb-4">
            <View className="bg-white rounded-full p-4 mb-3">
              <MaterialIcons name="emergency" size={48} color="#DC2626" />
            </View>
            <Text className="text-white text-3xl font-bold">RoadSoS</Text>
            <Text className="text-red-100 text-base mt-1">Emergency Response Platform</Text>
          </View>
        </View>

        <View className="px-6 pt-8">
          <Text className="text-2xl font-bold text-gray-900 mb-2">Welcome Back</Text>
          <Text className="text-gray-500 mb-8">Sign in to access emergency services</Text>

          {/* Email */}
          <View className="mb-4">
            <Text className="text-sm font-medium text-gray-700 mb-2">Email</Text>
            <Controller
              control={control}
              name="email"
              rules={{ required: 'Email is required', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email' } }}
              render={({ field: { onChange, value } }) => (
                <View className={`border rounded-xl px-4 py-3 flex-row items-center ${errors.email ? 'border-red-500' : 'border-gray-300'}`}>
                  <MaterialIcons name="email" size={20} color="#6B7280" />
                  <TextInput
                    className="flex-1 ml-3 text-gray-900 text-base"
                    placeholder="your@email.com"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    onChangeText={onChange}
                    value={value}
                  />
                </View>
              )}
            />
            {errors.email && <Text className="text-red-500 text-sm mt-1">{errors.email.message}</Text>}
          </View>

          {/* Password */}
          <View className="mb-6">
            <Text className="text-sm font-medium text-gray-700 mb-2">Password</Text>
            <Controller
              control={control}
              name="password"
              rules={{ required: 'Password is required', minLength: { value: 6, message: 'Min 6 characters' } }}
              render={({ field: { onChange, value } }) => (
                <View className={`border rounded-xl px-4 py-3 flex-row items-center ${errors.password ? 'border-red-500' : 'border-gray-300'}`}>
                  <MaterialIcons name="lock" size={20} color="#6B7280" />
                  <TextInput
                    className="flex-1 ml-3 text-gray-900 text-base"
                    placeholder="Password"
                    secureTextEntry={!showPassword}
                    onChangeText={onChange}
                    value={value}
                  />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                    <MaterialIcons name={showPassword ? 'visibility-off' : 'visibility'} size={20} color="#6B7280" />
                  </TouchableOpacity>
                </View>
              )}
            />
            {errors.password && <Text className="text-red-500 text-sm mt-1">{errors.password.message}</Text>}
          </View>

          {/* Login Button */}
          <TouchableOpacity
            className="bg-red-600 rounded-xl py-4 items-center mb-4"
            onPress={handleSubmit(onSubmit)}
            disabled={isLoading}
          >
            <Text className="text-white font-bold text-lg">
              {isLoading ? 'Signing In...' : 'Sign In'}
            </Text>
          </TouchableOpacity>

          {/* Divider */}
          <View className="flex-row items-center mb-4">
            <View className="flex-1 h-px bg-gray-200" />
            <Text className="mx-4 text-gray-400">or</Text>
            <View className="flex-1 h-px bg-gray-200" />
          </View>

          {/* Guest */}
          <TouchableOpacity
            className="border-2 border-red-600 rounded-xl py-4 items-center mb-4"
            onPress={handleGuestLogin}
            disabled={isLoading}
          >
            <Text className="text-red-600 font-bold text-lg">Continue as Guest</Text>
          </TouchableOpacity>

          {/* Register link */}
          <TouchableOpacity onPress={() => router.push('/(auth)/register')} className="items-center mt-2 mb-8">
            <Text className="text-gray-600">
              Don't have an account? <Text className="text-red-600 font-bold">Register</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
