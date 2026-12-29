# Keşif Rotası

Şehirlerde gezilecek yerleri keşfetmek, hava durumuna bakmak ve kişisel gezi planı oluşturmak için hazırlanmış Expo / React Native uygulaması.

## Özellikler

- Şehir arama ve öne çıkan şehirlerden seçim
- Aranabilir 81 il rehberi
- Open-Meteo üzerinden anlık hava durumu
- OpenStreetMap Overpass API üzerinden önce il sınırında, sınır bulunamazsa il merkezinin 25 km çevresinde kültür, tarih, doğa ve yeme içme yerlerini çekme; bağlantı yoksa açıkça etiketlenen demo içerik
- 12 saatlik cihaz önbelleğiyle daha hızlı tekrar açılış ve ağ kesintisinde son başarılı yer listesini gösterme
- Koordinatı olan yerleri harita uygulamasında açma
- Yerleri kategoriye ve arama metnine göre filtreleme
- Yer ayrıntısı, favorilere ekleme ve galeri/kamera ile ziyaret fotoğrafı kaydetme
- Gezi planına yer ekleme, tamamlandı işaretleme ve silme
- Form alanı doğrulama ve aynı yerin aynı şehir için plana tekrar eklenmesini önleme
- E-posta/şifre ile Firebase Authentication ve Firestore senkronizasyonu
- Misafir favorileri ve fotoğraf URI'leri için AsyncStorage

## Başlatma

Node.js kurulu olmalıdır. Depoda `package-lock.json` bulunur; bağımlılıkları kurup Expo'yu başlat:

```bash
npm install
npx expo start
```

Uygulama Expo Go ile açılabilir. Web için `npx expo start --web` komutunu kullan.

## Firebase kurulumu

Firebase Authentication'da Email/Password sağlayıcısını ve Firestore'u etkinleştir. `.env.example` dosyasını `.env.local` olarak kopyalayıp kendi Firebase web uygulaması değerlerinle doldur. Ayrıntılı adımlar ve kullanıcıya özel Firestore kuralları için [FIREBASE_SETUP.md](FIREBASE_SETUP.md) dosyasına bak.

Firebase ayarları girilmezse uygulama keşif, favoriler ve fotoğraf kaydetme özelliklerini kullanabilir; hesap ve bulut plan senkronizasyonu devre dışı kalır. `EXPO_PUBLIC_` değişkenleri uygulama paketine dahil edilir; buraya sunucu gizlisi koyma.

## Kod yapısı

```text
App.tsx                    Uygulama sağlayıcıları ve kök giriş
src/
  components/              Hava durumu kartı ve ortak boş durum bileşeni
  config/                  Firebase yapılandırması
  context/                 Kimlik doğrulama ve kayıtlı yer durumu
  navigation/              Stack ve Tab gezinme tanımları
  constants/               Tema ve Türkiye'nin 81 ili
  screens/                 Keşfet, yerler, detay, plan, favoriler ve profil ekranları
  services/                Firebase ve REST API erişimi
  types/                   Paylaşılan TypeScript tipleri
  utils/                   Form doğrulama yardımcıları
```

## Veri kaynakları ve izinler

- Hava: [Open-Meteo](https://open-meteo.com/)
- İl koordinatları: [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api), GeoNames tabanlı konum araması.
- Yerler: [OpenStreetMap](https://www.openstreetmap.org/) verisi, Overpass API aracılığıyla. Uygulama içindeki atıf bağlantısı ODbL bilgisine gider.
- Yer kapsamı: ilin OpenStreetMap idari sınırı varsa bu sınır içinde, yoksa merkezden 25 km yarıçapta en fazla 1.000 kayıt. OSM topluluk verisi olduğundan kapsam ve ayrıntı illere göre değişebilir; bu liste her ildeki tüm gezilecek yerlerin garantili envanteri değildir.
- Kamera ve galeri: fotoğraf seçerken/çekerken işletim sistemi izin ister. Fotoğraf URI'si cihazda AsyncStorage ile saklanır; Firebase'e yüklenmez.
- Gezi planı: giriş yapılmışsa Firestore'da kullanıcı kimliğine ait alt koleksiyonda saklanır.

## Teslim öncesi kontrol

```bash
npx expo lint
npx tsc --noEmit
```

Gerçek cihaz veya emülatörde şehir arama, yükleniyor/boş durumları, kategori filtresi, hatalı form, tekrar yer ekleme, favori, fotoğraf izin reddi, plan ekleme/tamamlama/silme ve Firebase giriş/çıkış akışlarını gözden geçir. Sunum için ekran görüntüleri ve 2–3 dakikalık demo videosunu ayrıca `docs/` klasörüne ekleyebilirsin.

## Yapay zekâ kullanımı

Teslimden önce bu bölümü kendi çalışma sürecine göre tamamla: hangi araçları kullandığını, hangi önerileri değiştirdiğini ve kodun hangi bölümlerini kendin açıklayıp savunabildiğini yaz. Kullanmadığın aracı kullanmış gibi belirtme.
