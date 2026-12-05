# Veri ve Dil Bilgisi Lisansı / Data & Linguistic Documentation License

**SPDX-License-Identifier:** `CC-BY-NC-SA-4.0`

## Kapsam / Scope

Bu lisans, depodaki aşağıdaki sözlük verileri ve dil bilgisi belgelerini kapsar:

- `data/lexicon-tr-chg.min.json` (Çağatay Türkçesi sözlüğü — 10.489 madde, 15.484 Türkçe arama anahtarı)
- `data/lexicon-tr-ota.min.json` (Osmanlı Türkçesi sözlüğü — 17.543 madde, 20.721 Türkçe arama anahtarı)
- `data/lexicon-tr-otk.min.json` (Göktürkçe / Eski Türkçe sözlüğü — 1.690 madde, 2.114 Türkçe arama anahtarı)
- `docs/guidelines.md`, `docs/guidelines-tr-ota.md`, `docs/guidelines-tr-otk.md` (Çağatayca, Osmanlıca ve Göktürkçe ses bilgisi, imlâ ve biçim bilgisi başvuru kılavuzları)
- *Not: Göktürkçe font dosyaları (`Noto Sans Old Turkic`, `Orkun`, `Kylych`) kendi orijinal **SIL Open Font License 1.1 (`OFL-1.1`)** lisanslarına tabidir.*

*(Yazılım kaynak kodu — `src/`, `tests/` — ayrı olarak `LICENSE` dosyasında yer alan **PolyForm Noncommercial License 1.0.0** kapsamında lisanslanmıştır.)*

---

## Lisans Koşulları / Terms (`CC BY-NC-SA 4.0`)

Bu veri seti ve dil bilgisi dokümantasyonu, **Creative Commons Atıf–GayriTicari–AynıLisanslaPaylaş 4.0 Uluslararası (CC BY-NC-SA 4.0)** lisansı ile sunulmaktadır.

Tam yasal metin: <https://creativecommons.org/licenses/by-nc-sa/4.0/legalcode>

### Yapabilecekleriniz / You Are Free To
- **Paylaşmak (Share):** Veriyi her ortamda ve biçimde kopyalayabilir, dağıtabilirsiniz.
- **Uyarlamak (Adapt):** Bilimsel araştırma, eğitim, doğal dil işleme ve açık kültür projeleri için karıştırabilir, dönüştürebilir ve üzerine yeni çalışmalar inşa edebilirsiniz.

### Zorunlu Koşullar / Under the Following Terms
1. **Atıf (Attribution — BY):**
   - Hem **Çağatay-Sama** projesine (`https://github.com/wwardaww/cagatay-translation`) hem de sözlüğün derlendiği **11 çağdaş Türkolog** ile **6 klasik Çağatay üstadına** (`README.md` içindeki tam kaynakça) açıkça atıf yapmalısınız.
2. **GayriTicari (NonCommercial — NC):**
   - Bu sözlük verilerini, çeviri tablolarını veya türev veri kümelerini **ticari amaçla** (ücretli API, kapalı kaynak ticari ürün, abonelik temelli çeviri hizmeti vb.) kullanamazsınız. Ticari lisans talepleri için depo üzerinden iletişime geçiniz.
3. **AynıLisanslaPaylaş (ShareAlike — SA):**
   - Veriyi değiştirir, genişletir veya üzerine yeni bir sözlük/derlem oluşturursanız, ortaya çıkan katkıyı da **CC BY-NC-SA 4.0** (veya uyumlu bir lisans) ile paylaşmalısınız.

---

## Üçüncü Taraf Akademik Haklar ve Anında Kaldırma Politikası / Third-Party Academic Rights & Immediate Takedown Notice

### Türkçe

1. **Yalnızca Ticari Olmayan Sözlük Dizini:** Bu depodaki `data/lexicon-tr-chg.min.json` dosyası, kesinlikle **ticari olmayan eğitim, araştırma ve kültürel miras koruma** amacıyla hazırlanmış yapılandırılmış bir sözlük dizinidir (yalnızca `kelime ↔ kısa anlam / karşılık` eşlemelerini içerir; hiçbir özgün PDF, paragraf, bilimsel yorum veya tam beyit metni bu depoda yeniden dağıtılmaz).
2. **Özgün Eser Hakları Yazarlarına Aittir:** Bu proje, kaynak gösterilen hiçbir üçüncü taraf akademik tez, makale veya kitap üzerinde mülkiyet ya da telif hakkı iddia etmez. Tüm özgün tezlerin, makalelerin ve yayımlanmış bilimsel çalışmaların telif hakları bütünüyle ilgili yazarlarına, danışmanlarına ve kurumlarına aittir.
3. **Kaynak Bazlı İzlenebilirlik ve Anında Kaldırma:** `data/lexicon-tr-chg.min.json` içindeki her madde, ait olduğu kaynak eseri gösteren bitmaske (`s` tablosu / `source_id`) ile etiketlenmiştir. Herhangi bir yazar, tez danışmanı veya hak sahibi, kendi eserinden derlenen kayıtların düzeltilmesini veya kaldırılmasını talep ederse <https://github.com/wwardaww/cagatay-translation/issues> üzerinden bildirimde bulunabilir; ilgili kayıtlar en kısa sürede ve **derhâl** güncellenecek ya da depodan tamamen kaldırılacaktır.

### English

1. **Strictly Non-Commercial Lexical Index Only:** The `data/lexicon-tr-chg.min.json` file in this repository is a strictly **non-commercial educational and research lexical index** containing structured `word ↔ short gloss` tuples only. No raw PDFs, scholarly prose paragraphs, or full literary couplet texts are redistributed in this repository.
2. **No Ownership Claim Over Third-Party Works:** This project claims no ownership or copyright over any third-party scholarly thesis, article, or publication cited in the attribution list. All copyrights to the original theses, papers, and editions remain strictly with their respective authors, advisors, and institutions.
3. **Per-Source Traceability & Immediate Takedown:** Every record in `data/lexicon-tr-chg.min.json` is tagged by a `source_id` bitmask (`s` lookup table). If any author, advisor, or rights holder requests modification or removal of records originating from their work, please open an issue at <https://github.com/wwardaww/cagatay-translation/issues>, and the corresponding records will be updated or removed immediately.
