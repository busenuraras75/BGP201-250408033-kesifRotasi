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

## Akış medya ayarları

Fotoğraf ve videoların tüm kullanıcılar arasında paylaşılması için Firebase Console'da Cloud Storage'ı etkinleştir ve `.env.local` içindeki `EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET` değerini proje bucket adresiyle doldur. Ardından Storage Rules'a şu kuralları ekle:

```text
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /posts/{userId}/{fileName} {
      allow read: if true;
      allow write: if request.auth != null
        && request.auth.uid == userId
        && request.resource.size < 100 * 1024 * 1024
        && request.resource.contentType.matches('(image|video)/.*');
    }
  }
}
```

Mevcut Firestore rules bloğunun içine (son `}` kapanışından önce) akış koleksiyonu için şu eşleşmeyi ekle:

```text
match /posts/{postId} {
  allow read: if true;
  allow create: if request.auth != null
    && request.resource.data.userId == request.auth.uid
    && request.resource.data.mediaType in ['image', 'video'];
  allow update, delete: if request.auth != null
    && resource.data.userId == request.auth.uid;
}
```

## Deploying Firebase Rules

This project now includes the Firestore and Storage rules in `firestore.rules` and `storage.rules`, plus Firebase CLI configuration. After signing in to Firebase CLI, deploy both rules with:

```sh
npx firebase-tools deploy --only firestore:rules,storage
```
