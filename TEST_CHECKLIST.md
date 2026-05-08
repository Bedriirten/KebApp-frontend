# KebApp Frontend Manual E2E Test Checklist

Bu checklist Android emulator uzerinden MVP akisini hizli ve tekrarlanabilir sekilde kontrol etmek icindir.

## Test Oncesi Hazirlik

- Backend calisir durumda olmali.
- Android emulator acik olmali.
- Frontend `npm start` veya `npm run android` ile baslatilmali.
- Test kullanicilari hazir olmali: `CUSTOMER`, `RESTAURANT_OWNER`, `ADMIN`.
- Email verify zorunluysa ilgili test kullanicilarinin emailVerified durumu backend tarafinda uygun olmali.

## 1. Auth

### 1.1 Register

Adimlar:
- Uygulamayi ac.
- Register ekranina git.
- Ad Soyad, email ve sifre gir.
- Kayit ol butonuna bas.

Beklenen sonuc:
- Backend kaydi basariyla olusturur.
- Kullanici login ekranina yonlendirilir veya basarili kayit mesaji gorur.

Olasi hata noktasi:
- Email zaten kayitli olabilir.
- Backend email verification zorunluysa login denemesi basarisiz olabilir.
- API base URL emulator icin yanlis olabilir.

MVP release blocker: Evet.

### 1.2 Login

Adimlar:
- Login ekraninda gecerli email ve sifre gir.
- Giris yap butonuna bas.

Beklenen sonuc:
- Access token ve refresh token alinir.
- Kullanici rolune gore dogru alana yonlendirilir.

Olasi hata noktasi:
- Email dogrulanmamis kullanici login olamaz.
- Backend role `RESTAURANT_OWNER` donerken frontend normalize islemi bozulabilir.
- Token decode veya storage persist problemi olabilir.

MVP release blocker: Evet.

### 1.3 Refresh Token Davranisi

Adimlar:
- Login ol.
- Uygulamayi kapat/ac veya token suresi dolana kadar bekle.
- Korumali bir API istegi tetikle.

Beklenen sonuc:
- 401 durumunda refresh token ile yeni access token alinmis olmali.
- Kullanici uygulamadan atilmadan isleme devam edebilmeli.

Olasi hata noktasi:
- Refresh token revoke/expire olmus olabilir.
- Queue mekanizmasi ayni anda gelen 401 isteklerinde hata verebilir.
- Refresh basarisizsa guvenli logout beklenir.

MVP release blocker: Evet.

### 1.4 Role-Based Redirect

Adimlar:
- Customer ile login ol.
- Owner veya admin route'una gitmeyi dene.
- Owner ile login ol.
- Customer veya admin route'una gitmeyi dene.
- Admin ile login ol.
- Customer veya owner route'una gitmeyi dene.

Beklenen sonuc:
- Her kullanici sadece kendi role grubunda kalir.
- Yanlis route denemelerinde dogru role ana ekranina redirect olur.

Olasi hata noktasi:
- Hydration tamamlanmadan redirect calisirsa flicker veya yanlis ekran gorulebilir.
- Role normalize eksikse owner kullanici logout olabilir.

MVP release blocker: Evet.

## 2. Customer

### 2.1 Restoran Listeleme

Adimlar:
- Customer olarak login ol.
- Restoranlar ekranini ac.

Beklenen sonuc:
- Aktif restoranlar listelenir.
- Loading, error ve empty state dogru gorunur.

Olasi hata noktasi:
- Backend'de aktif restoran yoksa empty state gorulur.
- `minimumOrderAmount` null gelirse formatlama hatasi olabilir.

MVP release blocker: Evet.

### 2.2 Restoran Detay

Adimlar:
- Restoran listesinden bir restoran sec.

Beklenen sonuc:
- Restoran detay bilgileri ve kategoriler gorunur.

Olasi hata noktasi:
- Detail endpoint olmadigi icin restoran public liste icinden bulunuyor olabilir.
- Kategori endpoint'i bos donebilir.

MVP release blocker: Evet.

### 2.3 Kategoriye Gore Urun Listeleme

Adimlar:
- Restoran detayindan bir kategori sec.

Beklenen sonuc:
- Secili kategoriye ait menu urunleri listelenir.

Olasi hata noktasi:
- Kategoride aktif menu yoksa empty state gorunmeli.
- Menu price null ise UI formatlama hatasi cikabilir.

MVP release blocker: Evet.

### 2.4 Sepete Ekleme

Adimlar:
- Bir menu urununu sepete ekle.
- Sepet ekranina git.

Beklenen sonuc:
- Urun, adet ve toplam fiyat dogru gorunur.
- Adet arttirma/azaltma davranisi dogru calisir.

Olasi hata noktasi:
- Farkli restoranlardan urun ekleme kuralinin net olmamasi.
- Cart store persist davranisi beklenenden farkli olabilir.

MVP release blocker: Evet.

### 2.5 Checkout ve Siparis Olusturma

Adimlar:
- Sepette urun varken checkout ekranina git.
- Siparisi tamamla.

Beklenen sonuc:
- Backend `POST /orders` basarili doner.
- Sepet temizlenir.
- Kullanici orders ekranina yonlendirilir.

Olasi hata noktasi:
- RestaurantId cart item'lardan yanlis map edilebilir.
- Bos sepetle checkout denenebilir.
- Backend minimum order business rule uyguluyorsa hata alinabilir.

MVP release blocker: Evet.

### 2.6 Kendi Siparislerini Gorme

Adimlar:
- Customer orders ekranina git.
- Yeni olusturulan siparisi listede bul.
- Siparis detayini ac.

Beklenen sonuc:
- Siparis listede gorunur.
- Status, toplam fiyat, tarih ve urunler dogru gorunur.

Olasi hata noktasi:
- Detail endpoint olmadigi icin ilk 100 siparis icinden arama yapiliyor.
- Pagination sonraki sayfalardaki siparisleri gizleyebilir.

MVP release blocker: Evet.

## 3. Owner

### 3.1 Restoran Olusturma

Adimlar:
- Owner olarak login ol.
- Restoranlarim ekranina git.
- Yeni restoran ekle ekranini ac.
- Formu doldur ve kaydet.

Beklenen sonuc:
- Restoran backend'de olusur.
- Liste ekranina donunce yeni restoran gorunur.

Olasi hata noktasi:
- Required alanlar bos gecilebilir mi kontrol edilmeli.
- Decimal minimumOrderAmount parse hatasi olabilir.

MVP release blocker: Evet.

### 3.2 Restoran Duzenleme

Adimlar:
- Restoranlarim ekraninda bir restoran sec.
- Duzenle butonuna bas.
- Alanlari degistir ve kaydet.

Beklenen sonuc:
- Form mevcut veriyle prefilled acilir.
- Kayit sonrasi liste guncel veriyi gosterir.

Olasi hata noktasi:
- Detail endpoint olmadigi icin owner restoran listesinden find yapiliyor.
- Active switch backend ile uyumsuz kalabilir.

MVP release blocker: Evet.

### 3.3 Restoran Silme

Adimlar:
- Restoranlarim ekraninda bir restoran icin Sil butonuna bas.
- Confirmation dialog'da Sil'i onayla.

Beklenen sonuc:
- Delete endpoint calisir.
- Liste refresh olur.
- Silinen/pasif restoran artik listede beklenen sekilde gorunur veya kaybolur.

Olasi hata noktasi:
- Backend soft delete yapiyorsa liste davranisi backend filter'a baglidir.
- Restorana bagli kategori/menu/order varsa backend hata donebilir.

MVP release blocker: Evet.

### 3.4 Kategori Olusturma

Adimlar:
- Restoranlarim ekranindan Kategoriler'e git.
- Yeni kategori ekle ekranini ac.
- Kategori adini gir, active durumunu sec ve kaydet.

Beklenen sonuc:
- Kategori olusur.
- Kategori listesine donunce yeni kayit gorunur.

Olasi hata noktasi:
- `restaurantId` route param eksikse ekran hata gostermeli.
- Owner UI customer namespace altindaki restaurant category endpoint alias'ini kullaniyor.

MVP release blocker: Evet.

### 3.5 Kategori Duzenleme

Adimlar:
- Kategori listesinden Duzenle'ye bas.
- Ad veya active durumunu degistir.
- Kaydet.

Beklenen sonuc:
- Kategori guncellenir.
- Listeye donunce guncel durum gorunur.

Olasi hata noktasi:
- Category detail endpoint yok; kategori liste icinden bulunuyor.
- Active switch backend response ile uyumlu olmali.

MVP release blocker: Evet.

### 3.6 Kategori Silme

Adimlar:
- Kategori kartinda Sil'e bas.
- Confirmation dialog'u onayla.

Beklenen sonuc:
- Delete endpoint calisir.
- Liste refresh olur.

Olasi hata noktasi:
- Backend soft delete yapiyorsa aktif liste filtresi beklenmeli.
- Kategoriye bagli aktif menu varsa backend davranisi test edilmeli.

MVP release blocker: Evet.

### 3.7 Menu Item Olusturma

Adimlar:
- Kategori listesinden Menuler'e git.
- Yeni menu ekle ekranini ac.
- Name, description, price, category ve active alanlarini doldur.
- Kaydet.

Beklenen sonuc:
- Menu item olusur.
- Menu listesine donunce urun gorunur.

Olasi hata noktasi:
- Backend create sirasinda `active` alanini request'ten okumak yerine true set ediyor olabilir.
- Category secilmezse validation engellemeli.
- Price decimal parse hatasi olabilir.

MVP release blocker: Evet.

### 3.8 Menu Item Duzenleme

Adimlar:
- Menu listesinde bir urun icin Duzenle'ye bas.
- Alanlari ve category secimini degistir.
- Kaydet.

Beklenen sonuc:
- Menu guncellenir.
- Liste guncel fiyat, kategori ve active durumunu gosterir.

Olasi hata noktasi:
- Menu detail endpoint yok; servis owner menu listesi ve category map ile buluyor.
- Backend category ownership kontrolu zayifsa yanlis category baglanabilir.

MVP release blocker: Evet.

### 3.9 Menu Item Silme

Adimlar:
- Menu listesinde Sil'e bas.
- Confirmation dialog'u onayla.

Beklenen sonuc:
- Delete endpoint calisir.
- Liste refresh olur.

Olasi hata noktasi:
- Backend soft delete yapiyor; aktif filtre beklentisi kontrol edilmeli.

MVP release blocker: Evet.

### 3.10 Restoran Siparislerini Gorme

Adimlar:
- Restoranlarim ekranindan Siparisler'e git.
- Siparis listesini kontrol et.

Beklenen sonuc:
- Secili restorana ait siparisler listelenir.
- Status, tarih, toplam tutar, urun sayisi ve kisa ozet gorunur.

Olasi hata noktasi:
- `restaurantId` route param eksikse hata state gorunmeli.
- Backend pageable response bos donebilir.

MVP release blocker: Evet.

### 3.11 Siparis Status Guncelleme

Adimlar:
- Owner orders ekraninda bir siparis karti bul.
- Kontrollu status butonlarindan birini sec.
- Liste refresh sonrasi status'u tekrar kontrol et.

Beklenen sonuc:
- `PUT /orders/{orderId}/status` basarili calisir.
- Status badge yeni durumu gosterir.
- Serbest text input kullanilmaz.

Olasi hata noktasi:
- UI'da `CREATED` beklemede olarak gorunur; backend'de `PENDING` yoktur.
- Gecersiz status gecisi backend tarafinda reddedilebilir.

MVP release blocker: Evet.

## 4. Admin

### 4.1 Kullanici Listeleme

Adimlar:
- Admin olarak login ol.
- Admin panel ekranini ac.

Beklenen sonuc:
- Kullanici listesi gorunur.
- Role badge, email ve aktiflik durumu gorunur.

Olasi hata noktasi:
- Admin role normalize edilmezse route guard login'e atabilir.
- Kullanici listesi bos ise empty state gorunmeli.

MVP release blocker: Evet.

### 4.2 Kullanici Olusturma

Adimlar:
- Admin panelde Yeni kullanici butonuna bas.
- Ad Soyad, email, sifre gir.
- Role secimini kontrollu butonlardan yap.
- Kullanici olustur butonuna bas.

Beklenen sonuc:
- Backend `POST /admin/users` basarili doner.
- Backend'e giden role degeri `CUSTOMER`, `RESTAURANT_OWNER` veya `ADMIN` olur.
- Kullanici listesine donunce yeni kullanici gorunur.

Olasi hata noktasi:
- Email zaten kayitli olabilir.
- Password validation backend tarafinda daha siki olabilir.
- Role label UI'da Turkce olsa da backend payload enum degeriyle gitmeli.

MVP release blocker: Evet.

### 4.3 Kullanici Aktif/Pasif Guncelleme

Adimlar:
- Admin panelde bir kullanicinin Aktif switch'ini degistir.

Beklenen sonuc:
- `PUT /admin/users/{id}/status` calisir.
- Liste refresh olur ve yeni active durumu gorunur.

Olasi hata noktasi:
- Switch degisikligi sirasinda loading feedback zayif olabilir.
- API hata donerse switch eski haline donmeyebilir.

MVP release blocker: Evet.

## MVP Release Blocker Ozeti

MVP cikisindan once mutlaka yesil olmasi gereken akışlar:

- Auth register, login, refresh token ve role-based redirect.
- Customer restoran listeleme, detay, kategori menu listesi, cart, checkout ve orders.
- Owner restaurant CRUD.
- Owner category CRUD.
- Owner menu CRUD.
- Owner restaurant orders listeleme ve status update.
- Admin user list ve user create.
- Admin role seciminin backend enum ile birebir uyumu.

Release icin kritik ama ikinci tur iyilestirme olarak ele alinabilecek riskler:

- Customer order detail'in gercek detail endpoint yerine ilk 100 siparis icinden bulunmasi.
- Owner menu filtering'in backend response'ta `restaurantId` olmadigi icin category map uzerinden yapilmasi.
- Admin active switch icin hata halinde rollback/feedback davranisinin zayif olmasi.
- Encoding bozukluklarinin eski dosyalarda tamamen temizlenmemis olmasi.
