# Göktürkçe (Eski Türkçe / Orhun Türkçesi) İmlâ, Ses Bilgisi ve Türkiye Türkçesi → Göktürkçe Çeviri Kılavuzu

> **Amaç ve Kapsam:** Bu kılavuz, Eski Türkçenin (ISO 639-3: `otk`) çekirdeğini oluşturan **Orhun Türkçesinin** (VIII. yüzyıl Köktürk Kağanlığı bengü taşları ve IX. yüzyıl *Irk Bitig* / Ötüken Uygur yazıtları) tamga sistemini (`Unicode U+10C00–U+10C48`), epigrafik imlâ kurallarını, ses bilgisini, biçim bilgisini ve **Modern Türkiye Türkçesi → Göktürkçe (`tr → otk`)** yönünde yüksek doğruluklu çeviri/yazı çevrimi esaslarını birincil Türkoloji kaynaklarına dayanarak ortaya koyar.
>
> **Temel Başvuru Kaynakları:** `[Tekin 1968]` (*A Grammar of Orkhon Turkic*), `[Tekin 2003]` (*Orhon Türkçesi Grameri*), `[Tekin 1988]` (*Orhon Yazıtları*), `[Ergin 1970]` (*Orhun Abideleri*), `[Clauson 1972]` (*An Etymological Dictionary of Pre-Thirteenth-Century Turkish*), `[Erdal 2004]` (*A Grammar of Old Turkic*), `[Ercilasun 2016]` (*Türk Kağanlığı ve Türk Bengü Taşları*), `[Şirin 2016]` (*Eski Türk Yazıtları Söz Varlığı İncelemesi*), `[Alyılmaz 2005]` (*Orhun Yazıtlarının Bugünkü Durumu*), `[Derin & Harada 2021]` (*Universal Dependencies for Old Turkish*). Tam kaynakça ve lisans denetimi için bk. `landing/sozluk/gokturk/SOURCES.md`.

---

## 1. Tarihsel Dönemler ve Göktürkçenin Konumu

**Eski Türkçe (`otk`)**, Türk dilinin yazılı metinlerle belgelenen en eski dönemidir (VII–X. yüzyıllar; geniş anlamda XI. yüzyıl Karahanlı öncesi evreyi de kapsar). Başlıca iki büyük yazılı geleneğe ayrılır `[Tekin 2003, s. 13–19; Erdal 2004, s. 4–8]`:

| Evre / Alt Alan | Tarih | Başlıca Anıtlar ve Metinler | Yazı Sistemi |
| :--- | :--- | :--- | :--- |
| **1. Köktürk (Orhun) Türkçesi** *(Çeviri motorunun hedef standardı)* | ~687–745 | **Çoyr** (687–692), **Ongin** (~719), **Tunyukuk / Bilge Tonyukuk** (~720–726), **Küli Çor** (~721), **Köl Tigin** (732), **Bilge Kağan** (735) | **Orhun (Köktürk) Tamgaları** (`U+10C00–U+10C48`) |
| **2. Ötüken Uygur Kağanlığı Yazıtları & *Irk Bitig*** | 745–~930 | **Taryat (Terhin)** (753), **Şine Usu / Moyun Çor** (759), **Tes**, **Karabalgasun**, **Irk Bitig** (IX–X. yy., Dunhuang kâğıt yazması) | Orhun Tamgaları (kâğıt ve taş varyantları) |
| **3. Yenisey, Talas ve Altay Yazıtları** | VII–X. yy. | Hakasya/Tuva mezar taşları (Uyuk-Tarlak, Elegest, Barık, Altın-Köl vb.) | Yenisey tamga varyantları (`U+10C01`, `U+10C05` vb.) |
| **4. Eski Uygurca (`oui`)** | VIII–XIII. yy. | Turfan ve Dunhuang yazmaları (*Altun Yaruk*, *Sekiz Yükmek*, *Kalyanamkara ve Papamkara*, Manihaist ve Budist metinler) | Eski Uygur, Soğd, Mani, Brahmi alfabeleri |

**Hedef Standart:** Çağatay-Sama `tr → otk` motoru ve sözlüğü, **Köl Tigin, Bilge Kağan ve Tonyukuk yazıtlarının klasik VIII. yüzyıl Orhun Türkçesini ve standart Unicode Orhun tamga biçimlerini** esas alır; temel Eski Türkçe söz varlığını koruyarak erken dönem *Irk Bitig* ve Eski Uygurca öz Türkçe gövdeleriyle zenginleştirir.

---

## 2. Unicode Old Turkic (`U+10C00–U+10C48`) Tamga Tablosu

Unicode 5.2 (2009) ile standartlaştırılan **Old Turkic** bloğu (`U+10C00–U+10C4F`) toplam **73 karakter** içerir (`U+10C00–U+10C48` arası dolu; `U+10C49–U+10C4F` boş). Bu blok hem **Orhun** hem de **Yenisey** varyantlarını ayrı kod noktalarında barındırır.

- **Yazım yönü:** Klasik Orhun anıtlarında satırlar dikey/sütun düzeninde ve modern yatay dijital dizgide **sağdan sola (`dir="rtl"`)** akar. Tamgalar birbirine **bitişmez** (Arap alfabesindeki gibi ZWJ / bağlama şekilleri yoktur).
- **Sözcük ayırıcısı:** Yazıtlarda sözcük ve sözcük öbeklerini ayırmak için üst üste iki nokta **`⁚` (`U+205A` — TWO DOT PUNCTUATION)** kullanılır:
  - Örnek: *Türk budun* → **`𐱅𐰇𐰼𐰜⁚𐰉𐰆𐰑𐰣`** (sağdan sola okunur).

### 2.1. Dört Ünlü Tamgası (4 Tamga)

Orhun yazısında 8 (kapalı `ė` ile 9) ünlü ses yalnızca **4 ünlü tamgası** ile karşılanır; ünlülerin kalınlık-incelik değeri yanlarındaki çift ünsüz tamgalarından anlaşılır `[Tekin 2003, s. 23–25]`:

| Tamga | Unicode | Resmi Unicode Adı | Karşıladığı Sesler | Epigrafik Örnek |
| :---: | :---: | :--- | :---: | :--- |
| **`𐰀`** | `U+10C00` | `OLD TURKIC LETTER ORKHON A` | `a, e (ä)` | `𐰋𐰃𐰠𐰏𐰀` (*bilge*), `𐰴𐰺𐰀` (*kara*) |
| **`𐰃`** | `U+10C03` | `OLD TURKIC LETTER ORKHON I` | `ı (ï), i` | `𐰃𐰠` (*il*), `𐱅𐰭𐰼𐰃` (*teñri*) |
| **`𐰆`** | `U+10C06` | `OLD TURKIC LETTER ORKHON O` | `o, u` | `𐰽𐰆𐰉` (*sub*), `𐰉𐰆𐰑𐰣` (*budun*) |
| **`𐰇`** | `U+10C07` | `OLD TURKIC LETTER ORKHON OE` | `ö, ü` | `𐰚𐰇𐰤` (*kün*), `𐱅𐰇𐰼𐰜` (*türk*) |

*(Not: Yenisey varyantları olan `𐰁` `U+10C01`, `𐰂` `U+10C02`, `𐰄` `U+10C04`, `𐰅` `U+10C05` [kapalı `ė`], `𐰈` `U+10C08` standart Orhun çıktısında kullanılmaz.)*

### 2.2. Kalın / İnce Ünsüz Çiftleri (10 Çift = 20 Tamga)

Orhun yazısının en ayırt edici özelliği **ünlü uyumuna bağlı çift ünsüz tamgalarıdır**. Her ünsüz, bulunduğu hecenin/sözcüğün ünlüsü **kalın** (`a, ı, o, u`) ise **1. seri (`¹`)**, **ince** (`e, i, ö, ü`) ise **2. seri (`²`)** tamga ile yazılır `[Tekin 1968, s. 24–28; Tekin 2003, s. 25–28]`:

| Ses | Kalın (`¹`: `a, ı, o, u`) | Unicode (Kalın) | İnce (`²`: `e, i, ö, ü`) | Unicode (İnce) | Karşıt Örnekler |
| :---: | :---: | :---: | :---: | :---: | :--- |
| **`b`** | **`𐰉`** (`b¹`) | `U+10C09` (`ORKHON AB`) | **`𐰋`** (`b²`) | `U+10C0B` (`ORKHON AEB`) | `𐰉𐰺` (*bar* "var") vs. `𐰋𐰼` (*ber-* "ver-") |
| **`d`** | **`𐰑`** (`d¹`) | `U+10C11` (`ORKHON AD`) | **`𐰓`** (`d²`) | `U+10C13` (`ORKHON AED`) | `𐰉𐰆𐰑𐰣` (*budun*) vs. `𐰓𐰏𐰇` (*edgü* "iyi") |
| **`g / ġ`** | **`𐰍`** (`g¹`) | `U+10C0D` (`ORKHON AG`) | **`𐰏`** (`g²`) | `U+10C0F` (`ORKHON AEG`) | `𐱃𐰍` (*tag* "dağ") vs. `𐰋𐰏` (*beg* "bey") |
| **`k / ḳ`** | **`𐰴`** (`k¹`) | `U+10C34` (`ORKHON AQ`) | **`𐰚`** (`k²`) | `U+10C1A` (`ORKHON AEK`) | `𐰴𐰍𐰣` (*kagan*) vs. `𐰚𐰠` (*kel-* "gel-") |
| **`l`** | **`𐰞`** (`l¹`) | `U+10C1E` (`ORKHON AL`) | **`𐰠`** (`l²`) | `U+10C20` (`ORKHON AEL`) | `𐰞𐰯` (*alp*) vs. `𐰃𐰠` (*il* "devlet") |
| **`n`** | **`𐰣`** (`n¹`) | `U+10C23` (`ORKHON AN`) | **`𐰤`** (`n²`) | `U+10C24` (`ORKHON AEN`) | `𐰴𐰣` (*kan* "han") vs. `𐰚𐰇𐰤` (*kün* "gün") |
| **`r`** | **`𐰺`** (`r¹`) | `U+10C3A` (`ORKHON AR`) | **`𐰼`** (`r²`) | `U+10C3C` (`ORKHON AER`) | `𐰉𐰺` (*bar-* "git-") vs. `𐰼` (*er*) |
| **`s`** | **`𐰽`** (`s¹`) | `U+10C3D` (`ORKHON AS`) | **`𐰾`** (`s²`) | `U+10C3E` (`ORKHON AES`) | `𐰽𐰉` (*sab* "söz") vs. `𐰾𐰇𐰔` (*söz*) |
| **`t`** | **`𐱃`** (`t¹`) | `U+10C43` (`ORKHON AT`) | **`𐱅`** (`t²`) | `U+10C45` (`ORKHON AET`) | `𐱃` (*at*) vs. `𐱅𐰃𐰠` (*til* "dil") |
| **`y`** | **`𐰖`** (`y¹`) | `U+10C16` (`ORKHON AY`) | **`𐰘`** (`y²`) | `U+10C18` (`ORKHON AEY`) | `𐰖𐰉𐰞𐰴` (*yablak* "kötü") vs. `𐰘𐰼` (*yer*) |

> **Özel Not — `ş` (`š`) Tamgaları:** Unicode bloğunda `𐰿` (`U+10C3F` `ORKHON ASH`, `š¹`) ve `𐱁` (`U+10C41` `ORKHON ESH`, `š²/š`) olmak üzere iki Orhun `ş` kod noktası bulunur. Köl Tigin ve Bilge Kağan yazıtlarında **`𐱁` (`U+10C41`)** hem kalın hem ince ünlülü sözcüklerde yaygın olarak kullanılır (ör. `𐰉𐱁` *baş*, `𐰚𐰃𐱁𐰃` / `𐰚𐰃𐰾𐰃` *kişi*, `𐰖𐱁` *yaş*); Tonyukuk ve Ongin yazıtlarında kalın ünlülerle `𐰿` (`U+10C3F`) de görülür `[Tekin 2003, s. 27–28]`. Motorumuzda standart nötr Orhun `ş` için **`𐱁` (`U+10C41`)** (tarihsel Köl Tigin imlâsında `kişi` için `𐰚𐰃𐰾𐰃` ve `𐰚𐰃𐱁𐰃` her ikisi de tanıklıdır; bk. `[Tekin 1968, s. 34]`) esas alınır.

### 2.3. Nötr (Tek Biçimli) Ünsüz Tamgaları (6 Tamga)

Bu ünsüzler kalın ve ince sözcüklerde aynı tamga ile yazılır:

| Tamga | Unicode | Resmi Unicode Adı | Ses Değeri | Örnekler |
| :---: | :---: | :--- | :---: | :--- |
| **`𐰲`** | `U+10C32` | `OLD TURKIC LETTER ORKHON EC` | `ç (č)` | `𐰇𐰲` (*üç*), `𐰲` (*aç-*) |
| **`𐰢`** | `U+10C22` | `OLD TURKIC LETTER ORKHON EM` | `m` | `𐰢𐰤` (*men*), `𐱅𐰢𐰼` (*temür*) |
| **`𐰯`** | `U+10C2F` | `OLD TURKIC LETTER ORKHON EP` | `p` | `𐰞𐰯` (*alp*), `𐰴𐰯𐰍` (*kapıg*) |
| **`𐱁`** | `U+10C41` | `OLD TURKIC LETTER ORKHON ESH` | `ş (š)` | `𐰉𐱁` (*baş*), `𐱃𐱁` (*taş*) |
| **`𐰔`** | `U+10C14` | `OLD TURKIC LETTER ORKHON EZ` | `z` | `𐰶𐰔` (*kız*), `𐰚𐰇𐰔` (*köz*) |
| **`𐰭`** | `U+10C2D` | `OLD TURKIC LETTER ORKHON ENG` | `ñ (ŋ / ng)` | `𐱅𐰭𐰼𐰃` (*teñri*), `𐰚𐰇𐰭𐰇𐰠` (*köñül*) |

### 2.4. Bileşik (Çift Sesli / Hece) Tamgalar (11 Tamga)

Orhun yazısı belirli ünsüz kümeleri ve ünlü+ünsüz birleşimleri için özel tek tamgalar kullanır `[Tekin 2003, s. 28–31]`:

| Tamga | Unicode | Resmi Unicode Adı | Ses Değeri | Kullanım ve Örnekler |
| :---: | :---: | :--- | :---: | :--- |
| **`𐰦`** | `U+10C26` | `ORKHON ENT` | `nt / nd` | `𐰦𐰀` (*anta* "orada"), `𐰴𐰣𐰑𐰀` yerine `𐰦` |
| **`𐰨`** | `U+10C28` | `ORKHON ENC` | `nç (nč)` | `𐰃𐰤𐰨` / `𐰨` (*inanç*, *sebinç* `𐰾𐰋𐰃𐰨`, *kılınç*) |
| **`𐰡`** | `U+10C21` | `ORKHON ELT` | `lt / ld` | `𐰡𐰆𐰣` (*altun* "altın"), `𐰉𐰆𐰡𐰃` (*boldı* "oldu") |
| **`𐰪`** | `U+10C2A` | `ORKHON ENY` | `ny (ń)` | Damak `ń` sesi: `𐰪𐰍` (*ańıg* "kötü/aşırı"), `𐰸𐰪` (*koń* "koyun") |
| **`𐰶`** | `U+10C36` | `ORKHON IQ` | `ık / kı` | `𐰶𐰔` (*kız*), `𐰶𐰞` (*kıl-*), `𐰶𐰺𐰴` (*kırk*) |
| **`𐰸`** | `U+10C38` | `ORKHON OQ` | `ok / uk / ko / ku` | `𐰸` (*ok*), `𐰖𐰸` (*yok*), `𐰸𐰃` (*okı-* "oku-"), `𐰸𐰆𐰑` (*kod-* "koy-") |
| **`𐰜`** | **`U+10C1C`** | **`ORKHON OEK`** | **`ök / ük / kö / kü`** | **`𐱅𐰇𐰼𐰜`** (*türk*), **`𐰚𐰇𐰜`** (*kök* "gök"), **`𐰜𐰇𐰲`** (*küç* "güç") |
| **`𐰱`** | `U+10C31` | `ORKHON IC` | `iç / çi` | `𐰱` (*iç*), `𐰱𐰼𐰀` (*içre* "içinde") |
| **`𐰰`** | `U+10C30` | `ORKHON OP` | `op / up` | Nadir (Yenisey / *Irk Bitig*): *kop*, *top* |
| **`𐱇`** | `U+10C47` | `ORKHON OT` | `ot / ut` | Nadir (*Irk Bitig*): *ot* "ateş/ot" |
| **`𐱈`** | `U+10C48` | `ORKHON BASH` | `baş` | Nadir hece/ideogram ligatürü (*baş* için standart Orhun yazımı `𐰉𐱁`) |

> **KRİTİK UNICODE KOD NOKTASI UYARISI (`U+10C1C` vs. `U+10C30`):**
> Dijital kaynaklarda sıkça yapılan kritik bir hata, `ök/ük/kö/kü` tamgası olan **`𐰜` (`U+10C1C` — `ORKHON OEK`)** yerine `op/up` tamgası olan **`𐰰` (`U+10C30` — `ORKHON OP`)** karakterini yazmaktır! Doğru epigrafik ve Unicode yazım:
> - *Türk* = **`𐱅𐰇𐰼𐰜`** (`U+10C45 U+10C07 U+10C3C U+10C1C` — **`t² ü r² ük`**), **ASLA** `U+10C30` değil!
> - *Kök* (gök) = **`𐰚𐰇𐰜`** (`U+10C1A U+10C07 U+10C1C` — **`k² ö ök`**) veya **`𐰜𐰇𐰜`** (`ök ö ök`).

---

## 3. Orhun İmlâsında Ünlü Düşümü ve Yazım Kuralları

Orhun yazısı yarı-hecesel (alfabetik-hecesel) bir sistemdir; ünsüz tamgalarının kendileri örtük bir `a/e` ünlüsü taşıdığından **ünlülerin tamamı yazılmaz** `[Tekin 1968, s. 29–35; Tekin 2003, s. 32–36; Erdal 2004, s. 41–44]`:

### 3.1. Geniş Düz Ünlüler (`a / e` → `𐰀`)
1. **Söz başında `a/e` çoğu zaman YAZILMAZ** (özellikle tek heceli ve sık kullanılan sözcüklerde):
   - *at* → **`𐱃`** (`t¹`), *er* → **`𐰼`** (`r²`), *eb* (ev) → **`𐰋`** (`b²`), *alp* → **`𐰞𐰯`** (`l¹ p`), *edgü* (iyi) → **`𐰓𐰏𐰇`** (`d² g² ü`), *el* (halk/devlet; `il` biçimi `𐰃𐰠`) → **`𐰠`** (`l²`).
   - *İstisna:* Anlam belirsizliğini önlemek veya uzun/vurgulu baş ünlüyü göstermek için bazı sözcüklerde başta `𐰀` yazılabilir (`𐰀𐰲` *aç* "aç", `𐰀𐰔` *az*, `𐰀𐱃` *at* "isim" vs. `𐱃` *at* "binek atı").
2. **Söz içinde (ilk ve orta kapalı hecelerde) `a/e` YAZILMAZ:**
   - *kagan* → **`𐰴𐰍𐰣`** (`k¹ g¹ n¹`)
   - *tag* (dağ) → **`𐱃𐰍`** (`t¹ g¹`)
   - *sab* (söz) → **`𐰽𐰉`** (`s¹ b¹`)
   - *yer* → **`𐰘𐰼`** (`y² r²`)
   - *kel-* (gel-) → **`𐰚𐰠`** (`k² l²`)
   - *ber-* (ver-) → **`𐰋𐰼`** (`b² r²`)
   - *bar-* (git-) → **`𐰉𐰺`** (`b¹ r¹`)
   - *seb-* (sev-) → **`𐰾𐰋`** (`s² b²`)
   - *yablak* (kötü) → **`𐰖𐰉𐰞𐰴`** (`y¹ b¹ l¹ k¹`)
3. **Söz sonunda açık hecedeki `a/e` DAİMA YAZILIR (`𐰀`):**
   - *bilge* → **`𐰋𐰃𐰠𐰏𐰀`** (`b² i l² g² e`)
   - *kara* → **`𐰴𐰺𐰀`** (`k¹ r¹ a`)
   - *ata* → **`𐱃𐰀`** (`t¹ a`)
   - *ana / ög* → `𐰣𐰀` (*ana*), `𐰇𐰏` (*ög* "anne")
   - Yönelme eki `+gA/+kA` ve bulunma eki `+dA/+tA` sonunda `𐰀` yazılır: *kağanka* → `𐰴𐰍𐰣𐰴𐰀`, *yerde* → `𐰘𐰼𐰓𐰀`.

### 3.2. Yuvarlak Ünlüler (`o/u` → `𐰆`, `ö/ü` → `𐰇`)
1. **İlk hecede yuvarlak ünlü KURAL OLARAK YAZILIR:**
   - *sub* (su) → **`𐰽𐰆𐰉`** (`s¹ u b¹`)
   - *bol-* (ol-) → **`𐰉𐰆𐰞`** (`b¹ o l¹`)
   - *kün* (gün) → **`𐰚𐰇𐰤`** (`k² ü n²`)
   - *tün* (gece) → **`𐱅𐰇𐰤`** (`t² ü n²`)
   - *kör-* (gör-) → **`𐰚𐰇𐰼`** (`k² ö r²`)
   - *söz* → **`𐰾𐰇𐰔`** (`s² ö z`)
   - *köl* (göl) → **`𐰚𐰇𐰠`** (`k² ö l²`)
   - *ogul* (oğul) → **`𐰆𐰍𐰞`** (`o g¹ l¹`)
2. **İkinci ve sonraki kapalı hecelerdeki yuvarlak ünlü çoğu kez DÜŞER (yazılmaz); ancak söz sonunda ve açıklık gereken hecelerde yazılır:**
   - *budun* (millet) → **`𐰉𐰆𐰑𐰣`** (`b¹ u d¹ n¹` — ikinci `u` düşer!)
   - *ogul* → **`𐰆𐰍𐰞`** (`o g¹ l¹`)
   - *köñül* → **`𐰚𐰇𐰭𐰇𐰠`** (`k² ö ŋ ü l²` — iki `ö/ü` de yazılabilir veya `𐰚𐰇𐰭𐰠`)
   - *edgü* (iyi) → **`𐰓𐰏𐰇`** (`d² g² ü` — son `ü` daima yazılır!)
   - *yok* → **`𐰖𐰸`** (`y¹ oq` — `𐰸` içinde `o` gizlidir!)

### 3.3. Dar Düz Ünlüler (`ı/i` → `𐰃`)
1. **Söz başında ve söz sonunda `ı/i` DAİMA YAZILIR (`𐰃`):**
   - *il* (devlet/ülke) → **`𐰃𐰠`** (`i l²`)
   - *teñri* → **`𐱅𐰭𐰼𐰃`** (`t² ŋ r² i`)
   - *kişi* → **`𐰚𐰃𐰾𐰃`** (`k² i s² i`) / `𐰚𐰃𐱁𐰃`
   - *biti-* (yaz-) → **`𐰋𐰃𐱅𐰃`** (`b² i t² i`)
   - *okı-* (oku-) → **`𐰸𐰃`** (`oq ı`)
2. **İlk kapalı hecede `ı/i` çoğunlukla yazılır; `kı/ık` ve `çi/iç` hecelerinde bileşik tamga (`𐰶`, `𐰱`) tercih edilir:**
   - *bil-* → **`𐰋𐰃𐰠`** (`b² i l²`), *til* (dil) → **`𐱅𐰃𐰠`** (`t² i l²`), *bitig* (yazı/kitap) → **`𐰋𐰃𐱅𐰃𐰏`** (`b² i t² i g²`)
   - *kız* → **`𐰶𐰔`** (`qı z`), *kıl-* → **`𐰶𐰞`** (`qı l¹`), *iç* → **`𐰱`** (`ič`)

### 3.4. Çift Ünsüzlerde Kalınlık–İncelik Seçim Algoritması
Bir Türkçe / Eski Türkçe sözcük Orhun tamgalarına çevrilirken:
1. Sözcüğün ünlü uyumu sınıfı belirlenir: `{a, ı, o, u}` → **Kalın (`back`, seri `¹`)**; `{e, i, ö, ü}` → **İnce (`front`, seri `²`)**. Karma sözcüklerde her ünsüz, kendi hecesinin ünlüsüne uyar.
2. Öncelikli bileşik tamgalar taranır: `nd/nt → 𐰦`, `nç → 𐰨`, `ld/lt → 𐰡`, `ny/ń → 𐰪`, `ng/ñ/ŋ → 𐰭`, `(kalın) kı/ık → 𐰶`, `(kalın) ok/uk/ko/ku → 𐰸`, `(ince) ök/ük/kö/kü → 𐰜`, `iç/çi → 𐰱`.
3. Ünlü düşümü kuralları (3.1–3.3) uygulanarak tamga dizisi üretilir.

---

## 4. Modern Türkiye Türkçesi → Eski Türkçe (Göktürkçe) Ses Değişimleri

Modern Türkiye Türkçesi (Batı Oğuz) ile VIII. yüzyıl Orhun Türkçesi arasındaki temel düzenli ses denklikleri `[Tekin 2003, s. 41–96; Clauson 1972; Erdal 2004, s. 58–136]`:

| Ses Değişimi (`OTK → TR`) | Eski Türkçe (`otk`) | Orhun Tamgaları | Modern Türkiye Türkçesi (`tr`) | Açıklama |
| :--- | :--- | :---: | :--- | :--- |
| **`d → y`** | *adak, edgü, kod-, udı-, adır-, kadın, tod-, bod* | `𐰑𐰴`, `𐰓𐰏𐰇`, `𐰸𐰆𐰑`, `𐰆𐰑𐰃` | *ayak, iyi, koy-, uyu-, ayır-, kayın, doy-, boy* | En belirgin Eski Türkçe ölçütü; iç ve son ses `/d/` Oğuzcada `/y/` olmuştur. |
| **`b → v` / `Ø`** | *eb, sub, bar, bar-, ber-, bol-, seb-, ab* | `𐰋`, `𐰽𐰆𐰉`, `𐰉𐰺`, `𐰋𐰼`, `𐰉𐰆𐰞`, `𐰾𐰋` | *ev, su, var, var- (git-), ver-, ol-, sev-, av* | Söz başı ve hece sonu `/b/` Orhun Türkçesinde korunur. |
| **`t- → d-`** | *tag, teñiz, til, tört, temür, tog-, tur-, tol-, tün* | `𐱃𐰍`, `𐱅𐰭𐰔`, `𐱅𐰃𐰠`, `𐱅𐰇𐰼𐱅`, `𐱅𐰇𐰤` | *dağ, deniz, dil, dört, demir, doğ-, dur-, dol-, dün/gece* | Ön ve art damak söz başı ötümsüz `t-` korunur. |
| **`k- → g-`** | *kel-, kör-, köz, kün, kök, köñül, kümüş, keçe* | `𐰚𐰠`, `𐰚𐰇𐰼`, `𐰚𐰇𐰔`, `𐰚𐰇𐰤`, `𐰚𐰇𐰜`, `𐰚𐰇𐰭𐰇𐰠` | *gel-, gör-, göz, gün, gök, gönül, gümüş, gece* | Ön damak söz başı `k-` henüz ötümlüleşmemiştir. |
| **`-g/-g- → -ğ/-Ø`** | *tag, sarıg, ölüg, bitig, kapıg, agır, ogul, kurug, ulug* | `𐱃𐰍`, `𐰽𐰺𐰍`, `𐰇𐰠𐰇𐰏`, `𐰋𐰃𐱅𐰃𐰏`, `𐰆𐰍𐰞` | *dağ, sarı, ölü, yazı/kitap, kapı, ağır, oğul, kuru, ulu* | Çok heceli sözcük sonundaki `-g/-ġ` korunur. |
| **`ñ (ŋ) → n`** | *teñri, köñül, teñiz, biñ, soñ, yañı, öñ, yalıñ* | `𐱅𐰭𐰼𐰃`, `𐰚𐰇𐰭𐰇𐰠`, `𐱅𐰭𐰔`, `𐰋𐰃𐰭` | *tanrı, gönül, deniz, bin, son, yeni, ön, yalın* | Damak/geniz n'si **`𐰭`** (`U+10C2D`) ayrı bir fonemdir. |
| **`ń (ny) → y`** | *koń, ańıg, yań-, çıgań* | `𐰸𐰪`, `𐰪𐰍`, `𐰖𐰪`, `𐰲𐰍𐰪` | *koyun, aşırı/kötü, yay-, çıyan/yoksul* | Orhun Türkçesine özgü ön damaksıl geniz **`𐰪`** (`U+10C2A`) sesi. |
| **`b- / m-` nöbetleşmesi** | *ben ~ men, bu ~ mun-, biñ ~ miñ* | `𐰋𐰤` / `𐰢𐰤`, `𐰉𐰆`, `𐰋𐰃𐰭` | *ben, bu, bin* | Köl Tigin'de geniz ünsüzlü sözcüklerde `b-` çoğunlukla korunur (`𐰋𐰤` *ben*), yan çekimlerde `m-`leşir (`𐰢𐰤𐰃` *meni*). |

---

## 5. Eski Türkçe Biçim Bilgisi (İsim ve Fiil Çekimi)

### 5.1. İsim Çekim Ekleri `[Tekin 2003, s. 99–133; Erdal 2004, s. 158–186]`

| Kategori | Ek Biçimi (Latin) | Orhun Tamga Biçimleri (Kalın / İnce) | Örnekler ve Karşılıkları |
| :--- | :--- | :---: | :--- |
| **Çokluk** | `+lAr` (ayrıca `+t`, `+An`, `+gUn`) | `𐰞𐰺` / `𐰠𐰼` (`+t`: `𐱃`/`𐱅`) | *begler* `𐰋𐰏𐰠𐰼`, *tigit* "prensler", *oglan* "oğullar", *inilgün* |
| **1T İyelik** | `+(I)m` / `+(U)m` | `𐰢` / `𐰃𐰢` / `𐰆𐰢` | *elim* `𐰃𐰠𐰢`, *budunum* `𐰉𐰆𐰑𐰣𐰢`, *kaganım* `𐰴𐰍𐰣𐰢` |
| **2T İyelik** | `+(I)ñ` / `+(U)ñ` | `𐰭` / `𐰃𐰭` | *eliñ* `𐰃𐰠𐰭`, *kaganıñ* `𐰴𐰍𐰣𐰭` |
| **3T İyelik** | `+(s)I` (çekimde `+In-`) | `𐰃` / `𐰽𐰃` / `𐰾𐰃` | *kaganı* `𐰴𐰍𐰣𐰃`, *süsi* "ordusu" `𐰾𐰇𐰾𐰃` |
| **1Ç İyelik** | `+(I)mIz` | `𐰢𐰔` | *elimiz* `𐰃𐰠𐰢𐰔`, *kaganımız* `𐰴𐰍𐰣𐰢𐰔` |
| **2Ç İyelik** | `+(I)ñIz` | `𐰭𐰔` | *eliñiz* `𐰃𐰠𐰭𐰔` |
| **İlgi Hâli** | `+(n)Iñ` | `𐰭` / `𐰣𐰭` / `𐰤𐰭` | *kaganıñ* `𐰴𐰍𐰣𐰭`, *türk budunıñ* |
| **Belirtme Hâli** | `+(I)g` (ünlü sonrası `+nI`; iyelik sonrası `+(I)n`) | `𐰍` / `𐰏` (`+nI`: `𐰣𐰃`/`𐰤𐰃`) | *kaganıg* `𐰴𐰍𐰣𐰍`, *ilig* `𐰃𐰠𐰏`, *elin* "devletini" `𐰃𐰠𐰤` |
| **Yönelme Hâli** | `+kA` / `+gA` (`+A` iyelik sonrası) | `𐰴𐰀` / `𐰍𐰀` / `𐰚𐰀` / `𐰏𐰀` | *kağanka* `𐰴𐰍𐰣𐰴𐰀`, *yerke* `𐰘𐰼𐰚𐰀`, *maña* "bana" `𐰢𐰭𐰀` |
| **Bulunma / Çıkma** | `+dA` / `+tA` | `𐰑𐰀` / `𐱃𐰀` / `𐰓𐰀` / `𐱅𐰀` | *yerde* `𐰘𐰼𐰓𐰀` ("yerde / yerden"), *yışta* `𐰖𐱁𐱃𐰀` |
| **Ayrılma Hâli** | `+dAn` / `+dIn` | `𐰑𐰣` / `𐰓𐰤` (`+dA` de çıkma işlevli) | *yagıdan* `𐰖𐰍𐰑𐰣` (Orhun'da çıkma için çoğunlukla `+dA/+tA`!) |
| **Vasıta Hâli** | `+(I)n` | `𐰣` / `𐰤` | *adakın* "ayakla", *okun* "okla", *eligin* "elle" |
| **Eşitlik Hâli** | `+çA` | `𐰲𐰀` | *tagça* "dağ kadar" `𐱃𐰍𐰲𐰀`, *subça* "su gibi" `𐰽𐰆𐰉𐰲𐰀` |
| **Yön Gösterme** | `+gArU` / `+rU` / `+rA` | `𐰍𐰺𐰆` / `𐰏𐰼𐰇` / `𐰺𐰀` / `𐰼𐰀` | *ilgerü* "doğuya" `𐰃𐰠𐰏𐰼𐰇`, *kurıgaru* "batıya", *içre* `𐰱𐰼𐰀` |

### 5.2. Yaygın Yapım Ekleri
- **`+çI`** (`𐰲𐰃`): meslek/uğraş adı (*bitigçi* "yazıcı" `𐰋𐰃𐱅𐰃𐰏𐰲𐰃`, *elçi* `𐰃𐰠𐰲𐰃`, *yagıçı*).
- **`+lIg`** (`𐰞𐰍` / `𐰠𐰏`): sahip olma sıfatı (*kaganlıg* "kağanlı", *küçlüg* "güçlü", *atlıg* "ünlü/atlı").
- **`+sIz`** (`𐰽𐰔` / `𐰾𐰔`): yokluk sıfatı (*kagansız* "kağansız", *bunsız* "kedersiz", *yagsız*).
- **`+lIk`** (`𐰞𐰴` / `𐰠𐰚`): soyut isim / yer adı (*beglik* `𐰋𐰏𐰠𐰚`, *kulluk* `𐰸𐰆𐰞𐰴`).
- **`+dAş`** (`𐰑𐱁` / `𐰓𐱁`): ortaklık (*kadaş* "kardeş/akraba", *adaš* "dost/adaş").

### 5.3. Fiil Çekim Ekleri `[Tekin 2003, s. 166–213; Erdal 2004, s. 232–325]`

| Kip / Zaman | Ek Biçimi (Latin) | Orhun Tamga Biçimleri | Örnekler |
| :--- | :--- | :---: | :--- |
| **Görülen Geçmiş** | `-dIm / -tIm` (`-dIñ`, `-dI`, `-dImIz`, `-dIñIz`, `-dIlAr`) | `𐰑𐰢` / `𐱃𐰢` / `𐰓𐰢` / `𐱅𐰢` | *kıldım* `𐰶𐰞𐰑𐰢`, *keldim* `𐰚𐰠𐰓𐰢`, *bertük* / *berti* `𐰋𐰼𐱅𐰃` |
| **Öğrenilen Geçmiş** | `-mIş` (+ kişi zamiri) | `𐰢𐱁` | *bolmış* `𐰉𐰆𐰞𐰢𐱁`, *kelmiş* `𐰚𐰠𐰢𐱁`, *ermiş* `𐰼𐰢𐱁` |
| **Geniş / Şimdiki Zaman** | `-(A/I/U)r` (olumsuz `-mAz`) | `𐰺` / `𐰼` (`-mAz`: `𐰢𐰔`) | *kelir* `𐰚𐰠𐰼`, *bolur* `𐰉𐰆𐰞𐰺`, *bilmez* `𐰋𐰃𐰠𐰢𐰔` |
| **Gelecek Zaman** | `-dAçI / -tAçI`, `-sIk` | `𐰑𐰲𐰃` / `𐰓𐰲𐰃` | *ölteçi* "ölecek" `𐰇𐰠𐱅𐰲𐰃`, *boltaçı* "olacak" `𐰉𐰆𐰡𐰲𐰃` |
| **Emir / İstek** | 1T `-(A)yIn`, 2T `-Ø / -gIl`, 3T `-zUn`, 1Ç `-(A)lIm`, 2Ç `-(I)ñ` | `𐰖𐰣`/`𐰘𐰤`, `𐰍𐰞`/`𐰏𐰠`, `𐰔𐰆𐰣`/`𐰔𐰇𐰤` | *kılayın* `𐰶𐰞𐰖𐰣`, *işidiñ* "işitin!" `𐰃𐱁𐰓𐰭`, *bolzun* "olsun" `𐰉𐰆𐰞𐰔𐰆𐰣` |
| **Şart Kipi** | `-sAr` | `𐰽𐰺` / `𐰾𐰼` | *bolsar* "olursa" `𐰉𐰆𐰞𐰽𐰺`, *kelsär* "gelirse" `𐰚𐰠𐰾𐰼` |
| **Olumsuzluk** | `-mA-` | `𐰢` / `𐰢𐰀` | *bilmedim* `𐰋𐰃𐰠𐰢𐰓𐰢`, *udımadım* "uyumadım" `𐰆𐰑𐰢𐰑𐰢` |
| **Zarf-fiiller** | `-(I)p`, `-pAn`, `-U/-A/-yU`, `-mAtIn` | `𐰯`, `𐰯𐰣`, `𐰆`/`𐰇`/`𐰀`, `𐰢𐱃𐰣` | *alıp* `𐰞𐰯`, *olurupan* "oturup", *udımatın* "uyumadan" |
| **Sıfat-fiiller** | `-gAn`, `-mIş`, `-dUk / -tUk`, `-gUçI` | `𐰍𐰣`/`𐰏𐰤`, `𐰢𐱁`, `𐰑𐰸`/`𐰓𐰜` | *kılgan*, *bertük* "verdiği", *berigme* "veren" |
| **Zamirler** | *ben/men, sen, ol, biz, siz, olar* | `𐰋𐰤`/`𐰢𐰤`, `𐰾𐰤`, `𐰆𐰞`, `𐰋𐰃𐰔`, `𐰾𐰃𐰔` | Eski Türkçede şimdiki zaman `-yor` yoktur; geniş zaman `-(A/I/U)r` kullanılır! |

---

## 6. Söz Varlığı ve Özgün Eski Türkçe Karşılık İlkeleri

Modern Türkiye Türkçesindeki Arapça, Farsça ve Batı kökenli alıntı sözcükler Göktürkçeye çevrilirken **anlamsal olarak en yakın, yazıtlarda tanıklı öz Eski Türkçe karşılıklarına** yönlendirilir:

| Modern Türkçe | Eski Türkçe (Latin) | Orhun Tamgaları | Açıklama / Anıt Tanığı |
| :--- | :--- | :---: | :--- |
| *millet, halk, ulus* | **budun** (*bodun*) | `𐰉𐰆𐰑𐰣` | Köl Tigin, Bilge Kağan, Tonyukuk |
| *devlet, ülke, vatan* | **il** (*el*) | `𐰃𐰠` | *Türk ili*, *il tut-* "devlet kurmak" |
| *tanrı, allah* | **teñri** (*täŋri*) | `𐱅𐰭𐰼𐰃` | "Gök; Tanrı" (`𐰚𐰇𐰜⁚𐱅𐰭𐰼𐰃`) |
| *hükümdar, imparator, padişah* | **kagan** (*kağan*) | `𐰴𐰍𐰣` | *Bilge Kagan* `𐰋𐰃𐰠𐰏𐰀⁚𐰴𐰍𐰣` |
| *kanun, yasa, düzen* | **törü** | `𐱅𐰇𐰼𐰇` | *il törü* "devlet ve yasa" |
| *kitap, yazı, mektup, belge* | **bitig** | `𐰋𐰃𐱅𐰃𐰏` | *Irk Bitig*, *bengü bitig* |
| *söz, haber, konuşma* | **sab** / **söz** | `𐰽𐰉` / `𐰾𐰇𐰔` | *sabımın tüketi işidgil!* |
| *kalp, gönül, ruh* | **köñül** / **yürek** | `𐰚𐰇𐰭𐰇𐰠` / `𐰘𐰇𐰼𐰚` | *köñül* (gönül/akıl), *yürek* (kalp) |
| *dünya, evren, kâinat* | **acun** / **yer sub** | `𐰲𐰆𐰣` / `𐰘𐰼⁚𐰽𐰆𐰉` | *yer sub* "yeryüzü/vatan" |
| *zaman, vakit, çağ* | **öd** | `𐰇𐰓` | *öd teñri yasar* "zamanı Tanrı yaşar" |
| *hayat, ömür* | **tiriglik** / **yaş** | `𐱅𐰃𐰼𐰏𐰠𐰚` / `𐰖𐱁` | *tirig* "diri/canlı" |
| *düşman* | **yagı** | `𐰖𐰍𐰃` | *tört buluñ kop yagı ermiş* |
| *ordu, asker* | **sü** | `𐰾𐰇` | *sü yorı-* "orduyu yürütmek" |
| *savaş, muharebe* | **süñüş** | `𐰾𐰇𐰭𐰇𐱁` | *süñüş-* "savaşmak" |
| *kahraman, yiğit* | **alp** | `𐰞𐰯` | *alp er* "kahraman er" |
| *hakîm, âlim, akıllı* | **bilge** | `𐰋𐰃𐰠𐰏𐰀` | *bilge kagan*, *bilge tunyukuk* |
| *şehir, kent* | **balık** | `𐰉𐰞𐰴` | *Beş Balık*, *Ordu Balık* |
| *dost, arkadaş* | **eş** (*eş / adaş*) | `𐰾` / `𐰓𐱁` | *eş küç ber-* "yardım etmek" |
| *kötü, fena, şer* | **yablak** / **ańıg** | `𐰖𐰉𐰞𐰴` / `𐰪𐰍` | *edgü* (iyi) ↔ *yablak* (kötü) |
| *ebedî, sonsuz, kalıcı* | **beñgü** (*meñgü*) | `𐰋𐰭𐰏𐰇` | *beñgü taş* "ebedî anıt taş" |

---

## 7. Örnek Çeviriler ve Biçimbirim Çözümlemeleri

1. **Modern TR:** *"Türk milleti, üstte mavi gök çökmedikçe, altta yağız yer delinmedikçe, senin ilini ve töreni kim bozabilir?"* (Köl Tigin D 22)
   - **Eski Türkçe (Latin):** *Türk budun, üze kök teñri basmasar, asra yagız yer telinmeser, iliñin törüñin kem artatı udaçı erti?*
   - **Orhun Tamgaları (RTL):** `𐱅𐰇𐰼𐰜⁚𐰉𐰆𐰑𐰣⁚𐰇𐰔𐰀⁚𐰚𐰇𐰜⁚𐱅𐰭𐰼𐰃⁚𐰉𐰽𐰢𐰽𐰺⁚𐰽𐰺𐰀⁚𐰖𐰍𐰔⁚𐰘𐰼⁚𐱅𐰠𐰤𐰢𐰾𐰼⁚𐰃𐰠𐰭𐰤⁚𐱅𐰇𐰼𐰇𐰭𐰤⁚𐰚𐰢⁚𐰺𐱃𐱃𐰃⁚𐰆𐰑𐰲𐰃⁚𐰼𐱅𐰃`
2. **Modern TR:** *"İyi söz gönüle su gibi gelir."*
   - **Eski Türkçe (Latin):** *Edgü sab köñülke subça kelir.*
   - **Orhun Tamgaları (RTL):** `𐰓𐰏𐰇⁚𐰽𐰉⁚𐰚𐰇𐰭𐰇𐰠𐰚𐰀⁚𐰽𐰆𐰉𐰲𐰀⁚𐰚𐰠𐰼`
   - **Biçimbirimler:** `edgü` (iyi) · `sab` (söz) · `köñül` + `-ke` (gönül + yönelme) · `sub` + `-ça` (su + eşitlik) · `kel-` + `-ir` (gel- + geniş zaman).
3. **Modern TR:** *"Gece uyumadım, gündüz oturmadım."* (Köl Tigin D 27)
   - **Eski Türkçe (Latin):** *Tün udımadım, küntüz olurmadım.*
   - **Orhun Tamgaları (RTL):** `𐱅𐰇𐰤⁚𐰆𐰑𐰢𐰑𐰢⁚𐰚𐰇𐰦𐰇𐰔⁚𐰆𐰞𐰺𐰢𐰑𐰢`
   - **Biçimbirimler:** `tün` (gece) · `udı-` + `-ma-` + `-dım` · `küntüz` (gündüz) · `olur-` + `-ma-` + `-dım`.

---

## 8. Özet Akademik Kaynakça

- **Tekin, Talât** (1968). *A Grammar of Orkhon Turkic*. Indiana University Uralic and Altaic Series, Vol. 69, Bloomington.
- **Tekin, Talât** (1988 / 2006). *Orhon Yazıtları*. Türk Dil Kurumu Yayınları, Ankara.
- **Tekin, Talât** (2003). *Orhon Türkçesi Grameri*. Türk Dilleri Araştırmaları Dizisi 9, İstanbul.
- **Ergin, Muharrem** (1970). *Orhun Abideleri*. Millî Eğitim Basımevi / Boğaziçi Yayınları, İstanbul.
- **Clauson, Sir Gerard** (1972). *An Etymological Dictionary of Pre-Thirteenth-Century Turkish*. Oxford University Press, Oxford.
- **Erdal, Marcel** (2004). *A Grammar of Old Turkic*. Handbook of Oriental Studies, Section 8, Vol. 3, Brill, Leiden–Boston.
- **Ercilasun, Ahmet Bican** (2016). *Türk Kağanlığı ve Türk Bengü Taşları*. Dergâh Yayınları, İstanbul.
- **Şirin, Hatice** (2016). *Eski Türk Yazıtları Söz Varlığı İncelemesi*. Türk Dil Kurumu Yayınları, Ankara.
- **Alyılmaz, Cengiz** (2005). *Orhun Yazıtlarının Bugünkü Durumu*. Kurmay Yayınları, Ankara.
- **Derin, Mehmet Oğuz & Harada, Takahiro** (2021). *Universal Dependencies for Old Turkish*. Proceedings of UDW 2021 (ACL Anthology `2021.udw-1.11`), CC0 1.0.
