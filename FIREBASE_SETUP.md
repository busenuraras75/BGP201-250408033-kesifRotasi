# Firebase kurulumu

12. haftadaki kayıt/giriş ve Firestore özelliklerini çalıştırmak için:

1. Firebase Console’da yeni bir proje oluştur.
2. **Authentication > Sign-in method** bölümünden **Email/Password** sağlayıcısını aç.
3. **Firestore Database** oluştur.
4. Proje ayarlarından bir Web uygulaması ekle ve Firebase config değerlerini kopyala.
5. `.env.example` dosyasını `.env.local` adıyla kopyala ve `EXPO_PUBLIC_FIREBASE_*` alanlarını kendi değerlerinle doldur.
6. Geliştirme sunucusunu yeniden başlat: `npx expo start -c`.

Firestore Rules bölümünde kullanıcıların yalnızca kendi gezi planlarına erişmesine izin vermek için şu kuralları kullanabilirsin:

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/plannedPlaces/{placeId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

Uygulamada kullanıcı kaydı ve girişi Profil sekmesinden yapılır. Giriş yapan kullanıcının gezi planları `users/{uid}/plannedPlaces` koleksiyonunda tutulur; ekleme, listeleme, tamamlandı işaretleme ve silme işlemleri bu koleksiyonda çalışır.
