# Güvenlik politikası

Güvenlik düzeltmeleri `main` dalındaki güncel sürüme uygulanır.

## Özel bildirim

[GitHub üzerinden özel bir güvenlik bildirimi aç](https://github.com/kckn34/catmoji/security/advisories/new). Etkilenen sürümü, tarayıcını, beklenen ve gerçekleşen davranışı, etkiyi ve kendi yerel kopyanda sorunu nasıl gözlemlediğini belirt. Açık bir Issue veya PR içinde güvenlik ayrıntılarını paylaşma. Kişisel fotoğraf, erişim anahtarı, çerez veya gerçek kullanıcı bilgisi gönderme.

Yalnızca kendi cihazında ve kendi verilerinle doğrulama yap. Canlı siteye yük testi uygulama. Üçüncü taraf servisler bu projenin kapsamı dışındadır.

## Yayın kontrolü

- Değişiklikleri, dosya listesini ve Git geçmişini gizli bilgi ve kişisel veri bakımından incele. Derlemeye gizli değişken ekleme.
- `node build.mjs --vercel` komutunu çalıştır. Cloudflare için `dist` içinde yalnızca iki HTML belgesi ve üretilmiş `_headers` bulunmalı. Vercel için `.vercel/output` içinde yalnızca `config.json` ve iki HTML belgesini içeren `static` dizini bulunmalı. HTML'yi dağıtım sırasında değiştiren araçlar CSP doğrulamasını bozabilir.
- README'deki testleri çalıştır. Ağ isteklerini, içerik güvenliği politikasını ve favorilerin geri yüklenmesini doğrula. Kritik veya yüksek risk açıkken yayınlama.
- Erişimi yalnızca gereken depoyla sınırla. Üretimde GitHub Actions, harici betik, Pages Functions, veri tabanı ve ücretli ek hizmet gerekmez.
- Yayın sonrasında HTTPS, yanıt başlıkları, 404 davranışı ve örnek indirmeyi tekrar kontrol et. Sorun çıkarsa README'deki geri alma adımlarını uygula.
