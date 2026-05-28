import { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  TextInput,
  Alert,
  Modal,
  useColorScheme,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useForm, Controller } from 'react-hook-form';
import { useAuthStore } from '@/stores/authStore';
import { callNumber } from '@/services/smsService';
import { EmergencyContact } from '@/types';

interface ContactForm {
  name: string;
  phone: string;
  relationship: string;
}

export default function ContactsScreen() {
  const { profile, addEmergencyContact, removeEmergencyContact } = useAuthStore();
  const [showModal, setShowModal] = useState(false);
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const { control, handleSubmit, reset, formState: { errors } } = useForm<ContactForm>();

  const bg = isDark ? 'bg-gray-900' : 'bg-gray-50';
  const cardBg = isDark ? 'bg-gray-800' : 'bg-white';
  const textPrimary = isDark ? 'text-white' : 'text-gray-900';
  const textSecondary = isDark ? 'text-gray-400' : 'text-gray-500';

  const onAddContact = async (data: ContactForm) => {
    await addEmergencyContact({
      name: data.name,
      phone: data.phone,
      relationship: data.relationship,
      isPrimary: (profile?.emergencyContacts.length || 0) === 0,
    });
    reset();
    setShowModal(false);
  };

  const onDelete = (contact: EmergencyContact) => {
    Alert.alert(
      'Remove Contact',
      `Remove ${contact.name} from emergency contacts?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Remove', style: 'destructive', onPress: () => removeEmergencyContact(contact.id) },
      ]
    );
  };

  return (
    <View className={`flex-1 ${bg}`}>
      {/* Header */}
      <View className="bg-red-600 px-6 pt-14 pb-6">
        <Text className="text-white text-2xl font-bold">Emergency Contacts</Text>
        <Text className="text-red-100 text-sm mt-1">
          {profile?.emergencyContacts.length || 0} contacts · notified during SOS
        </Text>
      </View>

      {/* Warning if no contacts */}
      {(!profile?.emergencyContacts || profile.emergencyContacts.length === 0) && (
        <View className="mx-6 mt-4 bg-amber-50 border border-amber-200 rounded-xl p-4 flex-row items-start">
          <MaterialIcons name="warning" size={20} color="#D97706" />
          <Text className="ml-2 text-amber-800 text-sm flex-1">
            Add emergency contacts so they receive your location during an SOS alert.
          </Text>
        </View>
      )}

      <FlatList
        data={profile?.emergencyContacts || []}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        renderItem={({ item }) => (
          <View className={`${cardBg} rounded-xl p-4 shadow-sm`} style={{ elevation: 2 }}>
            <View className="flex-row items-center">
              <View className="bg-red-100 rounded-full p-3 mr-3">
                <MaterialIcons name="person" size={24} color="#DC2626" />
              </View>
              <View className="flex-1">
                <View className="flex-row items-center">
                  <Text className={`font-bold text-base ${textPrimary}`}>{item.name}</Text>
                  {item.isPrimary && (
                    <View className="ml-2 bg-red-100 px-2 py-0.5 rounded-full">
                      <Text className="text-red-600 text-xs font-bold">PRIMARY</Text>
                    </View>
                  )}
                </View>
                <Text className={`text-sm ${textSecondary}`}>{item.relationship}</Text>
                <Text className="text-red-600 font-medium mt-0.5">{item.phone}</Text>
              </View>
              <View className="flex-row gap-2">
                <TouchableOpacity
                  className="bg-green-100 rounded-full p-2"
                  onPress={() => callNumber(item.phone)}
                >
                  <MaterialIcons name="phone" size={18} color="#16A34A" />
                </TouchableOpacity>
                <TouchableOpacity
                  className="bg-red-100 rounded-full p-2"
                  onPress={() => onDelete(item)}
                >
                  <MaterialIcons name="delete" size={18} color="#DC2626" />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
        ListFooterComponent={
          <TouchableOpacity
            className="bg-red-600 rounded-xl py-4 items-center mt-4 flex-row justify-center"
            onPress={() => setShowModal(true)}
          >
            <MaterialIcons name="add" size={22} color="white" />
            <Text className="text-white font-bold text-base ml-2">Add Emergency Contact</Text>
          </TouchableOpacity>
        }
      />

      {/* Add Contact Modal */}
      <Modal visible={showModal} animationType="slide" presentationStyle="pageSheet">
        <View className={`flex-1 ${bg}`}>
          <View className="bg-red-600 px-6 pt-14 pb-6 flex-row items-center">
            <TouchableOpacity onPress={() => { setShowModal(false); reset(); }} className="mr-4">
              <MaterialIcons name="close" size={24} color="white" />
            </TouchableOpacity>
            <Text className="text-white text-xl font-bold">Add Contact</Text>
          </View>

          <View className="px-6 pt-6">
            {[
              { name: 'name' as const, label: 'Name', placeholder: 'Contact name', icon: 'person' },
              { name: 'phone' as const, label: 'Phone Number', placeholder: '+91 XXXXX XXXXX', icon: 'phone', keyboardType: 'phone-pad' as const },
              { name: 'relationship' as const, label: 'Relationship', placeholder: 'e.g. Wife, Father, Friend', icon: 'people' },
            ].map((field) => (
              <View className="mb-4" key={field.name}>
                <Text className={`text-sm font-medium mb-2 ${textPrimary}`}>{field.label}</Text>
                <Controller
                  control={control}
                  name={field.name}
                  rules={{ required: `${field.label} is required` }}
                  render={({ field: { onChange, value } }) => (
                    <View className={`border rounded-xl px-4 py-3 flex-row items-center ${errors[field.name] ? 'border-red-500' : 'border-gray-300'}`}>
                      <MaterialIcons name={field.icon as 'person'} size={20} color="#6B7280" />
                      <TextInput
                        className={`flex-1 ml-3 text-base ${textPrimary}`}
                        placeholder={field.placeholder}
                        keyboardType={field.keyboardType}
                        onChangeText={onChange}
                        value={value}
                      />
                    </View>
                  )}
                />
                {errors[field.name] && <Text className="text-red-500 text-sm mt-1">{errors[field.name]?.message}</Text>}
              </View>
            ))}

            <TouchableOpacity
              className="bg-red-600 rounded-xl py-4 items-center mt-4"
              onPress={handleSubmit(onAddContact)}
            >
              <Text className="text-white font-bold text-lg">Add Contact</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}
