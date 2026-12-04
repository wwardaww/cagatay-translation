# Katkı Rehberi / Contributing to `@cagatay-sama/translator`

Çağatay Türkçesi ve tarihî Türk yazı dillerinin dijital yaşatılmasına katkı sunmak istediğiniz için teşekkürler! (*Thank you for helping preserve Classical Chagatai and historical Turkic languages through open-source software!*)

---

## 1. Geliştirme Ortamını Kurma / Local Setup

```bash
# 1. Depoyu fork'layın ve klonlayın
git clone https://github.com/<kullanici-adiniz>/cagatay-translation.git
cd cagatay-translation

# 2. Bağımlılıkları kurun (React 18+ peer deps test/typecheck için)
bun install   # veya npm install

# 3. TypeScript tip denetimi ve birim testlerini çalıştırın
npx tsc --noEmit
bun test
```

---

## 2. Sözlük Maddesi Katkısı / Contributing Lexicon Entries

Sözlük kalitesi bu projenin temel direğidir. **Tahmin veya uydurma Çağatayca madde kesinlikle kabul edilmez.**

Yeni bir madde eklerken veya mevcut bir maddeyi düzeltirken PR açıklamanızda şu bilgileri belirtin:
1. **Birincil Türkoloji Kaynağı:** Eser adı, yazar ve sayfa numarası (ör. *Rahimi 2016 s. 412*, *Eckmann 1988 s. 228*, *Bodrogligeti*, *Abuşka*, *Senglâh*, *Bedâyiü'l-Lügat*, *Şeyh Süleyman Efendi*).
2. **Akademik Latin Transkripsiyon:** `docs/guidelines.md` §2.1 standardına uyun (`ḳ/q`, `ġ`, `ḫ`, `ñ`, `ė`, uzun ünlüler `ā/ī/ū`).
3. **Doğrulanmış Arap-Fars İmlâsı:** Bitişmeyen harfler (`ا د ذ ر ز ژ و ە`) ve Çağatayca 5 özel harf (`پ چ ژ گ ڭ/نگ`) imlâsını koruyun.
4. **Örnek Test:** Yeni maddeyi doğrulayan en az bir `bun test` senaryosu ekleyin.

---

## 3. Biçimbirim (Morfoloji), Özel İsim ve Seslendirme Katkıları

- **Morfoloji & Çeviri Kuralları (`src/engine/`):** Değişiklik yapmadan önce [`docs/guidelines.md`](./docs/guidelines.md) dosyasını okuyun. Her yeni kural veya hata düzeltmesi için `tests/translator.test.ts` içine gerileme (regression) testi ekleyin.
- **Özel İsim İstisnaları (`morphology.ts`):** `UNAMBIGUOUS_PROPER_NAMES` listesine yalnızca gündelik yaygın Türkçe isimle çakışmayan özel adlar eklenir (`deniz`, `gül`, `kaya`, `aslan` gibi ortak adlar bu listeye eklenmez).
- **Sesli Dinleme (`src/speech/speak.ts`):** Türkçe / kardeş Türk dilleri ses önceliğini (`pickTurkicVoice`) bozmayın; İngilizce sese sessiz geri dönüş (fallback) yapmayın.

---

## 4. Yeni Dil Çifti Önerme / Adding a New Historical Language Pair

Osmanlıca (`tr → ota`), Göktürkçe (`tr → otk`) veya başka bir tarihî Türk dili eklemek için adım adım mimari kılavuzu izleyin:
👉 **[`docs/ADDING-A-LANGUAGE.md`](./docs/ADDING-A-LANGUAGE.md)**

---

## 5. Kod Standartları / Code Standards

- **Katı TypeScript:** `strict: true`, **`0 any`**, sıfır kullanılmayan değişken.
- **Saf & Deterministik Fonksiyonlar:** Çeviri motoru (`src/engine/`) DOM'a bağlı olmamalı, Node/Bun ortamında doğrudan test edilebilmelidir.
- **İzole CSS:** Tüm stil sınıfları `.cs-tr-*` önekini kullanır; harici CSS çerçevesi (Tailwind vb.) gerektirmez.
- **PR Öncesi Zorunlu Kapılar:**
  - `npx tsc --noEmit` → **0 hata**
  - `bun test` → **%100 geçer**

---

## 6. Katılımcı Lisans Anlaşması / Contributor License Note

Bu depoya Pull Request göndererek katkılarınızın:
- Yazılım kodu için **[PolyForm Noncommercial License 1.0.0](./LICENSE)** (`PolyForm-Noncommercial-1.0.0`),
- Sözlük verisi ve dil bilgisi belgeleri için **[CC BY-NC-SA 4.0](./DATA-LICENSE.md)**

koşulları altında yayımlanmasını kabul etmiş olursunuz.
