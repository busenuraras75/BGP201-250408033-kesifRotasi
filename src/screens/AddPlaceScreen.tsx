import { useRef, useState } from 'react';
import type { ElementRef } from 'react';
import { Alert, Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { COLORS, FONT_SIZE } from '../constants/theme';
import { useSavedPlaces } from '../context/SavedPlacesContext';
import { useAuth } from '../context/AuthContext';
import type { RootStackParamList } from '../navigation/types';
import type { Place } from '../types';
import { validatePlaceForm } from '../utils/validation';
import type { PlaceFormErrors } from '../utils/validation';

type Props = NativeStackScreenProps<RootStackParamList, 'AddPlace'>;
const CATEGORIES = ['Tarih', 'Müze', 'Yemek', 'Doğa'];
const CATEGORY_ICONS: Record<string, string> = {
  Tarih: '🏛️',
  Müze: '🖼️',
  Yemek: '🍽️',
  Doğa: '🌿',
};

export default function AddPlaceScreen({ navigation }: Props) {
  const nameInputRef = useRef<ElementRef<typeof TextInput>>(null);
  const cityInputRef = useRef<ElementRef<typeof TextInput>>(null);
  const [name, setName] = useState('');
  const [cityName, setCityName] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<PlaceFormErrors>({});
  const { addPlannedPlace, plannedPlaces } = useSavedPlaces();
  const { user, isConfigured } = useAuth();

  async function handleSubmit() {
    const nextErrors = validatePlaceForm({ name, cityName, category });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      if (nextErrors.name) nameInputRef.current?.focus();
      else if (nextErrors.cityName) cityInputRef.current?.focus();
      return;
    }

    const normalizedName = name.trim().toLocaleLowerCase('tr-TR');
    const normalizedCity = cityName.trim().toLocaleLowerCase('tr-TR');
    const alreadyPlanned = plannedPlaces.some((place) =>
      place.name.trim().toLocaleLowerCase('tr-TR') === normalizedName &&
      place.cityName.trim().toLocaleLowerCase('tr-TR') === normalizedCity,
    );
    if (alreadyPlanned) {
      setErrors((current) => ({ ...current, name: 'Bu yer bu şehir için gezi planında zaten var.' }));
      nameInputRef.current?.focus();
      return;
    }

    Keyboard.dismiss();

    const newPlace: Place = {
      id: `custom-${Date.now()}`,
      name: name.trim(),
      cityName: cityName.trim(),
      category,
      summary: description.trim() || 'Gezi planına eklenen yer',
      description: description.trim() || 'Bu yer için henüz açıklama eklenmedi.',
      icon: CATEGORY_ICONS[category] ?? '📍',
    };

    if (isConfigured && !user) {
      Alert.alert('Giriş gerekli', 'Gezi planına kaydetmek için Profil sekmesinden giriş yapmalısın.');
      return;
    }

    try {
      await addPlannedPlace(newPlace);
      Alert.alert('Gezi planına eklendi', `${newPlace.name}, plan listene eklendi.`);
      navigation.goBack();
    } catch {
      Alert.alert('Kayıt başarısız', 'Yer Firestore’a kaydedilemedi. İnternet bağlantını kontrol edip tekrar dene.');
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 12 : 0}
    >
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
      <Text style={styles.intro}>Kendi gezi listene yeni bir yer ekle.</Text>

      <View style={styles.field}>
        <Text style={styles.label}>Yer adı *</Text>
        <TextInput
          ref={nameInputRef}
          value={name}
          onChangeText={(value) => {
            setName(value);
            if (errors.name) setErrors((current) => ({ ...current, name: undefined }));
          }}
          placeholder="Örnek: Saat Kulesi"
          placeholderTextColor={COLORS.muted}
          style={[styles.input, errors.name ? styles.inputError : null]}
          maxLength={60}
          accessibilityLabel="Yer adı"
          accessibilityHint={errors.name}
          autoCapitalize="words"
          returnKeyType="next"
          onSubmitEditing={() => cityInputRef.current?.focus()}
        />
        {errors.name ? <Text style={styles.error}>{errors.name}</Text> : null}
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Şehir *</Text>
        <TextInput
          ref={cityInputRef}
          value={cityName}
          onChangeText={(value) => {
            setCityName(value);
            if (errors.cityName) setErrors((current) => ({ ...current, cityName: undefined }));
          }}
          placeholder="Örnek: İzmir"
          placeholderTextColor={COLORS.muted}
          style={[styles.input, errors.cityName ? styles.inputError : null]}
          maxLength={40}
          accessibilityLabel="Şehir"
          accessibilityHint={errors.cityName}
          autoCapitalize="words"
          returnKeyType="done"
          onSubmitEditing={Keyboard.dismiss}
        />
        {errors.cityName ? <Text style={styles.error}>{errors.cityName}</Text> : null}
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Kategori *</Text>
        <View style={styles.categoryRow}>
          {CATEGORIES.map((item) => {
            const selected = category === item;
            return (
              <Pressable
                key={item}
                onPress={() => setCategory(item)}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                style={[styles.categoryChip, selected && styles.categoryChipSelected]}
              >
                <Text style={[styles.categoryText, selected && styles.categoryTextSelected]}>{item}</Text>
              </Pressable>
            );
          })}
        </View>
        {errors.category ? <Text style={styles.error} accessibilityLiveRegion="polite">{errors.category}</Text> : null}
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Not (isteğe bağlı)</Text>
        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="Bu yer hakkında kısa bir not yaz"
          placeholderTextColor={COLORS.muted}
          style={[styles.input, styles.notesInput]}
          multiline
          maxLength={180}
          textAlignVertical="top"
        />
      </View>

      <Pressable onPress={handleSubmit} style={styles.submitButton} accessibilityRole="button">
        <Text style={styles.submitText}>Gezi planıma ekle</Text>
      </Pressable>
      <Text style={styles.requiredHint}>* Doldurulması gereken alanlar</Text>
    </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  scroll: { flex: 1 },
  content: { padding: 22, paddingBottom: 40 },
  intro: { marginBottom: 20, color: COLORS.muted, fontSize: FONT_SIZE.body, lineHeight: 22 },
  field: { marginBottom: 18 },
  label: { marginBottom: 8, color: COLORS.text, fontSize: FONT_SIZE.body, fontWeight: '700' },
  input: { minHeight: 52, paddingHorizontal: 14, borderWidth: 1, borderColor: COLORS.border, borderRadius: 14, backgroundColor: COLORS.surface, color: COLORS.text, fontSize: FONT_SIZE.body },
  inputError: { borderColor: '#B64242' },
  notesInput: { minHeight: 100, paddingTop: 13 },
  error: { marginTop: 6, color: '#B64242', fontSize: FONT_SIZE.small },
  categoryRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  categoryChip: { paddingHorizontal: 13, paddingVertical: 10, borderRadius: 18, backgroundColor: COLORS.surface },
  categoryChipSelected: { backgroundColor: COLORS.primary },
  categoryText: { color: COLORS.muted, fontSize: FONT_SIZE.small, fontWeight: '600' },
  categoryTextSelected: { color: COLORS.surface },
  submitButton: { minHeight: 54, alignItems: 'center', justifyContent: 'center', marginTop: 4, borderRadius: 16, backgroundColor: COLORS.primary },
  submitText: { color: COLORS.surface, fontSize: FONT_SIZE.body, fontWeight: '800' },
  requiredHint: { marginTop: 10, color: COLORS.muted, fontSize: FONT_SIZE.small, textAlign: 'center' },
});
