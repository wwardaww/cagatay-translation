# Yeni Bir Tarihî Türk Yazı Dili Ekleme Kılavuzu (`ADDING-A-LANGUAGE.md`)

Bu kılavuz, `@cagatay-sama/translator` bileşenine **Türkçe → Osmanlıca (`tr-ota`)** veya **Türkçe → Göktürkçe (`tr-otk`)** gibi yeni bir dil çifti eklemek isteyen geliştiriciler ve Türkologlar için uçtan uca mimari yol haritasını sunar.

---

## Mimari Genel Bakış

Her dil çifti mevcut ortak `TranslationResult` sözleşmesini (`src/types.ts`) üretir. Bu sayede:
- Renk kodlu kaynak metin vurgulama (`sourceSpans`),
- Sağdan sola / soldan sağa hece eşleştirme (`syllablesRtl`, `syllablesLtr`),
- `Kelime kelime` biçimbirim kartları (`morphemes` — `root | tense | person | copula`),
- Sesli okuma (`onSpeak` / `speak.ts`) ve saf hedef-alfabe kopyalama

yeni dil çifti için **otomatik olarak çalışır**.

---

## Adım 1: Sıkıştırılmış Sözlük Hazırlama (`data/lexicon-<pairId>.min.json`)

Sözlük dosyaları `CompactLexicon` şemasına (`src/types.ts`) uymalıdır:

```ts
export interface CompactLexicon {
  v: 1;
  s: string[]; // Akademik kaynak ID listesi (bitmask için)
  e: Array<[
    string,          // Hedef dil akademik Latin transkripsiyonu
    string,          // Hedef alfabe yazımı (Arap-Fars, Orhun tamgaları vb.)
    LexiconPosCode,  // 'n' | 'v' | 'f' | 'i' | 'a' | 'd' | 'p' | 'e' | 'b' | 'u'
    string,          // Kısa Türkçe karşılık (<= 56 karakter)
    number           // Kaynak bitmaskesi
  ]>;
  i: Record<string, number[]>; // Küçük harfli kaynak dil anahtarı -> sıralı entry indeksleri
}
```

> **Bilimsel Kural:** Her sözlük verisi için `DATA-LICENSE.md` ve `README.md` içinde birincil akademik kaynak künyesi (ör. Osmanlıca için *Kāmûs-ı Türkî*, *Redhouse*, *Devellioğlu*; Göktürkçe için *Tekin 2003*, *Ergin*, *Clauson*, *Berta*) açıkça belgelenmelidir.

---

## Adım 2: Dil Çifti Motoru Oluşturma (`src/engine/pairs/<pairId>/`)

Önerilen dizin yapısı:

```text
src/engine/pairs/
├── tr-ota/                  # Türkçe -> Osmanlıca
│   ├── lexiconOverrides.ts  # Sık kullanılan Osmanlıca kalıplar & imlâ (آ، ط، ص، ك/ڭ)
│   ├── morphology.ts        # Oğuz ekleri (-yor -> یور, -dır -> در, Farsça izâfet -i)
│   └── translate.ts         # translateTurkishToOttoman(input, { lexicon }): TranslationResult
└── tr-otk/                  # Türkçe -> Göktürkçe (Eski Türkçe)
    ├── runes.ts             # Orhun Unicode bloğu (U+10C00–U+10C48) & kalın/ince tamga seçici
    ├── morphology.ts        # Eski Türkçe ekler (-mış, -dUk, -gA, -dA, -dAn, zamir n'si)
    └── translate.ts         # translateTurkishToOldTurkic(input, { lexicon }): TranslationResult
```

### Örnek 1: Osmanlıca (`tr-ota`) Farklılıkları
- **Ses & Ek Uyumu:** Çağataycadan farklı olarak Oğuz çekim ekleri korunur (`geldiñiz → كلديكز`, `nasıldır → نصلدر`), ancak klasik Osmanlı imlâsında kalın/ince `ت/ط`, `س/ص`, `ك/ق` ve sağır kef (`ك` / `ڭ`) kuralları uygulanır.
- **Arapça Yazı Köprüsü:** Mevcut `buildJoinedArabicSpans()` (`src/engine/arabicScript.ts`) Osmanlıca için doğrudan yeniden kullanılabilir.

### Örnek 2: Göktürkçe (`tr-otk`) Farklılıkları
- **Alfabe & Yön:** Orhun tamgaları sağdan sola (`dir="rtl"`) akar ve harfler birbirine bitişmez (ZWJ gerekmez).
- **Kalın / İnce Çift Tamgalar:** Her ünsüz, içinde bulunduğu hecenin ünlüsüne göre kalın (art damak) veya ince (ön damak) tamgayı seçer:
  - Örn. `b`: kalın `𐰉` (`U+10C09`) vs ince `𐰋` (`U+10C0B`)
  - Örn. `t`: kalın `𐱃` (`U+10C43`) vs ince `𐱅` (`U+10C45`)
  - Örn. `k`: kalın `𐰴` (`U+10C34`) vs ince `𐰚` (`U+10C1A`)
  - Sözcük ayırıcısı olarak iki nokta `⁚` (`U+205A`) kullanılır (`𐱅𐰇𐰼𐰰⁚𐰋𐰆𐰑𐰣` = *Türk budun*).

---

## Adım 3: Seslendirme Adaptörü (`src/speech/`)

Her yeni dil çifti için akademik Latin transkripsiyonunu Türkî telaffuza dönüştüren bir normalleştirici ekleyin ve `pickTurkicVoice()` üzerinden yalnızca Türkçe/Türkî sesleri kullanmaya devam edin.

---

## Adım 4: UI Dil Çifti Sekmesini Aktifleştirme (`src/CagatayTranslator.tsx`)

1. `types.ts` içine `LanguagePairId = 'tr-chg' | 'tr-ota' | 'tr-otk'` tipini ekleyin.
2. `CagatayTranslator.tsx` içindeki dil çifti sekmelerinden (`Türkçe → Osmanlıca` veya `Türkçe → Göktürkçe`) `disabled` özniteliğini ve `"Yakında"` rozetini kaldırın.
3. Seçili sekmeye göre ilgili `lexiconUrl` dosyasını tembel (lazy) yükleyip `translate()` işlevini yönlendirin; çıktı kabındaki `lang` özniteliğini (`lang="ota"`, `lang="otk"`) ve uygun web fontunu uygulayın.

---

## Adım 5: Zorunlu Testler (`tests/`)

Yeni dil çiftiniz için `tests/<pairId>.test.ts` dosyasında en az şunları doğrulayın:
1. 5+ gerçek Türkçe cümleyle uçtan uca çeviri ve biçimbirim (`root / tense / person / copula`) doğrulaması.
2. Özel isim (`Arda`, `İstanbul'da`) ve noktalama koruması.
3. `npx tsc --noEmit` (**0 hata**, **`0 any`**) ve `bun test` (**%100 geçer**).
