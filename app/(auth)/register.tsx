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

interface RegisterForm {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export default function RegisterScreen() {
  const { register: registerUser, isLoading } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);

  const { control, handleSubmit, watch, formState: { errors } } = useForm<RegisterForm>();
  const password = watch('password');

  const onSubmit = async (data: RegisterForm) => {
    try {
      await registerUser(data.email, data.password, data.name);
      router.replace('/(tabs)');
    } catch (e) {
      Alert.alert('Registration Failed', (e as Error).message);
    }
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-white"
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <View className="bg-red-600 px-6 pt-16 pb-8">
          <TouchableOpacity onPress={() => router.back()} className="mb-4">
            <MaterialIcons name="arrow-back" size={24} color="white" />
          </TouchableOpacity>
          <Text className="text-white text-3xl font-bold">Create Account</Text>
          <Text className="text-red-100 mt-1">Join RoadSoS emergency network</Text>
        </View>

        <View className="px-6 pt-8">
          {[
            { name: 'name' as const, label: 'Full Name', icon: 'person', placeholder: 'Your full name', rules: { required: 'Name is required' } },
            { name: 'email' as const, label: 'Email', icon: 'email', placeholder: 'your@email.com', rules: { required: 'Email required', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email' } }, keyboardType: 'email-address' as const },
          ].map((field) => (
            <View className="mb-4" key={field.name}>
              <Text className="text-sm font-medium text-gray-700 mb-2">{field.label}</Text>
              <Controller
                control={control}
                name={field.name}
                rules={field.rules}
                render={({ field: { onChange, value } }) => (
                  <View className={`border rounded-xl px-4 py-3 flex-row items-center ${errors[field.name] ? 'border-red-500' : 'border-gray-300'}`}>
                    <MaterialIcons name={field.icon as 'person'} size={20} color="#6B7280" />
                    <TextInput
                      className="flex-1 ml-3 text-gray-900 text-base"
                      placeholder={field.placeholder}
                      keyboardType={field.keyboardType}
                      autoCapitalize="none"
                      onChangeText={onChange}
                      value={value}
                    />
                  </View>
                )}
              />
              {errors[field.name] && <Text className="text-red-500 text-sm mt-1">{errors[field.name]?.message}</Text>}
            </View>
          ))}

          <View className="mb-4">
            <Text className="text-sm font-medium text-gray-700 mb-2">Password</Text>
            <Controller
              control={control}
              name="password"
              rules={{ required: 'Password required', minLength: { value: 6, message: 'Min 6 characters' } }}
              render={({ field: { onChange, value } }) => (
                <View className={`border rounded-xl px-4 py-3 flex-row items-center ${errors.password ? 'border-red-500' : 'border-gray-300'}`}>
                  <MaterialIcons name="lock" size={20} color="#6B7280" />
                  <TextInput
                    className="flex-1 ml-3 text-gray-900 text-base"
                    placeholder="Min 6 characters"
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

          <View className="mb-6">
            <Text className="text-sm font-medium text-gray-700 mb-2">Confirm Password</Text>
            <Controller
              control={control}
              name="confirmPassword"
              rules={{
                required: 'Please confirm password',
                validate: (v) => v === password || 'Passwords do not match',
              }}
              render={({ field: { onChange, value } }) => (
                <View className={`border rounded-xl px-4 py-3 flex-row items-center ${errors.confirmPassword ? 'border-red-500' : 'border-gray-300'}`}>
                  <MaterialIcons name="lock-outline" size={20} color="#6B7280" />
                  <TextInput
                    className="flex-1 ml-3 text-gray-900 text-base"
                    placeholder="Repeat password"
                    secureTextEntry={!showPassword}
                    onChangeText={onChange}
                    value={value}
                  />
                </View>
              )}
            />
            {errors.confirmPassword && <Text className="text-red-500 text-sm mt-1">{errors.confirmPassword.message}</Text>}
          </View>

          <TouchableOpacity
            className="bg-red-600 rounded-xl py-4 items-center mb-4"
            onPress={handleSubmit(onSubmit)}
            disabled={isLoading}
          >
            <Text className="text-white font-bold text-lg">
              {isLoading ? 'Creating Account...' : 'Create Account'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.back()} className="items-center mb-8">
            <Text className="text-gray-600">
              Already have an account? <Text className="text-red-600 font-bold">Sign In</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
