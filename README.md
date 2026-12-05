<p align="center">
  <img src="./assets/logo.png" width="128" alt="Çağatay-Sama" />
</p>

<h1 align="center">Çağatay-Sama · Türkçe → Çağatayca Çeviri Motoru</h1>

<p align="center">
  <strong>Modern Türkiye Türkçesi → Klasik Çağatay Türkçesi (Arap-Fars Alfabesi + Akademik Latin Okunuş + Biçimbirim Çözümleme)</strong><br/>
  <em>Open-source, 100% client-side Modern Turkish → Classical Chagatai Turkic (`tr → chg`) morphological translation engine, 10,489-entry scholarly lexicon, and drop-in React component.</em>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/License-PolyForm%20NC%201.0.0-0e1e2e?style=for-the-badge" alt="License: PolyForm NC 1.0.0" />
  <img src="https://img.shields.io/badge/Data-CC%20BY--NC--SA%204.0-ffc94d?style=for-the-badge" alt="Data: CC BY-NC-SA 4.0" />
  <img src="https://img.shields.io/badge/Lexicon-10%2C489%20Entries-0b9396?style=for-the-badge" alt="Lexicon: 10,489 Entries" />
  <img src="https://img.shields.io/badge/TypeScript-Strict%20(0%20any)-3178c6?style=for-the-badge" alt="TypeScript Strict" />
  <img src="https://img.shields.io/badge/Runtime-Zero%20Backend-2f7a4b?style=for-the-badge" alt="Zero Backend" />
  <a href="https://github.com/sponsors/wwardaww"><img src="https://img.shields.io/badge/Sponsor-wwardaww-ea4aaa?style=for-the-badge&logo=githubsponsors&logoColor=white" alt="Sponsor on GitHub" /></a>
</p>

<p align="center">
  <img src="./assets/demo.gif" width="880" alt="Türkçe → Çağatayca canlı çeviri, renkli biçimbirim çözümleme, Heceleri sırala ve Kelime kelime kartları" />
</p>

---

## Öne Çıkan Özellikler / Key Features

- **%100 İstemci Taraflı & Anlık (Zero Backend):** Sunucu veya API anahtarı olmadan tarayıcıda milisaniyeler içinde çalışır; yalnızca `react` ve `react-dom` peer dependency gerektirir (`onnxruntime-web` sesli okuma için isteğe bağlıdır).
- **10.489 Maddelik Akademik Sözlük (`15.484` Türkçe Anahtar, `6.816` Doğrulanmış Arap-Fars Yazım):** 11 doğrulanmış çağdaş Türkoloji kaynağından derlenmiş, `~300 KB gzip` boyutunda sıkıştırılmış istemci sözlüğü (`data/lexicon-tr-chg.min.json`).
- **Renk Kodlu Biçimbirim (Morpheme) Çözümleme:**
  - `Kök` (`root`), `Zaman eki` (`tense`), `Kişi / İyelik / Hâl / Çoğul eki` (`person`) ve `Bildirme eki` (`copula`) hem Türkçe kaynak metinde hem de ZWJ korumalı Arap-Fars Çağatayca çıktıda eşzamanlı renklendirilir.
  - **Heceleri Sırala (`RTL / LTR` Ruby):** Arap harfli sözcüklerin üzerine sağdan sola hizalı hece okunuşu (`ñiz·di·kel`, `şı·yax`, `ñiz·li·hâ`, `dür·çük·ne`) ekler.
  - **Kelime Kelime Çözümleme Kartları:** Her sözcüğün kök ve eklerini sağdan sola akışta Arap harfli, Latin transkripsiyonlu ve Türkçe açıklamalı kutularla gösterir.
  - **Özel İsim & Ünsüz Yumuşaması Koruması:** Kesme işaretli (`Arda'ya → Ardaġa / آرداغا`, `İstanbul'da → İstanbulda / استانبولدا`) ve büyük harfli özel adları korur; ünsüz yumuşaması geçiren Türkçe kökleri (`tacım → taç + -ım → tācım / تاجیم`, `kitabını → kitāb`) geri çözümler.
- **Tarayıcı İçi Çevrimdışı Türk Lehçeleri Sesli Okuma (5 Lehçe + Bayrak Seçici):**
  - **Özbekçe** *(varsayılan)*, **Azerbaycanca**, **Tahmazca**, **Kırım Tatarcası** ve **Uygurca** ses paketleri her birinin kendi vektör bayrağıyla kompakt `[ 🔊 | 🇺🇿 ▾ ]` seçicisinde sunulur.
  - Her lehçe için Çağatayca çıktıyı ilgili lehçenin ses/yazım sistemine dönüştüren fonetik adaptörler dahildir.
  - İlk kullanımda kullanıcıya seçilen ses paketinin boyutunu (`~109 MB`, kayıpsız FP32) ve bilgisayara herhangi bir dosya indirilmeden yalnızca tarayıcı önbelleğinde (`Cache API`) çevrimdışı çalışacağını bildiren onay penceresi açılır; indirildikten sonra sunucusuz ve internetsiz okuma yapar.
  - İsteğe bağlı `onSpeak` kancasıyla haricî TTS motorlarına da bağlanabilir.

---

## Hızlı Başlangıç / Quick Start

### 1. Hazır React Bileşeni (`<CagatayTranslator />`)

`data/lexicon-tr-chg.min.json` dosyasını uygulamanızın statik `public/data/` dizinine kopyalayın ve bileşeni ekleyin:

```tsx
import { CagatayTranslator } from '@cagatay-sama/translator';

export function TranslatorPage() {
  return (
    <CagatayTranslator
      initialText="Hoş geldiniz, hâliniz nasıldır?"
      lexiconUrl="/data/lexicon-tr-chg.min.json"
    />
  );
}
```

### 2. Saf TypeScript Motoru (Headless Usage)

```ts
import {
  loadCompactLexicon,
  translateTurkishToChagatai,
} from '@cagatay-sama/translator';

const lexicon = await loadCompactLexicon('/data/lexicon-tr-chg.min.json');
const result = translateTurkishToChagatai('Azra hatun baş tacım', { lexicon });

console.log(result.fullLatin);  // "Azra ḫātūn baş tācım"
console.log(result.fullArabic); // "آزرا خاتون باش تاجیم"
console.log(result.words[3].morphemes);
// [
//   { arabic: "تاج", latin: "tāc", label: "taç", role: "root" },
//   { arabic: "یم",  latin: "-ım", label: "benim", role: "person" }
// ]
```

### 3. Tarayıcı İçi Çevrimdışı Sesli Okuma (İsteğe Bağlı / Optional Browser TTS)

Yerleşik çevrimdışı Türk lehçesi sesli okuma özelliğini etkinleştirmek için isteğe bağlı `onnxruntime-web` paketini kurun:

```bash
npm install onnxruntime-web
```

Ardından `onnxruntime-web/dist/ort-wasm-simd-threaded.wasm` dosyasını `public/ort/` altına ve dışa aktardığınız VITS ONNX ses paketlerini `public/models/tts/<voiceId>/{model.onnx,vocab.json}` yapısında barındırın *(büyük ikili model ağırlıkları bu repoya dahil edilmez)*:

| `voiceId` | Lehçe | Kaynak VITS Modeli |
| :---: | :--- | :--- |
| `uzb` *(varsayılan)* | **Özbekçe** | `facebook/mms-tts-uzb-script_cyrillic` |
| `azj` | **Azerbaycanca** | `facebook/mms-tts-azj-script_latin` |
| `tahmaz` | **Tahmazca** | `tahmaz/mms-tts-azerbaijani-finetuned` |
| `crh` | **Kırım Tatarcası** | `facebook/mms-tts-crh` |
| `uig` | **Uygurca** | `facebook/mms-tts-uig-script_arabic` |

```tsx
<CagatayTranslator
  lexiconUrl="/data/lexicon-tr-chg.min.json"
  ttsModelBaseUrl="/models/tts"
  ortWasmPath="/ort/"
  defaultTtsVoice="uzb"
/>
```

> **Vite Notu:** `vite.config.ts` dosyanıza `optimizeDeps: { exclude: ['onnxruntime-web'] }` eklemeniz önerilir.

### 4. Özel TTS Kancası (`onSpeak`)

```tsx
<CagatayTranslator
  onSpeak={async ({ latin, speechText, arabic }) => {
    console.log('Custom TTS:', { latin, speechText, arabic });
  }}
/>
```

---

## Yol Haritası / Roadmap

| Dil Çifti | Durum | Açıklama |
| :--- | :---: | :--- |
| **Türkçe → Çağatayca (`tr → chg`)** | **Hazır** | 10.489 madde, Karluk ses/biçim kuralları, renkli ek çözümleme |
| **Türkçe → Osmanlıca (`tr → ota`)** | Yakında | Oğuz imlâsı, Farsça/Arapça terkipler, sağır kef (`ك / ڭ`) |
| **Türkçe → Göktürkçe (`tr → otk`)** | Yakında | Orhun tamgaları (`U+10C00–U+10C48`), kalın/ince damga uyumu |

Yeni bir tarihî Türk yazı dili eklemek ister misiniz? Adım adım teknik kılavuz: **[`docs/ADDING-A-LANGUAGE.md`](./docs/ADDING-A-LANGUAGE.md)**

---

## Belgeler & Katkı / Documentation & Contributing

- **[`docs/guidelines.md`](./docs/guidelines.md)** — Kapsamlı Çağatay Türkçesi ses bilgisi, imlâ, biçim bilgisi ve çeviri kuralları (7 bölüm)
- **[`docs/ADDING-A-LANGUAGE.md`](./docs/ADDING-A-LANGUAGE.md)** — Osmanlıca, Göktürkçe vb. yeni dil çifti ekleme mimari rehberi
- **[`CONTRIBUTING.md`](./CONTRIBUTING.md)** — Katkı rehberi, sözlük maddesi doğrulama standartları ve test komutları
- **[`AGENTS.md`](./AGENTS.md)** — AI kodlama ajanları (Claude, Gemini, Codex, Cursor) için katı mühendislik ve Türkoloji kuralları
- **[`LICENSE`](./LICENSE)** — Yazılım kodu lisansı (`PolyForm-Noncommercial-1.0.0`)
- **[`DATA-LICENSE.md`](./DATA-LICENSE.md)** — Sözlük ve dil bilgisi verisi lisansı (`CC BY-NC-SA 4.0`)

---

## Emeği Geçen Türkologlara ve Klasik Üstatlara Saygı / Scholarly Attribution

Bu sözlük ve çeviri motoru, yüzyıllar boyunca Çağatay Türkçesini yaşatan klasik sözlükçü ve edîplerin mirası ile bu mirası modern Türkoloji yöntemleriyle gün yüzüne çıkaran **11 değerli çağdaş Türkoloğun** emeği sayesinde oluşturulabilmiştir.

### Çağdaş Türkologlar ve Birincil Akademik Kaynaklar (11 Eser)

| # | Yazar(lar) & Çevirmen | Tez Danışmanı | Eser Adı | Kurum / Dergi & Yıl | Erişim / DOI |
| :-: | :--- | :--- | :--- | :--- | :--- |
| 1 | **Dr. Farhad Rahimi** | Prof. Dr. Ahmet Bican Ercilasun | *Fethali Kaçar'ın Çağatay Türkçesi Sözlüğü (Lugat-ı Etrâkiyye)* | Gazi Üniversitesi SBE (Doktora Tezi), Haziran 2016 | [AVESİS](https://avesis.hacibayram.edu.tr/yonetilen-tez/ffbaa224-df34-4cbc-834f-81b61674538b/fethali-kacarin-cagatay-turkcesi-sozlugu) · [Google Scholar](https://scholar.google.com/citations?view_op=view_citation&hl=tr&user=eaQOK8kAAAAJ&citation_for_view=eaQOK8kAAAAJ:kVjdVfd2voEC) |
| 2 | **Abdul Khalil Ahmad Oughli** | Doç. Dr. Turgut Koçoğlu | *Bedayi‘ü’l-Lugat’ta Geçen Çağatay Türkçesi Kelimeler ve Örnek Beyitlerin İncelenmesi (Transkripsiyon-Çeviri)* | Erciyes Üniversitesi SBE (Yüksek Lisans Tezi), Temmuz 2020 | [Erciyes AVESİS](https://avesis.erciyes.edu.tr/file?id=cdf5136b-226c-442d-9b7e-3bff28027cef) |
| 3 | **Ayşenur Akgül** | Doç. Dr. Nursel Dinler | *Fethali Kaçar’ın Lugat-ı Etrâkiyye Adlı Çağatay Türkçesi Sözlüğü’ndeki Fiillerin Tematik Tasnifi* | Trakya Üniversitesi SBE (Yüksek Lisans Tezi), 2024 | [Trakya AVESİS](https://avesis.trakya.edu.tr/file?id=0bb58aed-bff4-4a8b-8059-dd9d0b0a1cde) |
| 4 | **Doç. Dr. Fatih Numan Küçükballı** (Selçuk Ü.) & **Doç. Dr. Muhsin Uygun** (Necmettin Erbakan Ü.) | — | *Ferheng-i Şu‘ûrî’de Yer Alan Çağatay Türkçesine Ait Söz Varlığı -İsimler-* | *Korkut Ata Türkiyat Araştırmaları Dergisi*, Sayı 15 (Nisan 2024), s. 640–672 | DOI: `10.51531/korkutataturkiyat.1441876` · [DergiPark](https://dergipark.org.tr/tr/download/article-file/3749487) |
| 5 | **Doç. Dr. Sevda Kaman** *(yayım tarihinde Dr. Öğr. Üyesi, Bartın Üniversitesi)* | — | *Şeyh Süleyman Efendi ve “Lugat-i Çağatay ve Türkî-i Osmânî”ye Tanık Olarak Katkıları* | *RumeliDE Dil ve Edebiyat Araştırmaları Dergisi*, Sayı 16 (Eylül 2019), s. 69–97 | DOI: `10.29000/rumelide.616886` · [Google Scholar](https://scholar.google.com/citations?view_op=view_citation&hl=tr&user=O1NDx9IAAAAJ&citation_for_view=O1NDx9IAAAAJ:YOwf2qJgpHMC) |
| 6 | **Nadim Gök** (Ankara Hacı Bayram Veli Ü.) | — | *Ferağî’nin Çağatay Türkçesi Sözlüğü* *(Dr. Farhad Rahimi'nin 2021 TDK neşri değerlendirmesi)* | *Gazi Türkiyat*, Güz 2021, Sayı 29, s. 269–279 | DOI: `10.34189/gtd.29.014` · [DergiPark](https://dergipark.org.tr/tr/download/article-file/2183162) |
| 7 | **Dr. Aynur Turgut** | Prof. Dr. M. Metin Karaörs | *Çağatay Türkçesinde Fiil* | Erciyes Üniversitesi SBE (Doktora Tezi), Nisan 2010 | [Erciyes AVESİS](https://avesis.erciyes.edu.tr/file?id=4b2dc1d7-8725-4e2d-b88c-e2f0544e4439) |
| 8 | **Dr. Filiz Meltem Erdem Uçar** | Prof. Dr. Çetin Pekacar | *Çağatay Türkçesinde İsim* | Erciyes Üniversitesi SBE (Doktora Tezi), Temmuz 2011 | [Erciyes AVESİS](https://avesis.erciyes.edu.tr/file?id=c6b76b2e-1fda-4973-89b6-659ff6fc7c9d) |
| 9 | **Prof. Dr. János Eckmann** · Çev. ve Yay. Haz.: **Prof. Dr. Mehmet Akalın** | — | *Çağatayca* (*Tarihî Türk Şiveleri* içinde, s. 211–245; özgün: *Das Tschagataische*, *PhTF* I, 1959) | Türk Kültürünü Araştırma Enstitüsü (TKAE) Yayınları, Ankara, 2. b., 1988 | TKAE Yayınları |
| 10 | **Dr. Öğr. Üyesi Sevim Erdem Yıldız** (Munzur Üniversitesi) | — | *Çağatay Türkçesinde /-GAy/ Gelecek Zaman Ekinin Sıfat-fiil Görevinde Kullanımı Üzerine* | *Korkut Ata Türkiyat Araştırmaları Dergisi*, Sayı 15 (Nisan 2024), s. 711–726 | DOI: `10.51531/korkutataturkiyat.1429236` · [DergiPark](https://dergipark.org.tr/tr/download/article-file/3697318) |
| 11 | **Prof. Dr. Nesrin Bayraktar** (Hacettepe Üniversitesi) | — | *Çağatay Türkçesinde Eski Uygur Türkçesi Temelli Özellikler* | *Türkbilig*, 2023/46, s. 277–283 | DOI: `turkbilig.1409720` · [DergiPark](https://dergipark.org.tr/tr/download/article-file/3619588) |

### Klasik Çağatay Sözlükçülüğünün ve Edebiyatının Büyük Üstatları (6 Üstat)

- **Emîr Nizâmüddîn Ali Şîr Nevâî (1441–1501):** Klasik Çağatay Türkçesinin kurucu büyük şairi ve dil savunucusu (*Dört Dîvân*, *Hamse*, *Muhâkemetü'l-Lugateyn*, *Mahbûbü'l-Kulûb*, *Mecâlisü'n-Nefâyis*).
- **Tâli‘-i Îmânî Herevî (XV–XVI. yy.):** Sultan Hüseyin Baykara'nın buyruğuyla Nevâî'nin eserlerini açıklamak üzere *Bedâyi‘ü’l-Lugat*'ı kaleme alan Heratlı sözlükçü.
- **Muhammed bin Ziyâüddîn Hüseynî — Ferağî (XVI. yy.):** Halk dilinden ve Nevâî divanlarından derlediği özgün Çağatayca söz varlığını *Miftâhu'l-Lugat*'ta ölümsüzleştiren şair-sözlükçü.
- **Şu‘ûrî Hasan Efendi (ö. 1693):** Farsçadan Türkçeye hazırladığı dev *Ferheng-i Şu‘ûrî*'de çok sayıda Çağatayca kelimeyi kayıt altına alan Osmanlı sözlükçüsü.
- **Feth-Ali Kaçar-ı Kazvînî (XIX. yy.):** 1861'de İran'da Nevâî'nin yirmi bir ciltlik külliyatı üzerine 8.500'ü aşkın maddelik anıtsal *Lugat-ı Etrâkiyye* sözlüğünü telif eden Kaçar âlimi.
- **Hacı Şeyh Süleyman Efendi-i Özbekî el-Buhârî — Nakşî (1821–1890):** 1882'de İstanbul'da yayımladığı *Lugat-i Çağatay ve Türkî-i Osmânî* ile Tanzimat aydınlarına Çağatay Türkçesini tanıtan Buharalı âlim, diplomat ve şair.

---

## Lisans / Licensing

- **Yazılım Kodu (`src/`, `tests/`):** [PolyForm Noncommercial License 1.0.0](./LICENSE) (`PolyForm-Noncommercial-1.0.0`)
- **Sözlük Verisi & Dil Bilgisi (`data/`, `docs/guidelines.md`):** [CC BY-NC-SA 4.0](./DATA-LICENSE.md)

---

## Destek Ol / Support

Çağatay Türkçesini açık kaynak olarak yaşatmak ve yeni Türk dilleri eklemek için projeye **GitHub Sponsors** üzerinden destek olabilirsiniz:

<p align="left">
  <a href="https://github.com/sponsors/wwardaww">
    <img src="https://img.shields.io/badge/GitHub%20Sponsors-wwardaww-ea4aaa?style=for-the-badge&logo=githubsponsors&logoColor=white" alt="GitHub Sponsors — wwardaww" />
  </a>
</p>
