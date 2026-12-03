export type PlaceFormValues = {
  name: string;
  cityName: string;
  category: string;
};

export type PlaceFormErrors = Partial<Record<keyof PlaceFormValues, string>>;

export function validatePlaceForm(values: PlaceFormValues): PlaceFormErrors {
  const errors: PlaceFormErrors = {};

  if (values.name.trim().length < 2) {
    errors.name = 'Yer adı en az 2 harf olmalı.';
  }
  if (values.cityName.trim().length < 2) {
    errors.cityName = 'Şehir adını yazmalısın.';
  }
  if (!values.category) {
    errors.category = 'Bir kategori seçmelisin.';
  }

  return errors;
}
