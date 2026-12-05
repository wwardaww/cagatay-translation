# Osmanlı Türkçesi İmlâ, Ses Bilgisi ve Biçim Bilgisi Kılavuzu (`tr → ota`)

> **Amaç ve Kapsam:** Bu kılavuz, **Modern Türkiye Türkçesi → Osmanlı Türkçesi (`tr → ota`)** çeviri motoru (`@cagatay-sama/translator`) ve etkileşimli sözlük arayüzü için Klasik ve Geç Dönem Osmanlı Türkçesinin (XV–XX. yy. başı) alfabe düzenini, kalın/ince harf seçimini, sağır kef (`ك` / `ڭ`) kullanımını, okutucu harf (ünlü yazımı) ilkelerini, Oğuz çekim eklerinin kalıplaşmış imlâsını, Farsça/Arapça tamlamaları (izâfet), özel isim ve noktalama kurallarını birincil sözlük ve akademik kaynaklara dayanarak sistemleştirir.
>
> **Temel Başvuru Kaynakları:** Şemseddin Sâmi (*Kāmûs-ı Türkî*, 1317/1901 — Public Domain), Sir James W. Redhouse (*A Turkish and English Lexicon*, 1890 — Public Domain), Reyhan Keleş (`10.18505/cuid.865033`), Alper Günaydın (`10.24155/tdk.2020.133`), Öznur Durgun (`10.29000/rumelide.1221885`), Özateş vd. (`UD_Ottoman_Turkish-BOUN`, ACL LAW-XVIII 2024), Muharrem Ergin (*Osmanlıca Dersleri*), Faruk Kadri Timurtaş (*Osmanlı Türkçesine Giriş*), Hayati Develi (*Osmanlı Türkçesi Kılavuzu*), Mertol Tulum (*Osmanlı Türkçesine Giriş*), Yılmaz Kurt (*Osmanlıca Dersleri*) ve Yavuz Kartallıoğlu (*Klasik Osmanlı Türkçesinde Eklerin Ses Düzeni*). Tam künye ve lisans doğrulamaları için bk. [../../../sozluk/ottoman/SOURCES.md](../../../sozluk/ottoman/SOURCES.md).

---

## 1. Tarihsel Dönemler ve Hedef İmlâ Standardı

Osmanlı Türkçesi, Batı (Oğuz) Türkçesinin Eski Anadolu Türkçesinden sonra XV. yüzyılın ikinci yarısından 1928 Harf İnkılabına kadar kesintisiz kullanılan edebî, idarî ve ilmî yazı dilidir.

| Dönem | Tarih Aralığı | Başlıca Özellikler |
| :--- | :---: | :--- |
| **1. Eski Anadolu Türkçesi (Geçiş)** | XIII–XV. yy. | Harekeli imlâ yaygındır; yuvarlak ünlülü ekler (`-up/-üp`, `-dur/-dür`, `-um/-üm`) baskındır; Türkçe köklerde kapalı `/ė/` belirgindir. |
| **2. Klasik Osmanlıca** | ~1450–1850 | Arapça-Farsça edebî ve ilmî söz varlığı doruğa ulaşır; Farsça izâfetler ve Arapça tamlamalar kurallaşır; Oğuz eklerinin Arap harfli yazımı büyük ölçüde kalıplaşır. |
| **3. Tanzimat ve Geç Osmanlıca (Matbaa-i Âmire Standardı)** | ~1850–1928 | **Çeviri motorunun ve sözlüğün hedef standardı.** *Kāmûs-ı Türkî* (1901) ve *Redhouse* (1890) çizgisinde Türkçe köklerde okutucu harfler belirginleşir, modern İstanbul Türkçesi ses yapısı korunur, ek imlâları istikrara kavuşur. |

> **Çağatayca (`tr-chg`) ile Temel Fark:** Çağatay Türkçesi Doğu (Karluk) koluna aittir (`dağ → taġ`, `gelmek → kėlmek`, `olmak → bolmaḳ`, `vermek → bėrmek`, `-dır → -turur/-durur`, `-dan → -dın`). Osmanlı Türkçesi ise günümüz Türkiye Türkçesinin doğrudan tarihî devamı olan **Batı (Oğuz)** yazı dilidir: kök ünsüzleri büyük ölçüde Türkiye Türkçesiyle ortaktır (`gelmek → كلمك`, `görmek → كورمك`, `vermek → ویرمك`, `olmak → اولمق`), ancak **geleneksel Arap-Fars imlâsı, kalın/ince harf ayrımı, sağır kef (`ك`/`ڭ`) ve kalıplaşmış ek yazımları** titizlikle uygulanır.

---

## 2. Osmanlı Türkçesi Alfabesi ve Unicode Normalizasyon Standardı

Osmanlı Türkçesi alfabesi, Arap alfabesinin 28 harfine Farsçadan alınan **`پ` (p), `چ` (ç), `ژ` (j), `گ` (g)** ve Türkçeye özgü **sağır kef (`ڭ` / `ك`, ñ)** eklenerek kullanılır.

### 2.1. Harf Envanteri ve Transkripsiyon Karşılıkları

| Harf | Adı | Bitişme | Latin Transkripsiyonu | Temel Kullanım Notu |
| :---: | :--- | :---: | :---: | :--- |
| `ا` / `آ` | Elif / Medli Elif | Bitişmez | `a, e, â` | Söz başında kalın `a` için **`آ`** (`آت` *at*, `آتا` *ata*, `آنا` *ana*, `آلمق` *almak*); ince `e` için `ا` (`ال` *el*, `او` *ev*, `اكمك` *ekmek*). |
| `ب` | Be | Bitişir | `b` | Türkçe ve alıntı sözcüklerde `b` (`باش` *baş*, `بابا` *baba*). |
| `پ` | Pe | Bitişir | `p` | Türkçe ve Farsça sözcüklerde `p` (`پاره` *para*, `پنجره` *pencere*, `پادشاه` *pâdişâh*). |
| `ت` | Te | Bitişir | `t` | İnce ünlülü Türkçe sözcüklerde ve Arapça/Farsça özgün imlâda (`توركجه` *Türkçe*, `تشكر` *teşekkür*, `دولت` *devlet*). |
| `ث` | Peltek Se | Bitişir | `s` (`s̱`) | Yalnızca Arapça alıntılarda (`مثال` *misâl*, `اثر` *eser*, `ثابت` *sâbit*). |
| `ج` | Cim | Bitişir | `c` | Türkçe ve alıntılarda `c` (`جان` *cân*, `جامع` *câmiʿ*, `كیجه` *gece*). |
| `چ` | Çim | Bitişir | `ç` | Türkçe ve Farsça sözcüklerde `ç` (`چوق` *çok*, `چیچك` *çiçek*, `كوچوك` *küçük*). |
| `ح` | Ha (Hâ-i Mühmèle) | Bitişir | `h` (`ḥ`) | Yalnızca Arapça alıntılarda (`حق` *hakk*, `حریت` *hürriyyet*, `حیات` *hayât*, `حكیم` *hekîm*, `محبت` *mahabbet*). |
| `خ` | Hı (Hâ-i Mu‘ceme) | Bitişir | `h` (`ḫ`) | Arapça ve Farsça alıntılar ile bazı Türkçe kelimelerde (`خوش` *hoş*, `خبر` *haber*, `خلق` *halk*, `خسته‌خانه` *hastahâne*, `خانم` *hanım*). |
| `د` | Dal | Bitişmez | `d` | İnce ünlülü ve bazı kalın Türkçe kelimelerle alıntılarda (`دل` *dil*, `دولت` *devlet*, `دوست` *dost*, `دنیا` *dünyâ*). |
| `ذ` | Peltek Zel | Bitişmez | `z` (`ẕ`) | Yalnızca Arapça alıntılarda (`ذوق` *zevk*, `ذكر` *zikr*, `عذر` *ʿözr*). |
| `ر` | Re | Bitişmez | `r` | Bitişmez (`رنگ` / `رنك` *reng*, `روح` *rûh*). |
| `ز` | Ze | Bitişmez | `z` | Türkçe ve alıntılarda temel `z` (`زمان` *zamân*, `سوز` *söz*, `كوز` *göz*). |
| `ژ` | Je | Bitişmez | `j` | Farsça ve Batı dilleri alıntılarında (`مژده` *müjde*, `ژاله` *jâle*). |
| `س` | Sin | Bitişir | `s` | İnce ünlülü Türkçe kelimelerde ve alıntılarda (`سوز` *söz*, `سومك` *sevmek*, `سلام` *selâm*, `سعادت` *saʿâdet*). |
| `ش` | Şın | Bitişir | `ş` | Türkçe ve alıntılarda `ş` (`شهر` *şehr*, `شعر` *şiʿr*, `شكر` *şükr/şeker*). |
| `ص` | Sad | Bitişir | `s` (`ṣ`) | Kalın ünlülü pek çok Türkçe sözcükte (`صو` *su*, `صاری` *sarı*, `صاغ` *sağ*, `صاواش` *savaş*, `صوكره` *soñra*) ve Arapça alıntılarda (`صبر` *sabr*, `صلح` *sulh*, `صنعت` *sanʿat*, `صباح` *sabâh*). |
| `ض` | Dad | Bitişir | `z` / `d` (`ż`) | Yalnızca Arapça alıntılarda (`بیاض` *beyâz*, `رمضان` *ramazân*, `قاضی` *kâdî*, `رضا` *rızâ*). |
| `ط` | Tı | Bitişir | `t` / `d` (`ṭ`) | Kalın ünlülü Türkçe kelimelerde `t`/`d` (`طاغ` *dağ*, `طاش` *taş*, `طوپراق` *toprak*, `طوز` *tuz*, `طوغری` *doğru*, `طوتمق` *tutmak*, `طورمق` *durmak*) ve Arapça alıntılarda (`وطن` *vatan*, `طبیب` *tabîb*, `طلبه` *talebe*, `طبیعت` *tabîʿat*). |
| `ظ` | Zı | Bitişir | `z` (`ẓ`) | Yalnızca Arapça alıntılarda (`ظفر` *zafer*, `وظیفه` *vazîfe*, `ظلم` *zulm*). |
| `ع` | Ayn | Bitişir | `ʿ` / `a, i, u` | Yalnızca Arapça alıntılarda (`عدالت` *ʿadâlet*, `عشق` *ʿaşk*, `علم` *ʿilm*, `عسكر` *ʿasker*, `معلم` *muʿallim*, `دعا` *duʿâ*). |
| `غ` | Gayn | Bitişir | `ğ` / `g` (`ġ`) | Kalın ünlülü Türkçe sözcüklerde `ğ` (`طاغ` *dağ*, `آغاج` *ağac*, `صاغ` *sağ*, `یاغمور` *yağmur*) ve alıntılarda (`غایه` *gâye*, `لغت` *lügat*). |
| `ف` | Fe | Bitişir | `f` | Türkçe ve alıntılarda `f` (`فكر` *fikr*, `فقط` *fakat*, `افندی` *efendi*). |
| `ق` | Kaf | Bitişir | `k` (`ḳ`) | Kalın ünlülü Türkçe kelimelerde (`قوش` *kuş*, `قارداش` *kardaş*, `قاپو` *kapu*, `اوقومق` *okumak*, `قالمق` *kalmak*) ve Arapça alıntılarda (`قلب` *kalb*, `قلم` *kalem*, `قانون` *kânûn*, `حق` *hakk*). |
| `ك` | Kef (Kâf-ı Arabî / Fârsî / Nûnî) | Bitişir | `k, g, ğ, ñ` | Matbu Osmanlıcada **`ك` (`U+0643`)** dört sesi birden karşılar; sözlüklerde ve öğretici metinlerde `گ` (`g`) ve `ڭ` (`ñ`) ile ayrılır (bk. §4). |
| `ل` | Lam | Bitişir | `l` | `ل + ا` birleşiminde **`لا`** ligatürünü oluşturur (`سلام`, `استقلال`). |
| `م` | Mim | Bitişir | `m` | Türkçe ve alıntılarda `m` (`مكتب` *mekteb*, `معلم` *muʿallim*, `مرحبا` *merhabâ*). |
| `ن` | Nun | Bitişir | `n` | Düz diş-damak `/n/` sesi (`انسان` *insân*, `نصل` *nasıl*, `نماز` *namâz*). |
| `و` | Vav | Bitişmez | `v, o, ö, u, ü, û` | Hem ünsüz (`وطن` *vatan*, `ویرمك` *vermek*, `وار` *var*) hem yuvarlak ünlü okutucusu (`سوز`, `كوز`, `صو`, `بیوك`, `اوقومق`). |
| `ه` | He (Hâ-i Resmiyye) | Bitişir* | `h, e, a` | Ünsüz olarak `h` (`شهر`, `مهندس`, `هر`); okutucu olarak `e/a` (`كیجه`, `پنجره`, `پاره`, `ده`, `نه`). **Önemli:** Okutucu `ه` kendinden sonraki harfe veya eke **bitişmez** (Unicode'da ZWNJ `\u200C` ile ayrılır: `خسته‌خانه`, `سویله‌مك`, `كله‌جك`). |
| `ی` | Ye | Bitişir | `y, ı, i, î` | Hem ünsüz (`یورك` *yürek*, `یازمق` *yazmak*, `یول` *yol*) hem dar-düz ünlü okutucusu (`ایی` *iyi*, `بیلمك` *bilmek*, `صاری` *sarı*). Osmanlı matbaasında sonda ve yalın hâlde **noktasız `ی` (`U+06CC`)** kullanılır. |

### 2.2. Bitişmeyen 7 Harf ve Unicode Kuralları
- **Kendinden sonraki (soldaki) harfe bitişmeyen 7 harf:** `ا (آ)`, `د`, `ذ`, `ر`, `ز`, `ژ`, `و` (ayrıca sonda/içte okutucu `ه` + ZWNJ `\u200C`, Arapça `ة` ve elif-i maksûre `ى`).
- **Matbu Standart (`lexicon-tr-ota.min.json`):** `ك` (`U+0643`) ve noktasız son `ی` (`U+06CC`) tek biçimli olarak kullanılır; sözlük verisinde (`tr-ota.json`) varsa harekeli/ayırıcı biçim (`گوڭل`, `كِتاب`, `گَلمك`, `شُكر` vs `شَكر`) ayrıca `ottoman_arabic_canonical` alanında saklanır.
- **Elif-i Maksûre (`ى`):** Yalnızca kökeni gereği `-â` okunan yerleşik Arapça kelimelerde korunur: `معنى` (*maʿnâ*), `دعوى` (*daʿvâ*), `مصطفى` (*Mustafâ*), `موسى` (*Mûsâ*), `عیسى` (*Îsâ*), `اعلى` (*aʿlâ*), `حتى` (*hattâ*).

---

## 3. Kalınlık–İncelik (Ünsüz Uyumu) ve Eşsesli Ayrımı

Osmanlı Türkçesi imlâsının en belirleyici ilkesi, **Türkçe kökenli kelimelerde kalın (`a, ı, o, u`) ve ince (`e, i, ö, ü`) ünlülere göre farklı ünsüz harflerinin seçilmesidir**; buna karşılık Arapça ve Farsça alıntılar **özgün kaynak dillerindeki imlâlarını korurlar** (*Kāmûs-ı Türkî*; *Günaydın 2020*).

### 3.1. Türkçe Köklerde Kalın / İnce Ünsüz Çiftleri

| Modern TR | Kalın Ünlüyle (`a, ı, o, u`) | İnce Ünlüyle (`e, i, ö, ü`) | Örnek Karşılaştırma |
| :---: | :---: | :---: | :--- |
| **`k`** | **`ق`** | **`ك`** | `قوش` (*kuş*), `قالقمق` (*kalkmak*), `اوقومق` (*okumak*) ↔ `كوز` (*göz*), `كلمك` (*gelmek*), `بیلمك` (*bilmek*) |
| **`g` / `ğ`** | **`غ`** *(ve bazı köklerde `ق`)* | **`ك` (`گ`)** | `طاغ` (*dağ*), `آغاج` (*ağac*), `صاغ` (*sağ*), `یاغمور` (*yağmur*) ↔ `كوزل` (*güzel*), `كونش` (*güneş*), `دكر` (*değer*) |
| **`t` / `d`** | **`ط`** *(çoğunlukla söz başı kalın `t/d`)* | **`ت` / `د`** | `طاغ` (*dağ*), `طاش` (*taş*), `طوز` (*tuz*), `طوپراق` (*toprak*), `طوغری` (*doğru*), `طوتمق` (*tutmak*), `طورمق` (*durmak*), `طقوز` (*dokuz*) ↔ `توركجه` (*Türkçe*), `دل` (*dil*), `درت` (*dört*), `دونمك` (*dönmek*) |
| **`s`** | **`ص`** *(pek çok kalın Türkçe kökte)* | **`س`** | `صو` (*su*), `صاری` (*sarı*), `صاغ` (*sağ*), `صول` (*sol*), `صاواش` (*savaş*), `صوكره` (*soñra*), `صاتمق` (*satmak*), `صورمق` (*sormak*), `قیصه` (*kısa*) ↔ `سوز` (*söz*), `سومك` (*sevmek*), `سن` (*sen*), `سز` (*siz*), `سكز` (*sekiz*) |
| **`h`** | Arapça/Farsça özgün: **`ح` / `خ` / `ه`** | Arapça/Farsça özgün: **`ح` / `خ` / `ه`** | `حق` (*hakk*), `حریت` (*hürriyyet*), `حكیم` (*hekîm*) · `خوش` (*hoş*), `خبر` (*haber*), `خسته‌خانه` (*hastahâne*) · `هر` (*her*), `هوا` (*havâ*), `شهر` (*şehr*) |
| **`z`** | Arapça özgün: **`ذ` / `ز` / `ض` / `ظ`** | Türkçe köklerde daima **`ز`** | `كوز` (*göz*), `سوز` (*söz*), `یازمق` (*yazmak*), `طوز` (*tuz*) · Arapça: `عذر` (*ʿözr*), `بیاض` (*beyâz*), `ظفر` (*zafer*), `وظیفه` (*vazîfe*) |

### 3.2. Kritik Eşsesli ve İmlâ Tuzakları (Çeviri Motoru İçin Zorunlu Kurallar)

| Modern TR | Doğru Osmanlıca | Yanlış / Karışan Biçim | Filolojik Açıklama |
| :--- | :---: | :---: | :--- |
| **dağ** | **`طاغ`** (*dağ*) | `داغ` (*dâğ*) | `داغ` Farsça "yanık izi, yara, keder" demektir; Türkçe *dağ* **`طاغ`** yazılır. |
| **hoş** | **`خوش`** (*hoş*) | `هوش` (*hûş*) | `هوش` Farsça "akıl, şuur" demektir; *hoş* (güzel, latif) **`خوش`** yazılır. |
| **su** | **`صو`** (*su*) | `سو` | Klasik Osmanlı imlâsında *su* daima kalın **`ص`** ile **`صو`** yazılır. |
| **hekim** | **`حكیم`** (*hekîm*) | `هكیم` | Arapça `ح-ك-م` kökündendir; **`ح`** ile **`حكیم`** yazılır. |
| **şükür** vs **şeker** | **`شُكر`** (*şükr*) / **`شَكر`** (*şeker*) | — | Harekeler kalkınca ikisi de `شكر` yazılır; sözlükte ve transkripsiyonda ayrı maddelerdir. |
| **dil** | **`دل`** (*dil*) | — | Hem Türkçe *dil* (lisan) hem Farsça *dil* (gönül) aynı imlâdadır. |
| **gül** vs **gel** | **`كل`** (*gül* / *gel*) | — | Kök yazımı ortaktır; harekeli gösterimde `گُل` (*gül*) / `گَل` (*gel*) olarak ayrılır. |

---

## 4. Kâf Harfinin Dört Görevi ve Sağır Kef (`ك` / `ڭ`)

Reyhan Keleş'in (*Cumhuriyet İlahiyat Dergisi*, 2021, `10.18505/cuid.865033`) tasnifine uygun olarak Osmanlı Türkçesinde **`ك`** harfi dört temel ses değerini taşır:

1. **Kâf-ı Arabî (`k`):** İnce ünlülü sözcüklerde ötümsüz `/k/`: `كتاب` (*kitâb*), `مكتب` (*mekteb*), `كیم` (*kim*), `یورك` (*yürek*), `چیچك` (*çiçek*).
2. **Kâf-ı Fârsî (`g` — `گ`):** İnce ünlülü sözcüklerde ötümlü `/g/`: `كوزل` / `گوزل` (*güzel*), `كوز` / `گوز` (*göz*), `كون` / `گون` (*gün*), `كلمك` / `گَلمك` (*gelmek*), `كورمك` / `گورمك` (*görmek*), `كیجه` / `گیجه` (*gece*).
3. **Kâf-ı Yâyî (`y` / `ğ`):** İnce ünlülü köklerde eriyen `ğ/y`: `بك` / `بگ` (*bey*), `دكل` / `دگل` (*değil*), `اكر` / `اگر` (*eğer*), `دكر` (*değer*), `اوكرنمك` (*öğrenmek*).
4. **Sağır Kef / Kâf-ı Nûnî / Kâf-ı Türkî (`ñ` — `ڭ`):** Eski Türkçeden miras kalan genizsi `/ŋ/` sesi. Matbu metinlerde çoğunlukla noktasız **`ك`**, öğretici ve sözlük metinlerinde üç noktalı **`ڭ`** ile gösterilir:
   - **Köklerde sağır kef:** `كوكل` / `گوڭل` (*göñül*), `دكز` / `دڭز` (*deñiz*), `یكی` / `یڭی` (*yeñi*), `صوكره` / `صوڭره` (*soñra*), `بیك` / `بیڭ` (*biñ*), `اك` / `اڭ` (*eñ*), `یالكز` / `یالڭز` (*yalñız*), `یاكلش` / `یاڭلش` (*yañlış*), `آكلامق` / `آڭلامق` (*añlamak*), `دیكله‌مك` / `دیڭله‌مك` (*diñlemek*), `قراكلق` / `قراڭلق` (*karañlık*).
   - **Eklerde sağır kef (Çok Kritik!):**
     - **İlgi hâli (tamlayan) eki (`-ın/-in/-un/-ün`):** `سـنك` / `سنڭ` (*seniñ*), `دولتك` / `دولتڭ` (*devletiñ*), `بابانك` / `بابانڭ` (*babanıñ*).
     - **2. teklik iyelik & şahıs eki (`-ın/-in` / `-n`):** `كوزك` / `گوزڭ` (*gözüñ*), `كلدك` / `گلدڭ` (*geldiñ*), `سنك` (*seniñ*).
     - **2. çokluk iyelik & şahıs eki (`-ınız/-iniz` / `-nız/-niz`):** `حالكز` / `حالڭز` (*hâliñiz*), `كلدیكز` / `گلدیڭز` (*geldiñiz*), `كوزلریكز` (*gözleriñiz*).
     - **2. teklik / çokluk ek-fiil şahıs eki (`-sın/-sin`, `-sınız/-siniz`):** `نصلسك` (*nasılsıñ*), `نصلسكز` (*nasılsıñız*), `كوزلسكز` (*güzelsiñiz*).

---

## 5. Türkçe Köklerde Ünlü Yazımı (Okutucu / Hurûf-ı Med Kuralları)

Arapça ve Farsça alıntılarda kısa ünlüler yazılmaz (`مكتب` *mekteb*, `دولت` *devlet*, `محبت` *mahabbet*, `وطن` *vatan*, `قلم` *kalem*, `علم` *ʿilm*, `صبر` *sabr*, `عشق` *ʿaşk*, `شعر` *şiʿr*); yalnızca uzun ünlüler (`â → ا`, `î → ی`, `û → و`) gösterilir (`كتاب` *kitâb*, `سلام` *selâm*, `مكتوب` *mektûb*, `طبیب` *tabîb*).

**Türkçe kökenli kelimelerde** ise okunuşu netleştirmek için dört **okutucu harf** (`ا، ه، و، ی`) kullanılır:

| Ünlü | Söz Başında | Söz İçinde | Söz Sonunda | Örnekler |
| :---: | :---: | :---: | :---: | :--- |
| **`a`** | **`آ`** *(nadiren `ا`)* | **`ا`** | **`ا` / `ه`** | `آت` (*at*), `آنا` (*ana*), `آتا` (*ata*), `آلمق` (*almak*), `باش` (*baş*), `قارداش` (*kardaş*), `آرقاداش` (*arkadaş*), `قیصه` (*kısa*) |
| **`e`** | **`ا`** | *yazılmaz* *(kapalı `/ė/` için `ی`)* | **`ه`** | `ال` (*el*), `او` (*ev*), `اكمك` (*ekmek*), `كلمك` (*gelmek*), `سومك` (*sevmek*), `كیجه` (*gece*, kapalı `/ė/` `ی` ile!), `ویرمك` (*vermek*, kapalı `/ė/` `ی` ile!) `[Durgun 2022]` |
| **`ı` / `i`** | **`ای`** | **`ی`** *(bazen eksiltili)* | **`ی`** | `ایش` (*iş*), `ایكی` (*iki*), `ایچمك` (*içmek*), `اینمك` (*inmek*), `بیلمك` (*bilmek*), `كیتمك` (*gitmek*), `صاری` (*sarı*), `ایی` (*iyi*) |
| **`o` / `ö` / `u` / `ü`** | **`او`** | **`و`** | **`و`** | `اوچ` (*üç*), `اون` (*on*), `اولمق` (*olmak*), `اوقومق` (*okumak*), `اولوم` (*ölüm*), `كوز` (*göz*), `سوز` (*söz*), `صو` (*su*), `بیوك` (*büyük*), `كوچوك` (*küçük*), `قاپو` (*kapu*) |

> **Kapalı `/ė/` Notu (`Durgun 2022`):** Eski Türkçeden miras kapalı `/ė/` taşıyan bazı Türkçe köklerde ilk hece ünlüsü Modern Türkçede `e` okunduğu hâlde Osmanlı imlâsında **`ی`** ile yazılır: `ویرمك` (*vermek*), `كیجه` (*gece*), `دیمك` (*demek*), `یمك` (*yemek*), `ایتمك` (*etmek*), `ایله‌مك` (*eylemek*).

---

## 6. Oğuz Eklerinin Klasik Osmanlı İmlâsı (`morphology.ts` Referansı)

Osmanlı Türkçesinde çekim ve yapım eklerinin en temel özelliği **imlâda kalıplaşma**dır (*Kartallıoğlu*; *Ergin*; *Develi*). Modern Türkiye Türkçesindeki **ünsüz benzeşmesi (`d > t`)** ve **dudak uyumu (`ı/i/u/ü`)** yazıda genellikle gösterilmez; her ek tarihî kalıp biçimiyle yazılır:

### 6.1. İsim Çekim Ekleri

| Ek Kategorisi | Modern TR Allomorfları | Klasik Osmanlıca İmlâ | Transkripsiyon | Örnekler (`TR → Osmanlıca`) |
| :--- | :--- | :---: | :--- | :--- |
| **Çokluk** | `-lar / -ler` | **`لر`** | `-lar / -ler` | `kitaplar → كتابلر`, `gözler → كوزلر`, `evler → اولر`, `dağlar → طاغلر` |
| **1. Teklik İyelik** | `-m / -ım / -im / -um / -üm` | **`م`** | `-m / -ım / -im / -um / -üm` | `kitabım → كتابم`, `gönlüm → كوكلم`, `annem → آننه‌م`, `vatanım → وطنم` |
| **2. Teklik İyelik** | `-n / -ın / -in / -un / -ün` | **`ك` (`ڭ`)** | `-ñ / -ıñ / -iñ / -uñ / -üñ` | `kitabın → كتابك`, `gözün → كوزك`, `evin → اوك`, `adın → آدك` |
| **3. Teklik İyelik** | `-ı / -i / -u / -ü / -sı / -si / -su / -sü` | **`ی` / `سی`** | `-ı / -i / -sı / -si` | `kitabı → كتابی`, `gözü → كوزی`, `annesi → آننه‌سی`, `kapısı → قاپوسی` |
| **1. Çokluk İyelik** | `-mız / -miz / -muz / -müz` | **`مز`** | `-mız / -miz / -umuz / -ümüz` | `vatanımız → وطنمز`, `evimiz → اومز`, `gönlümüz → كوكلمز`, `dilimiz → دلمز` |
| **2. Çokluk İyelik** | `-nız / -niz / -nuz / -nüz` | **`كز` (`ڭز`)** | `-ñız / -ñiz / -uñuz / -üñüz` | `hâliniz → حالكز`, `eviniz → اوكز`, `gözünüz → كوزكز`, `sözünüz → سوزكز` |
| **3. Çokluk İyelik** | `-ları / -leri` | **`لری`** | `-ları / -leri` | `kitapları → كتابلری`, `evleri → اولری`, `sözleri → سوزلری` |
| **Belirtme (Acc.)** | `-ı / -i / -u / -ü / -yı / -yi` | **`ی` / `یی`** | `-ı / -i / -yı / -yi` | `kitabı → كتابی`, `evi → اوی`, `geceyi → كیجه‌یی`, `suyu → صویی` |
| **Yönelme (Dat.)** | `-a / -e / -ya / -ye` | **`ه` / `یه`** | `-a / -e / -ya / -ye` | `eve → اوه`, `kitaba → كتابه`, `dağa → طاغه`, `geceye → كیجه‌یه` |
| **Bulunma (Loc.)** | `-da / -de / -ta / -te` | **`ده`** *(daima `د` ile!)* | `-da / -de` | `evde → اوده`, `kitapta → كتابده`, `mektepte → مكتبده`, `İstanbul'da → استانبولده` |
| **Ayrılma (Abl.)** | `-dan / -den / -tan / -ten` | **`دن`** *(daima `د` ile!)* | `-dan / -den` | `evden → اودن`, `kitaptan → كتابدن`, `gönülden → كوكلدن`, `hayattan → حیاتدن` |
| **İlgi (Gen.)** | `-ın / -in / -un / -ün / -nın / -nin` | **`ك` (`ڭ`) / `نك` (`نڭ`)** | `-ıñ / -iñ / -nıñ / -niñ` | `kitabın → كتابك`, `devletin → دولتك`, `dünyanın → دنیانك`, `suyun → صویك` |
| **Vasıta (Ins.)** | `-la / -le / -yla / -yle` | **`له` / `یله` / `ایله`** | `-la / -le / ile` | `kalemle → قلمله`, `sevgiyle → محبتله`, `dost ile → دوست ایله` |
| **Aitlik (`-ki`)** | `-ki / -kü` | **`كی`** | `-ki` | `evdeki → اوده‌كی`, `bugünkü → بوكونكی`, `benimki → بنمكی` |

### 6.2. Ek-Fiil (Bildirme) ve Fiil Çekim Ekleri

| Ek / Kip | Modern TR Allomorfları | Klasik Osmanlıca İmlâ | Transkripsiyon | Örnekler (`TR → Osmanlıca`) |
| :--- | :--- | :---: | :--- | :--- |
| **Bildirme (`-dır`)** | `-dır / -dir / -dur / -dür / -tır / -tir / -tur / -tür` | **`در`** *(daima `در`!)* | `-dır / -dir / -dur / -dür` | `nasıldır → نصلدر`, `güzeldir → كوزلدر`, `haktır → حقدر`, `kitaptır → كتابدر` |
| **Şimdiki Zaman (`-yor`)** | `-ıyor / -iyor / -uyor / -üyor` | **`یور`** | `-ıyor / -iyor / -uyor / -üyor` | `geliyor → كلیور`, `gidiyor → كیدیور`, `okuyor → اوقویور`, `yazıyor → یازیور`, `seviyorum → سویورم` |
| **Görülen Geçmiş (`-dı`)** | `-dı / -di / -du / -dü / -tı / -ti / -tu / -tü` | **`دی`** *(daima `د` ile!)* | `-dı / -di / -du / -dü` | `geldi → كلدی`, `gitti → كیتدی`, `okudu → اوقودی`, `yaptı → یاپدی`, `geldiniz → كلدیكز` |
| **Duyulan Geçmiş (`-mış`)** | `-mış / -miş / -muş / -müş` | **`مش`** | `-mış / -miş / -muş / -müş` | `gelmiş → كلمش`, `olmuş → اولمش`, `yazmış → یازمش`, `görmüş → كورمش` |
| **Gelecek Zaman (`-acak`)** | `-acak / -ecek / -yacak / -yecek` | **`اجق` / `ه‌جك`** *(ünlüden sonra `یاجق`/`یه‌جك`)* | `-acak / -ecek` | `yazacak → یازاجق`, `gelecek → كله‌جك`, `okuyacak → اوقویاجق`, `gidecek → كیده‌جك` |
| **Geniş Zaman (`-r`)** | `-r / -ar / -er / -ır / -ir / -ur / -ür` | **`ر` / `یر` / `ور`** | `-r / -ar / -er / -ır / -ir` | `gelir → كلیر`, `gider → كیدر`, `yazar → یازار`, `olur → اولور`, `sever → سور`, `bilir → بیلیر` |
| **Gereklilik (`-malı`)** | `-malı / -meli` | **`ملی`** | `-malı / -meli` | `gelmeli → كلملی`, `okumalı → اوقوملی`, `bilmeli → بیلملی` |
| **Şart (`-sa`)** | `-sa / -se` | **`سه`** | `-sa / -se` | `gelse → كلسه`, `olsa → اولسه`, `bilse → بیلسه` |
| **Olumsuzluk (`-ma`)** | `-ma / -me` | **`ما` / `مه`** *(eklerden önce `مه`)* | `-ma / -me` | `gelmedi → كلمدی`, `bilmiyor → بیلمیور`, `olmaz → اولماز`, `gitme → كیتمه` |
| **Mastar (`-mak`)** | `-mak / -mek` | **`مق` / `مك`** | `-mak / -mek` | `okumak → اوقومق`, `yazmak → یازمق`, `gelmek → كلمك`, `görmek → كورمك`, `söylemek → سویله‌مك` |
| **Soru Edatı (`mı/mi`)** | `mı / mi / mu / mü` | **`می`** *(ayrı veya bitişik)* | `mı / mi / mu / mü` | `geldi mi → كلدی می`, `güzel mi → كوزل می`, `olur mu → اولور می` |

### 6.3. Yapım Eklerinin Kalıplaşmış İmlâsı
- **`-lık / -lik / -luk / -lük`:** Kalın köklerde **`لق`** (`صاغلق` *sağlık*, `قراكلق` *karañlık*), ince köklerde **`لك`** (`كوزللك` *güzellik*, `اییللك` *iyilik*).
- **`-lı / -li / -lu / -lü`:** Klasik imlâda **`لو`**, geç dönemde **`لی`** (`عثمانلی` / `عثمانلو` *Osmânlı*, `دولتلو` *devletlü*).
- **`-sız / -siz / -suz / -süz`:** Daima **`سز`** (`صوسز` *susuz*, `كوكلمسز` / `كوكلسز` *göñülsüz*).
- **`-cı / -ci / -cu / -cü / -çı / -çi`:** Daima **`جی`** *(kalın/ince ve sert/yumuşak fark etmeksizin)* (`كتابجی` *kitâbcı*, `ایشجی` *işci*, `یولجی` *yolcu*).
- **`-ca / -ce / -ça / -çe`:** Daima **`جه`** (`توركجه` *Türkçe*, `كوزلجه` *güzelce*, `بویله‌جه` *böylece*).

---

## 7. Farsça İzâfet, Atıf Terkipleri ve Arapça Tamlamalar

Osmanlı Türkçesinde Arapça ve Farsça kökenli isim ve sıfatlar, çoğu kez **Farsça izâfet (`-i / -ı / -yı / -yi`)** veya **Arapça `ال` (*el-*)** kalıbıyla tamlama kurar:

1. **Farsça İzâfet (`ترکیب اضافی` / `ترکیب توصیفی`):**
   - Ünsüzle biten ilk öğenin sonuna yazıda hiçbir ek eklenmez; okunuşta `-i / -ı` (kalın/ince uyumuyla) eklenir:
     - `دولت علیه` → *Devlet-i ʿAliyye* ("Yüce Devlet")
     - `قانون اساسی` → *Kânûn-ı Esâsî* ("Anayasa")
     - `باب عالی` → *Bâb-ı Âlî* ("Yüce Kapı / Osmanlı Hükûmeti")
     - `لسان عثمانی` → *Lisân-ı ʿOsmânî* ("Osmanlı Dili")
     - `شعر قدیم` → *şiʿr-i kadîm* ("eski şiir")
   - Uzun ünlü (`ا`, `و`) ile biten ilk öğenin sonuna **`ی`** eklenir ve `-yı / -yi` okunur: `صدای حق` → *sadâ-yı hakk* ("hakkın sesi"), `دریای رحمت` → *deryâ-yı rahmet*.
   - Kısa `e` (`ه`) veya `ی` ile biten ilk öğenin üzerine **hemze (`ء`)** konur ve `-i` okunur: `حكاية قدیمه` / `حكایۀ لطیفه` → *hikâye-i latîfe*.
2. **Farsça Atıf Terkibi (`و` — `ü / u / vü`):** İki eşdeğer kavram `و` ile bağlanır: `شعر و انشا` (*şiʿr ü inşâ*), `شب و روز` (*şeb ü rûz* "gece ve gündüz"), `صفا و لطافت` (*safâ vü letâfet*).
3. **Arapça `ال` (*el-*) Tamlamaları:** Yazıda daima `ال` yazılır; kamerî harflerden önce `-ü'l-` (`دارالفنون` *Dârü'l-fünûn*, `بیت المال` *Beytü'l-mâl*), şemsî harflerden önce benzeşerek `-ü'ş- / -ü's- / -ü'd- / -ü'r-` (`شیخ الاسلام` *Şeyhü'l-islâm*, `شمس الدین` *Şemsü'd-dîn*, `ابوالسعود` *Ebü's-suʿûd*) okunur.

---

## 8. Özel İsimler, Kesme İşareti ve Noktalama

- **Kesme İşareti (`'`):** Osmanlı Türkçesi imlâsında özel isimlere gelen ekler kesme işaretiyle ayrılmaz; doğrudan kelimeye bitişik (veya bitişmeyen harften sonra boşluksuz) yazılır:
  - `İstanbul'da` → **`استانبولده`** (*İstanbul'da*)
  - `İstanbul'dan` → **`استانبولدن`** (*İstanbul'dan*)
  - `Arda'nın` → **`اردانك`** (*Arda'nıñ*)
  - `Ankara'ya` → **`آنقره‌یه`** (*Ankara'ya*)
- **Noktalama İşaretleri:** Geç dönem Osmanlı matbaasında (Tanzimat sonrası) ters Arapça noktalama işaretleri kullanılır:
  - Virgül: `,` → **`،`** (`U+060C`)
  - Noktalı virgül: `;` → **`؛`** (`U+061B`)
  - Soru işareti: `?` → **`؟`** (`U+061F`)
  - Nokta, ünlem, iki nokta: `.`, `!`, `:` korunur.

---

## 9. Uçtan Uca Çeviri Örnekleri (`TR → Osmanlıca`)

| Modern Türkiye Türkçesi | Osmanlıca (Arap-Fars Alfabesi) | Akademik Latin Transkripsiyonu | Biçimbilimsel Açıklama |
| :--- | :--- | :--- | :--- |
| *Hoş geldiniz, hâliniz nasıldır?* | **`خوش كلدیكز، حالكز نصلدر؟`** | *Hoş geldiñiz, hâliñiz nasıldır?* | `خوش` + `كلـ` + `ـدی` + `ـكز` (`ڭز`), `حال` + `ـكز`, `نصل` + `ـدر` |
| *Güzel bir kitap okuyorum.* | **`كوزل بر كتاب اوقویورم.`** | *Güzel bir kitâb okuyorum.* | `كوزل`, `بر`, `كتاب`, `اوقو` + `یور` + `م` |
| *İstanbul'da deniz çok güzeldir.* | **`استانبولده دكز چوق كوزلدر.`** | *İstanbul'da deñiz çok güzeldir.* | `استانبول` + `ده` (kesmesiz), `دكز` (`دڭز`), `چوق`, `كوزل` + `در` |
| *Gönlümdeki sözleri mektupta yazdım.* | **`كوكلمده‌كی سوزلری مكتوبده یازدم.`** | *Göñlümdeki sözleri mektûbda yazdım.* | `كوكل` + `م` + `ده` + `كی`, `سوز` + `لر` + `ی`, `مكتوب` + `ده` (`-ta → ده`), `یاز` + `د` + `م` |
| *Öğretmenimiz okulda tarih öğretiyor.* | **`معلممز مكتبده تاریخ اوكرتیور.`** | *Muʿallimimiz mektebde târîh öğretiyor.* | `معلم` + `مز`, `مكتب` + `ده`, `تاریخ`, `اوكرت` + `یور` |
| *Vatan sevgisi ve adalet devletin temelidir.* | **`وطن محبتی و عدالت دولتك تملیدر.`** | *Vatan mahabbeti ve ʿadâlet devletiñ temelidir.* | `وطن`, `محبت` + `ی`, `و`, `عدالت`, `دولت` + `ك` (`ڭ`), `تمل` + `ی` + `در` |
