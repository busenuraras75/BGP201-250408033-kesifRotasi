# Keşif Rotası

Türkiye'de şehir ve gezi noktalarını keşfetmek, hava durumunu görüntülemek ve kişisel gezi planı oluşturmak için hazırlanmış Expo / React Native mobil uygulaması.

## Öğrenci bilgileri

| Bilgi | Değer |
| --- | --- |
| Ad soyad | Buse Nur Aras |
| Öğrenci numarası | 250408033 |
| Ders / proje kodu | BGP201 |
| GitHub deposu | [BGP201-250408033-kesifRotasi](https://github.com/busenuraras75/BGP201-250408033-kesifRotasi) |

## Özellikler

- Şehir arama ve öne çıkan şehirleri seçme
- Türkiye'nin 81 ili için aranabilir şehir rehberi
- Open-Meteo üzerinden hava durumu ve şehir arama
- OpenStreetMap Overpass API üzerinden kültür, tarih, doğa ve yeme içme noktalarını bulma
- Bağlantı yokken son başarılı yer listesini gösteren 12 saatlik cihaz önbelleği
- Yer ayrıntısı, kategori ve metin filtreleri, harita uygulamasında yol tarifi
- Favoriler ve galeri/kamera ile ziyaret fotoğrafı kaydetme
- Gezi planına yer ekleme, tamamlandı olarak işaretleme ve silme
- E-posta/şifre ile Firebase Authentication ve Firestore senkronizasyonu
- Misafir favorileri ve fotoğraf URI'leri için AsyncStorage

## Ekran görüntüleri

Aşağıdaki ekran görüntüleri `docs/screenshots/` klasöründe yer alır.

![Keşfet ekranı](docs/screenshots/01-kesfet.jpeg)

![Gezi planım ekranı](docs/screenshots/02-planim.jpeg)

![Yer ayrıntısı ekranı](docs/screenshots/03-yer-detay.jpeg)

![Favoriler ekranı](docs/screenshots/04-favoriler.jpeg)

![Keşif akışı video kartı](docs/screenshots/05-akis-video-karti.jpeg)

![Uygulama açılış ekranı](docs/screenshots/06-acilis.jpeg)

![Profil ekranı](docs/screenshots/07-profil.jpeg)

![Keşif akışındaki fotoğraf paylaşımları](docs/screenshots/08-akis-fotograflari.jpeg)

## Sunum videosu

Hazır sunum videosu henüz bu çalışma alanında bulunamadı. Video dosyası `docs/` içine eklendiğinde buraya dosya bağlantısı, dışarıdan izlenebilen bir video bağlantısı eklendiğinde ise URL yazılmalıdır.

## Kurulum ve çalıştırma

Node.js kurulu olmalıdır. Depoda `package-lock.json` bulunduğu için bağımlılıkları npm ile yükleyin.

```bash
npm install
npx expo start
```

Web önizlemesi için `npx expo start --web` komutunu kullanın.

## Firebase kurulumu

Firebase Authentication'da Email/Password sağlayıcısını ve Firestore'u etkinleştirin. `.env.example` dosyasını `.env.local` olarak kopyalayıp kendi Firebase web uygulaması değerlerinizle doldurun. Ayrıntılı adımlar ve kullanıcıya özel Firestore kuralları için [FIREBASE_SETUP.md](FIREBASE_SETUP.md) dosyasına bakın.

Firebase ayarları girilmezse keşif, favoriler ve fotoğraf kaydetme özellikleri kullanılabilir. Hesap ve bulut plan senkronizasyonu devre dışı kalır. `EXPO_PUBLIC_` değişkenleri uygulama paketine dahil edilir, bu alana sunucu gizlisi koymayın.

## Kod yapısı

```text
App.tsx                    Uygulama sağlayıcıları ve kök giriş
src/
  components/              Hava durumu kartı ve ortak boş durum bileşeni
  config/                  Firebase yapılandırması
  context/                 Kimlik doğrulama ve kayıtlı yer durumu
  navigation/              Stack ve Tab gezinme tanımları
  constants/                Tema ve Türkiye'nin 81 ili
  screens/                  Keşfet, yerler, detay, plan, favoriler ve profil ekranları
  services/                 Firebase ve REST API erişimi
  types/                    Paylaşılan TypeScript tipleri
  utils/                    Form doğrulama yardımcıları
```

## Veri kaynakları ve izinler

- Hava durumu: [Open-Meteo](https://open-meteo.com/)
- İl koordinatları: [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api)
- Yerler: [OpenStreetMap](https://www.openstreetmap.org/) verisi, Overpass API aracılığıyla. Uygulama içindeki atıf bağlantısı ODbL bilgisine gider.
- Yer kapsamı: ilin OpenStreetMap idari sınırı varsa bu sınır içinde, yoksa merkezden 25 km yarıçapta en fazla 1.000 kayıt. OSM topluluk verisi olduğundan kapsam ve ayrıntı illere göre değişebilir.
- Kamera ve galeri: Fotoğraf seçerken veya çekerken işletim sistemi izin ister. Fotoğraf URI'si cihazda AsyncStorage ile saklanır, Firebase'e yüklenmez.
- Gezi planı: Giriş yapılmışsa Firestore'da kullanıcı kimliğine ait alt koleksiyonda saklanır.

## Yapay zekâ kullanım beyanı

Bu README ve teslim dokümantasyonunun düzenlenmesinde ChatGPT kullanılmıştır. Araçtan alınan destek, proje içeriğini gözden geçirme, Türkçe metni düzenleme ve teslim bilgilerini açık biçimde sunma ile sınırlıdır. Uygulamanın özellik açıklamaları mevcut proje dosyaları incelenerek yazılmıştır. Bu dokümantasyon çalışması kapsamında uygulama kaynak koduna yapay zekâ tarafından üretilmiş yeni özellik kodu eklenmemiştir. Önceki geliştirme aşamalarında yapay zekâ kullanımı hakkında doğrulanmış bir kayıt bulunmadığından bu beyan o aşamalar için bir iddia içermez.

## Teslim öncesi kontroller

```bash
npx expo lint
npx tsc --noEmit
```

Gerçek cihaz veya emülatörde şehir arama, yükleniyor ve boş durumlar, kategori filtresi, form doğrulama, aynı yeri tekrar ekleme, favori, fotoğraf izinleri, plan ekleme/tamamlama/silme ve Firebase giriş/çıkış akışlarını gözden geçirin.
