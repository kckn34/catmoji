# Catmoji

Catmoji bağımsız, ücretsiz, kâr amacı gütmeyen ve açık kaynak kodlu bir hobi projesidir. Tarayıcıda profil resmi ve çıkartma hazırlayabilirsin. Üyelik veya ödeme gerekmez. Twitter (X), Outfit7, Talking Tom & Friends, WhatsApp, Popeyes, kulüpler veya diğer markalarla resmî bağlantısı ya da sponsorluk ilişkisi yoktur.

## Uygulamayı aç

[Catmoji’yi Vercel’de aç](https://catmoji-tr.vercel.app/) veya [Cloudflare Pages adresini kullan](https://catmoji.pages.dev/). Bazı ağlarda `pages.dev` adreslerine erişim kısıtlı olabilir. İki adreste aynı düzenleyici vardır. Favorilerini görmek için onları kaydettiğin adresi ve tarayıcıyı kullan.

Çevrimdışı kullanım için [GitHub sürümlerinden](https://github.com/kckn34/catmoji/releases/latest) `catmoji.html` dosyasını indirip yerel olarak açabilirsin. Çevrimdışı kopya otomatik güncellenmez. Sürüm değiştirmeden önce önemli tasarımlarını indir.

## Hızlı başlangıç

Git ve Node.js 22 veya 24 ile aşağıdaki komutları çalıştır. Derleme ve yerel önizleme için paket kurulumu veya gizli değişken gerekmez.

```sh
git clone https://github.com/kckn34/catmoji.git
cd catmoji
node build.mjs
node preview.cjs
```

[Yerel önizlemeyi aç](http://127.0.0.1:4175/). Değişiklikten sonra derlemeyi ve önizleme sunucusunu yeniden başlat. Çevrimdışı kullanım için üretilen `index.html` dosyasını tarayıcıda doğrudan açabilirsin. HTTP güvenlik başlıkları yalnızca sunucu üzerinden uygulanır.

## Kullanım

- Tom, Angela veya İkisi seçeneklerinden birini seç. İkili görünümde Kıyafet ve Aksesuar sekmelerindeki Tom ve Angela düğmeleri düzenlenecek karakteri belirler.
- Kıyafet altında Tümü menüsünden Formalar’ı seç. Yalovaspor ve Aydınspor burada ilk sayfada yer alıyor. 18 Süper Lig takımıyla birlikte toplam 20 arma var. Formalar kulüp renkleriyle hazırlanmış sponsorsuz yorumlar.
- Aksesuar altında Şapkalar menüsünden Gözlükler veya Yiyecekler’e geç. Her gruptan bir seçim yapabilirsin. İkili görünümde yavru kediler de eklenebilir.
- Kıyafet sekmesinde karakter adının yanındaki Göbekli menüsünden Normal görünümü seçebilirsin. Normal görünümde Tom’un lacivert, Angela’nın pembe şortu üst kıyafetten bağımsız olarak sabit kalır. Her karakterin görünümü ayrı kaydedilir. Önceki favoriler Göbekli olarak açılır.
- Saç altında Angela için kısa ve uzun kahküllü saç dahil beş model ve sekiz renk var. Arka plan için beş sahne, düz renk, şeffaflık ve kareye kırpılan kişisel fotoğraf seçenekleri mevcut.
- İndir düğmesi 256, 512, 1024 ve 2048 piksel kare çıktı verir. Şeffaf zemin için PNG veya WebP seç. JPEG yalnızca opak sahnelerde sunulur. Büyük boyutlar kaynak çizimlerin ayrıntısını artırmaz.
- WhatsApp Sticker seçili arka planı korur. İstersen yalnızca bu çıktı için “Arka planı kaldır”ı işaretle. Görseli kaydedip WhatsApp’ta bir sohbet aç. Çıkartmalar → Oluştur üzerinden görseli seç ve gönder. Arka planı korumak için WhatsApp’ın önizlemesinde tam görseli seç. [WhatsApp çıkartma rehberi](https://faq.whatsapp.com/1056840314992666/?cms_platform=android)
- İndir → Sticker (WebP) seçeneği 512 × 512 piksel, 100 KB altı çıktı verir. Şeffaf bir dosya istiyorsan önce Arka plan → Şeffaf’ı seç. Catmoji doğrudan paket yüklemez.
- Favoriler tarayıcının yerel depolamasında kalır. Dosyayı taşırsan veya tarayıcı verilerini silersen eski favorilerine erişemeyebilirsin. Önemli görselleri ayrıca indir.

## Geliştirme ve test

- `src/editor.html` ve `src/style.css` arayüzü içerir. `?` kullanım rehberini, `!` proje bilgilerini açar. İki pencerede aynı Türkçe veya İngilizce seçimi kullanılır.
- `src/app.js` editörü, `src/validation.js` yerel fotoğraf ve favori kontrollerini, `src/render.js`, `src/items.js`, `src/shirt.js` ve `src/icons.js` çizimi yönetir.
- `build.mjs` görselleri, yazı tipini, stilleri ve kodu tek HTML belgesine gömer. `src/headers.txt` içindeki CSP özetlerini her derlemede yeniden hesaplar. Derlenmiş dosyaları elle değiştirme.
- İsteğe bağlı yerel testler için Playwright 1.62.1 ve Sharp 0.35.5 kullandık. Bunlar üretime dahil edilmez. Test çalıştırmak isteyenler npm bulunan bir ortamda `npm install --no-save --package-lock=false playwright@1.62.1 sharp@0.35.5` çalıştırabilir. Ardından `node qa.cjs` yüklü Edge ile geçici bir profilde test yapar.
- Chrome için `BROWSER_CHANNEL=chrome`, kısa Firefox ve WebKit kontrolleri için `BROWSER_CHANNEL=firefox` veya `BROWSER_CHANNEL=webkit` ortam değişkenini ayarla. Son iki motoru gerekirse `npx playwright install firefox webkit` ile kur. `OFFLINE=1` çevrimdışı kopyayı sınar. Örnek çıktılar `qa/` içine gider.
- [Gizlilik](PRIVACY.md) ve [güvenlik bildirimi](SECURITY.md) belgelerini incele.

## Cloudflare Pages Free

1. Workers & Pages altında bir **Pages** projesi oluştur. GitHub bağlantısında yalnızca bu depoya erişim ver. Üretim dalı olarak `main`, ön ayar olarak None seç.
2. Kök dizini depoda bırak. Derleme komutunu `node build.mjs`, yayın dizinini `dist` olarak ayarla. Ortam anahtarı gerekmez. Yalnızca `index.html`, `404.html` ve başlık yapılandırması üretilecek.
3. Üretim dalında otomatik dağıtımı açık, önizleme dallarını None olarak ayarla. Ücretsiz `pages.dev` adresini kullan. Functions, Workers kodu, analiz, ücretli paket, özel alan adı veya GitHub Actions gerekmez.
4. HTTPS üzerinden açılmayı, CSP başlığını, indirmeyi ve bulunamayan bir sayfayı kontrol et. Cloudflare tarafında HTML veya betik içeriğini değiştiren optimizasyonlar ekleme.

Statik istekler [Pages fiyatlandırmasına](https://developers.cloudflare.com/pages/functions/pricing/) göre ücretsiz ve sınırsızdır. Free planda hesap başına ayda 500 derleme, aynı anda bir derleme, derleme başına 20 dakika, site başına 20.000 dosya ve dosya başına 25 MiB [sınırı](https://developers.cloudflare.com/pages/platform/limits/) vardır. Derleme kotası ziyaretçi kotası değildir. Yeni derleme engellenirse Pages panelinden durumu kontrol et ve kotanın yenilenmesini bekle. Uygulama ücretli plana geçiş yapmaz. Sağlayıcının kesinti veya kota sayfalarını editör denetleyemez.

## Vercel Hobby

GitHub projesini kişisel Hobby hesabına aktarırken yalnızca Catmoji deposunu seç. Framework Preset olarak Other kullan. Kök dizini değiştirme. Derleme ve kurulum ayarlarını `vercel.json` belirler. Projenin üretim dalı `main` olmalı. Diğer dallarda otomatik dağıtım kapalıdır. Kendi kopyanı yayımlarken `build.mjs` içindeki `Access-Control-Allow-Origin` değerini kendi HTTPS adresinle değiştir.

`node build.mjs --vercel` Cloudflare çıktısına ek olarak [Vercel Build Output API](https://vercel.com/docs/build-output-api/v3) için `.vercel/output` oluşturur. İki HTML dosyasını ve aynı içerik güvenliği politikasını kullanır. Sunucu fonksiyonu, veri tabanı ve ücretli hizmet gerekmez. [Hobby kullanım sınırlarına](https://vercel.com/docs/plans/hobby) ulaşıldığında ilgili hizmet geçici olarak durabilir.

## Güncelleme ve geri dönüş

Değişikliği yerelde derle ve test et. Yayına girecek dosyaları `git diff --cached` ile incele. İncelenmiş değişiklikleri `main` dalına gönderdiğinde [Pages Git entegrasyonu](https://developers.cloudflare.com/pages/configuration/git-integration/github-integration/) bağlıysa otomatik derleme başlar. Derleme durumunu Deployments ekranında kontrol et.

Acil geri dönüş için Deployments altında saklanan başarılı bir üretim sürümünde [Rollback to this deployment](https://developers.cloudflare.com/pages/configuration/rollbacks/) seç. Bu işlem Git geçmişini değiştirmez. Kalıcı düzeltme için `git revert <commit>` ile değişikliği geri al, tekrar test et ve `git push origin main` çalıştır.

## Kaynaklar

[TFF 2026–27 takımları](https://www.tff.org/default.aspx?pageID=198) ve [Transfermarkt listesi](https://www.transfermarkt.com.tr/super-lig/startseite/wettbewerb/TR1/saison_id/2026) esas alındı. Ek olarak [Yalovaspor](https://www.transfermarkt.com.tr/yalovaspor/startseite/verein/9935) ve [Aydınspor](https://www.transfermarkt.com.tr/aydinspor/startseite/verein/45468) eklendi. Armalar Transfermarkt sunucusundaki kulüp görsellerinden alındı ve `assets/teams/` içinde kulüp kimliğiyle saklandı. [Nunito yazı tipi](https://github.com/google/fonts/tree/main/ofl/nunito) lisansı `assets/OFL.txt` içinde ve HTML’ye gömülü.

## Lisans ve haklar

Yalnızca özgün Catmoji yazılım kodu [MIT lisanslıdır](LICENSE). Görseller, gömülü çizimler, karakterler, markalar, armalar ve yazı tipi bu kapsamın dışındadır. Nunito [SIL Open Font License 1.1](assets/OFL.txt) kapsamında dağıtılır.

Karakter, sahne ve aksesuar görselleri üretken görsel araçlarıyla hazırlanmıştır. Üçüncü taraflara ait unsurların hakları ilgili sahiplerine aittir. Bu depo, ilgili markalardan veya kulüplerden izin alındığı anlamına gelmez. Açık kullanım ve yeniden dağıtım izinleri doğrulanmamıştır.

Hak sahipleri içeriği ve yetkilerini belirten bir açıklamayla [telif hakkı bildirimi](mailto:kckn34@gmail.com) gönderebilir. Bildirimler incelenir ve gerektiğinde içerik güncellenir veya kaldırılır.
