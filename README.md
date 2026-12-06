<p align="center">
  <img src="./assets/logo.png" width="128" alt="Çağatay-Sama" />
</p>

<h1 align="center">Çağatay-Sama · Tarihî Türk Dilleri Çeviri Motoru</h1>

<p align="center">
  <strong>Modern Türkiye Türkçesi → Klasik Çağatayca (`tr → chg`) · Osmanlı Türkçesi (`tr → ota`) · Göktürkçe / Orhun Türkçesi (`tr → otk`)</strong><br/>
  <em>Open-source, 100% client-side Modern Turkish → Classical Chagatai, Ottoman Turkish & Old Turkic (Orkhon Runes) morphological translation engine, scholarly lexicons, and drop-in React component.</em>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/License-PolyForm%20NC%201.0.0-0e1e2e?style=for-the-badge" alt="License: PolyForm NC 1.0.0" />
  <img src="https://img.shields.io/badge/Data-CC%20BY--NC--SA%204.0-ffc94d?style=for-the-badge" alt="Data: CC BY-NC-SA 4.0" />
  <img src="https://img.shields.io/badge/Pairs-Chagatai%20%C2%B7%20Ottoman%20%C2%B7%20Old%20Turkic-0b9396?style=for-the-badge" alt="3 Active Language Pairs" />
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
- **Üç Aktif Tarihî Türk Yazı Dili & Açık Lisanslı Akademik Sözlükler:**
  - **Türkçe → Çağatayca (`tr → chg`):** `10.489` madde (`15.484` Türkçe anahtar, `~300 KB gzip` — `data/lexicon-tr-chg.min.json`), 11 doğrulanmış çağdaş Türkoloji kaynağı.
  - **Türkçe → Osmanlıca (`tr → ota`):** `17.542` madde (`20.721` Türkçe anahtar, `526,8 KB gzip` — `data/lexicon-tr-ota.min.json`), kalın/ince `ت/ط`, `س/ص`, `ك/ق`, sağır kef (`ك/ڭ`) ve Oğuz ek çözümleme.
  - **Türkçe → Göktürkçe (`tr → otk`):** `1.696` madde (`2.136` Türkçe anahtar, `37,1 KB gzip` — `data/lexicon-tr-otk.min.json`), tam Unicode Old Turkic (`U+10C00–U+10C48`) Orhun tamgaları, kalın/ince ünsüz çiftleri, bileşik tamgalar (`𐰦`, `𐰨`, `𐰡`, `𐰪`, `𐰭`, `𐰶`, `𐰸`, `𐰜`, `𐰱`) ve `⁚` (`U+205A`) sözcük ayırıcısı.
- **Renk Kodlu Biçimbirim (Morpheme) Çözümleme:**
  - `Kök` (`root`), `Zaman eki` (`tense`), `Kişi / İyelik / Hâl / Çoğul eki` (`person`) ve `Bildirme eki` (`copula`) hem Türkçe kaynak metinde hem de ZWJ korumalı Arap-Fars Çağatayca çıktıda eşzamanlı renklendirilir.
  - **Heceleri Sırala (`RTL / LTR` Ruby):** Arap harfli sözcüklerin üzerine sağdan sola hizalı hece okunuşu (`ñiz·di·kel`, `şı·yax`, `ñiz·li·hâ`, `dür·çük·ne`) ekler.
  - **Kelime Kelime Çözümleme Kartları:** Her sözcüğün kök ve eklerini sağdan sola akışta Arap harfli, Latin transkripsiyonlu ve Türkçe açıklamalı kutularla gösterir.
  - **Özel İsim & Ünsüz Yumuşaması Koruması:** Kesme işaretli (`Arda'ya → Ardaġa / آرداغا`, `İstanbul'da → İstanbulda / استانبولدا`) ve büyük harfli özel adları korur; ünsüz yumuşaması geçiren Türkçe kökleri (`tacım → taç + -ım → tācım / تاجیم`, `kitabını → kitāb`) geri çözümler.
- **Tarayıcı İçi Çevrimdışı Türk Lehçeleri Sesli Okuma (3 Dil Grubu · 14 Lehçe + Öz Vektör Bayraklar):**
  - **Çağatayca grubu (`tr → chg`):** **Özbekçe** *(varsayılan)*, **Azerbaycanca**, **Tahmazca**, **Kırım Tatarcası**, **Uygurca**.
  - **Osmanlıca grubu (`tr → ota`):** **Türkçe** *(varsayılan — Piper DFKI `60,3 MB` · 22 kHz)*, **Azerbaycanca**, **Tebriz Türkçesi** *(Güney Azerbaycan bayrağı)*, **Gagauzca**, **Türkmence**, **Kırım Tatarcası**.
  - **Göktürkçe grubu (`tr → otk`):** **Türkçe** *(varsayılan — Piper DFKI `60,3 MB`)*, **Altayca**, **Hakasça**, **Saha / Yakutça**, **Kırgızca**, **Kazakça**, **Özbekçe**, **Uygurca**.
  - Her lehçe için kendi fonetik/yazım adaptörü dahildir; ilk kullanımda onay penceresiyle paketin yalnızca tarayıcı önbelleğine (`Cache API`) indirileceği bildirilir ve sonrasında tamamen çevrimdışı çalışır.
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
  translateTurkishToOttoman,
  translateTurkishToOldTurkic,
} from '@cagatay-sama/translator';

const chgLex = await loadCompactLexicon('/data/lexicon-tr-chg.min.json');
const chg = translateTurkishToChagatai('Azra hatun baş tacım', { lexicon: chgLex });
// fullLatin: "Azra ḫātūn baş tācım" · fullArabic: "آزرا خاتون باش تاجیم"

const otaLex = await loadCompactLexicon('/data/lexicon-tr-ota.min.json');
const ota = translateTurkishToOttoman("İstanbul'da deniz çok güzeldir.", { lexicon: otaLex });
// fullArabic: "استانبولده دكز چوق كوزلدر."

const otkLex = await loadCompactLexicon('/data/lexicon-tr-otk.min.json');
const otk = translateTurkishToOldTurkic('İyi söz gönüle su gibi gelir.', { lexicon: otkLex });
// fullArabic (Orkhon Runes): "𐰓𐰏𐰇 ⁚ 𐰽𐰉 ⁚ 𐰚𐰇𐰭𐰇𐰠𐰚𐰀 ⁚ 𐰽𐰆𐰉𐰲𐰀 ⁚ 𐰚𐰠𐰃𐰼"
```

### 3. Tarayıcı İçi Çevrimdışı Sesli Okuma (İsteğe Bağlı / Optional Browser TTS)

Yerleşik çevrimdışı Türk lehçesi sesli okuma özelliğini etkinleştirmek için isteğe bağlı `onnxruntime-web` paketini kurun:

```bash
npm install onnxruntime-web
```

Ardından `onnxruntime-web/dist/ort-wasm-simd-threaded.wasm` dosyasını `public/ort/` altına ve dışa aktardığınız VITS ONNX ses paketlerini `public/models/tts/<voiceId>/{model.onnx,vocab.json}` yapısında barındırın *(büyük ikili model ağırlıkları bu repoya dahil edilmez)*:

| `voiceId` | Lehçe | Dil Grupları | Kaynak Model (`ONNX`) |
| :---: | :--- | :---: | :--- |
| `tur_dfki` | **Türkçe** *(Osmanlıca & Göktürkçe varsayılan)* | `ota`, `otk` | `rhasspy/piper-voices` (`tr_TR-dfki-medium`, `60.3 MB`) |
| `uzb` | **Özbekçe** *(Çağatayca varsayılan)* | `chg`, `otk` | `facebook/mms-tts-uzb-script_cyrillic` |
| `azj` | **Azerbaycanca** | `chg`, `ota` | `facebook/mms-tts-azj-script_latin` |
| `tahmaz` | **Tahmazca** | `chg` | `tahmaz/mms-tts-azerbaijani-finetuned` |
| `azb` | **Tebriz Türkçesi** | `ota` | `facebook/mms-tts-azb` |
| `gag` | **Gagauzca** | `ota` | `facebook/mms-tts-gag-script_latin` |
| `tuk` | **Türkmence** | `ota` | `facebook/mms-tts-tuk-script_latin` |
| `crh` | **Kırım Tatarcası** | `chg`, `ota` | `facebook/mms-tts-crh` |
| `uig` | **Uygurca** | `chg`, `otk` | `facebook/mms-tts-uig-script_arabic` |
| `alt` | **Altayca** | `otk` | `facebook/mms-tts-alt` |
| `kjh` | **Hakasça** | `otk` | `facebook/mms-tts-kjh` |
| `sah` | **Saha / Yakutça** | `otk` | `facebook/mms-tts-sah` |
| `kir` | **Kırgızca** | `otk` | `facebook/mms-tts-kir` |
| `kaz` | **Kazakça** | `otk` | `facebook/mms-tts-kaz` |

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

## Desteklenen Dil Çiftleri / Language Pairs

| Dil Çifti | Durum | Sözlük & Özellikler |
| :--- | :---: | :--- |
| **Türkçe → Çağatayca (`tr → chg`)** | **Hazır** | 10.489 madde, Karluk ses/biçim kuralları, renkli ek çözümleme |
| **Türkçe → Osmanlıca (`tr → ota`)** | **Hazır** | 17.542 madde, Oğuz imlâsı, kalın/ince harf ayrımı, sağır kef (`ك / ڭ`) |
| **Türkçe → Göktürkçe (`tr → otk`)** | **Hazır** | 1.696 madde, Orhun tamgaları (`U+10C00–U+10C48`), kalın/ince damga uyumu, `⁚` ayırıcı |

Yeni bir tarihî Türk yazı dili eklemek ister misiniz? Adım adım teknik kılavuz: **[`docs/ADDING-A-LANGUAGE.md`](./docs/ADDING-A-LANGUAGE.md)**

---

## Belgeler & Katkı / Documentation & Contributing

- **[`docs/guidelines.md`](./docs/guidelines.md)** — Çağatay Türkçesi ses bilgisi, imlâ, biçim bilgisi ve çeviri kuralları
- **[`docs/guidelines-tr-ota.md`](./docs/guidelines-tr-ota.md)** — Osmanlı Türkçesi imlâ, kalın/ince harf, sağır kef ve Oğuz ek kuralları
- **[`docs/guidelines-tr-otk.md`](./docs/guidelines-tr-otk.md)** — Göktürkçe / Orhun Türkçesi tamga tablosu (`U+10C00–U+10C48`), ünlü düşümü ve Eski Türkçe biçimbilimi
- **[`docs/ADDING-A-LANGUAGE.md`](./docs/ADDING-A-LANGUAGE.md)** — Yeni tarihî Türk yazı dili ekleme mimari rehberi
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

### Osmanlı Türkçesi (`tr → ota`) Açık Lisanslı Sözlük ve Akademik Kaynakları

| Kaynak / Eser | Yazarlar / Kurum | Yıl | Doğrulanmış Lisans / Erişim |
| :--- | :--- | :---: | :--- |
| **Wiktionary & Türkçe Vikisözlük — Osmanlı Türkçesi (`ota`) Derlemi** *(Kaikki.org / Wiktextract)* | Wikimedia Katkıcıları · Tatu Ylonen (LREC 2022) | 2026 | `CC BY-SA 4.0` & `GFDL` · [Kaikki.org](https://kaikki.org/dictionary/Ottoman%20Turkish/index.html) |
| **Universal Dependencies — Ottoman Turkish BOUN Treebank** (`UD_Ottoman_Turkish-BOUN`) | Şaziye Betül Özateş, Tarık Emre Tıraş, Efe Eren Genç (Boğaziçi Ü.) & Esma Fatıma Bilgin Taşdemir (İstanbul Medeniyet Ü.) | 2024 | `CC BY-SA 4.0` · [GitHub](https://github.com/UniversalDependencies/UD_Ottoman_Turkish-BOUN) · [ACL](https://aclanthology.org/2024.law-1.18) |
| ***Kāmûs-ı Türkî*** *(1317/1901 özgün baskı — çekirdek imlâ doğrulama)* | Şemseddin Sâmi (Frashëri, 1850–1904) · İkdam Matbaası | 1901 | **Public Domain** · [Internet Archive](https://archive.org/details/Kmms-sTrk-emseddinSami) |
| ***A Turkish and English Lexicon*** *(1890 özgün baskı)* | Sir James William Redhouse (1811–1892) | 1890 | **Public Domain** · [Internet Archive](https://archive.org/details/redhouse-a-turkish-and-english-lexicon-shewing-in-english-the-significations-of-the-turkish-terms) |
| *Osmanlı Türkçesinde Kâf Harfi: Tasnif ve Seslendirme Meselesi* | Reyhan Keleş · *Cumhuriyet İlahiyat Dergisi* | 2021 | Açık Erişim · DOI: `10.18505/cuid.865033` |
| *Harekeli Bir Mi‘râciye’nin Dîbâcesi ve Osmanlı Türkçesinin İmlası* | Alper Günaydın · *TDK Türk Dünyası Dil ve Edebiyat Dergisi* | 2020 | Açık Erişim · DOI: `10.24155/tdk.2020.133` |
| *Osmanlı Türkçesi Metinlerinde Kapalı `/ė/` Sesi Üzerine* | Öznur Durgun · *RumeliDE Dil ve Edebiyat Araştırmaları Dergisi* | 2022 | Açık Erişim · DOI: `10.29000/rumelide.1221885` |

### Göktürkçe / Eski Türkçe (`tr → otk`) Açık Lisanslı Veri ve Epigrafik Kaynakları

| Kaynak / Eser | Yazarlar / Kurum | Yıl | Doğrulanmış Lisans / Erişim |
| :--- | :--- | :---: | :--- |
| **Orhun & Eski Türk Bengü Taşları Çekirdek Söz Varlığı** *(Köl Tigin 732, Bilge Kağan 735, Tonyukuk ~720, Irk Bitig)* | Köktürk Kağanlığı Epigrafik Mirası (Yollug Tigin, Bilge Tonyukuk) | VIII–IX. yy. | **Public Domain** · [Unicode U+10C00](https://www.unicode.org/charts/PDF/U10C00.pdf) |
| **Wiktionary & Türkçe Vikisözlük — Old Turkic (`otk`), Old Uyghur & Proto-Turkic** *(Kaikki.org)* | Wikimedia Katkıcıları · Tatu Ylonen (LREC 2022) | 2026 | `CC BY-SA 4.0` · [Kaikki.org](https://kaikki.org/dictionary/Old%20Turkic/index.html) |
| **Universal Dependencies for Old Turkish** (`UD_Old_Turkish-Clausal`) | Mehmet Oğuz Derin & Takahiro Harada (ACL UDW 2021) | 2021–2024 | `CC0 1.0 Universal` · [GitHub](https://github.com/UniversalDependencies/UD_Old_Turkish-Clausal) · [ACL](https://aclanthology.org/2021.udw-1.11) |
| **West Old Turkic Comparative Dataset (LoanwordBank CLDF)** | András Róna-Tas & Árpád Berta | 2011 / 2023 | `CC BY 4.0` · [GitHub](https://github.com/loanwordbank/ronataswestoldturkic) |
| **Temel Türkoloji Başvuru Eserleri** *(imlâ & dil bilgisi atıfları)* | Prof. Dr. Talât Tekin (*Orhon Türkçesi Grameri*, *Orhon Yazıtları*), Prof. Dr. Muharrem Ergin (*Orhun Abideleri*), Sir Gerard Clauson, Prof. Dr. Marcel Erdal, Prof. Dr. Ahmet Bican Ercilasun, Prof. Dr. Hatice Şirin, Prof. Dr. Cengiz Alyılmaz | 1968–2016 | Bilimsel Atıf *(tam metin/PDF dağıtılmaz)* |

### Açık Lisanslı Göktürkçe (`U+10C00–U+10C48`) Yazı Tipleri

| Font Adı | Tasarımcı / Proje | Doğrulanmış Lisans | Kapsam | Kaynak Depo |
| :--- | :--- | :---: | :---: | :--- |
| **Noto Sans Old Turkic** *(v2.004)* | Google / The Noto Project Authors | **SIL OFL 1.1** | 73/73 + `⁚` (`U+205A`) | [notofonts/old-turkic](https://github.com/notofonts/old-turkic) |
| **Orkun** *(v1.000 — Regular & Bold)* | Emir Yasin Sarı & Erk Yurtsever | **SIL OFL 1.1** | 73/73 | [bitigchi/orkun](https://github.com/bitigchi/orkun) |
| **Kylych** *(v1.000)* | Emir Yasin Sarı | **SIL OFL 1.1** | 73/73 | [bitigchi/kylych](https://github.com/bitigchi/kylych) |

---

## İlgili Projeler / Related Projects

- **[`wwardaww/bitig`](https://github.com/wwardaww/bitig)** — Fiziksel klavyenizi bozmadan Linux (Pardus / Ubuntu / Debian), macOS ve Windows 10/11 üzerinde sistem genelinde Çağatayca (`چ`), Osmanlıca (`ع`) ve Göktürkçe (`𐱅`) yazmanızı sağlayan açık kaynaklı Rust Yazım Motoru (IME).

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
