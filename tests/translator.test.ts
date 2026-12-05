import { describe, expect, test } from 'bun:test';
import fs from 'node:fs';
import path from 'node:path';
import type { CompactLexicon } from '../src/types';
import { translateTurkishToChagatai } from '../src/engine/translator';
import { chagataiLatinToSpeechText, pickTurkicVoice } from '../src/speech/speak';
import {
  DEFAULT_TTS_VOICE,
  TTS_VOICES,
  TTS_VOICE_GROUPS,
  adaptChagataiForVoice,
  getDefaultVoiceForPair,
  getVoicesForPair,
  splitPiperSentences,
  tokenizePiper,
  tokenizeVits,
  turkishToPiperIpa,
  type VitsVocabData,
} from '../src/onnxTts';

const standaloneLexiconPath = path.resolve(import.meta.dir, '../data/lexicon-tr-chg.min.json');
const fallbackLexiconPath = path.resolve(import.meta.dir, '../../../public/data/lexicon-tr-chg.min.json');
const lexiconPath = fs.existsSync(standaloneLexiconPath)
  ? standaloneLexiconPath
  : fallbackLexiconPath;
const compactLexicon = JSON.parse(fs.readFileSync(lexiconPath, 'utf8')) as CompactLexicon;

describe('@cagatay-sama/translator engine', () => {
  test('translates canonical example "Hoş geldiniz, hâliniz nasıldır?" with morphemes and RTL/LTR syllables', () => {
    const res = translateTurkishToChagatai('Hoş geldiniz, hâliniz nasıldır?', {
      lexicon: compactLexicon,
    });

    expect(res.lexiconLoaded).toBe(true);
    expect(res.fullLatin).toBe('yaxşı keldiñiz, hâliñiz neçükdür?');
    expect(res.words.length).toBe(4);

    // Word 1: yaxşı
    expect(res.words[0].latin).toBe('yaxşı');
    expect(res.words[0].arabic).toBe('یاخشی');
    expect(res.words[0].syllablesRtl.map((s) => s.text)).toEqual(['şı', 'yax']);
    expect(res.words[0].syllablesLtr.map((s) => s.text)).toEqual(['yax', 'şı']);

    // Word 2: keldiñiz (root + tense + person)
    expect(res.words[1].latin).toBe('keldiñiz');
    expect(res.words[1].trailingPunctArabic).toBe('،');
    expect(res.words[1].morphemes.map((m) => m.role)).toEqual(['root', 'tense', 'person']);
    expect(res.words[1].syllablesRtl.map((s) => s.text)).toEqual(['ñiz', 'di', 'kel']);
    expect(res.words[1].syllablesRtl.map((s) => s.role)).toEqual(['person', 'tense', 'root']);

    // Word 3: hâliñiz (root + person)
    expect(res.words[2].latin).toBe('hâliñiz');
    expect(res.words[2].morphemes.map((m) => m.role)).toEqual(['root', 'person']);
    expect(res.words[2].syllablesRtl.map((s) => s.text)).toEqual(['ñiz', 'li', 'hâ']);

    // Word 4: neçükdür (root + copula)
    expect(res.words[3].latin).toBe('neçükdür');
    expect(res.words[3].trailingPunctArabic).toBe('؟');
    expect(res.words[3].morphemes.map((m) => m.role)).toEqual(['root', 'copula']);
    expect(res.words[3].syllablesRtl.map((s) => s.text)).toEqual(['dür', 'çük', 'ne']);
    expect(res.words[3].syllablesRtl.map((s) => s.role)).toEqual(['copula', 'root', 'root']);

    const roles = new Set(res.sourceSpans.map((s) => s.role));
    expect(roles.has('tense')).toBe(true);
    expect(roles.has('person')).toBe(true);
    expect(roles.has('copula')).toBe(true);
  });

  test('translates "Gönül dağına gidiyorum." with Karluk rules and no pronominal n', () => {
    const res = translateTurkishToChagatai('Gönül dağına gidiyorum.', {
      lexicon: compactLexicon,
    });
    expect(res.words.map((w) => w.latin)).toEqual(['köñül', 'taġıġa', 'baradurmin']);
    expect(res.words[1].morphemes.map((m) => m.role)).toEqual(['root', 'person', 'person']);
    expect(res.words[2].morphemes.map((m) => m.role)).toEqual(['root', 'tense', 'person']);
  });

  test('translates "Senin kitabını okudum." with possessive + accusative & past verb', () => {
    const res = translateTurkishToChagatai('Senin kitabını okudum.', {
      lexicon: compactLexicon,
    });
    expect(res.words[0].latin).toBe('seniñ');
    expect(res.words[1].latin.startsWith('kitāb')).toBe(true);
    expect(res.words[1].morphemes.length).toBeGreaterThanOrEqual(2);
    expect(res.words[2].latin).toBe('oḳudum');
    expect(res.words[2].morphemes.map((m) => m.role)).toEqual(['root', 'tense', 'person']);
  });

  test('translates "Büyük şehirde iyi dostlar var." cleanly', () => {
    const res = translateTurkishToChagatai('Büyük şehirde iyi dostlar var.', {
      lexicon: compactLexicon,
    });
    expect(res.words.map((w) => w.latin)).toEqual([
      'uluġ',
      'şaharda',
      'yaxşı',
      'dostlar',
      'bar',
    ]);
    expect(res.words[1].morphemes.map((m) => m.role)).toEqual(['root', 'person']);
    expect(res.words[3].morphemes.map((m) => m.role)).toEqual(['root', 'person']);
  });

  test('uses 10,489-entry scholarly lexicon for uncommon Turkish words', () => {
    const res = translateTurkishToChagatai('altın', { lexicon: compactLexicon });
    expect(res.words[0].latin).toBe('altun');
    expect(res.words[0].arabic).toBe('آلتون');
  });

  test('converts Chagatai Latin into Turkish speech phonetics', () => {
    expect(chagataiLatinToSpeechText('yaxşı keldiñiz, hâliñiz neçükdür?')).toBe(
      'yahşı keldiniz, haliniz neçükdür?',
    );
  });

  test('preserves proper nouns ("Arda", "Arda\'ya", "Merhaba Arda, nasılsın?", "İstanbul\'da") without over-stripping', () => {
    const arda = translateTurkishToChagatai('Arda', { lexicon: compactLexicon });
    expect(arda.words.length).toBe(1);
    expect(arda.words[0].latin).toBe('Arda');
    expect(arda.words[0].arabic).toBe('آردا');
    expect(arda.words[0].matchType).toBe('proper');
    expect(arda.words[0].morphemes[0].label).toBe('özel isim');

    const ardaya = translateTurkishToChagatai("Arda'ya", { lexicon: compactLexicon });
    expect(ardaya.words.length).toBe(1);
    expect(ardaya.words[0].latin).toBe('Ardaġa');
    expect(ardaya.words[0].arabic).toBe('آرداغا');
    expect(ardaya.words[0].matchType).toBe('proper');
    expect(ardaya.words[0].morphemes.map((m) => m.latin)).toEqual(['Arda', '-ġa']);

    const ardanin = translateTurkishToChagatai("Arda'nın", { lexicon: compactLexicon });
    expect(ardanin.words[0].latin).toBe('Ardanıñ');
    expect(ardanin.words[0].arabic).toBe('آردانینگ');

    const istanbulda = translateTurkishToChagatai("İstanbul'da", { lexicon: compactLexicon });
    expect(istanbulda.words[0].latin).toBe('İstanbulda');
    expect(istanbulda.words[0].arabic).toBe('استانبولدا');

    const greeting = translateTurkishToChagatai('Merhaba Arda, nasılsın?', {
      lexicon: compactLexicon,
    });
    expect(greeting.words[0].latin).toBe('selām');
    expect(greeting.words[1].latin).toBe('Arda');
    expect(greeting.words[1].arabic).toBe('آردا');
    expect(greeting.words[1].matchType).toBe('proper');
    expect(greeting.words[2].latin).toBe('neçük sin');

    const dora = translateTurkishToChagatai('Dora', { lexicon: compactLexicon });
    expect(dora.words[0].latin).toBe('Dora');
    expect(dora.words[0].matchType).toBe('proper');
  });

  test('keeps common words ("sonra", "Deniz çok güzel") translating normally', () => {
    const sonra = translateTurkishToChagatai('sonra', { lexicon: compactLexicon });
    expect(sonra.words[0].latin).toBe('soñra');
    expect(sonra.words[0].arabic).toBe('سونگرا');

    const deniz = translateTurkishToChagatai('Deniz çok güzel', { lexicon: compactLexicon });
    expect(deniz.words[0].latin).toBe('teñiz');
    expect(deniz.words[0].arabic).toBe('تینگیز');
    expect(deniz.words[1].latin).toBe('köp');
    expect(deniz.words[2].latin).toBe('körklüg');
  });

  test('translates "Azra hatun baş tacım" with proper noun + green person morpheme on softened "tacım"', () => {
    const res = translateTurkishToChagatai('Azra hatun baş tacım', {
      lexicon: compactLexicon,
    });

    expect(res.words.length).toBe(4);
    expect(res.words[0].latin).toBe('Azra');
    expect(res.words[0].arabic).toBe('آزرا');
    expect(res.words[0].matchType).toBe('proper');

    expect(res.words[1].latin).toBe('ḫātūn');
    expect(res.words[1].arabic).toBe('خاتون');

    expect(res.words[2].latin).toBe('baş');
    expect(res.words[2].arabic).toBe('باش');

    expect(res.words[3].latin).toBe('tācım');
    expect(res.words[3].arabic).toBe('تاجیم');
    expect(res.words[3].morphemes.map((m) => m.role)).toEqual(['root', 'person']);
    expect(res.words[3].morphemes.map((m) => m.arabic)).toEqual(['تاج', 'یم']);

    const personSpan = res.sourceSpans.find((s) => s.role === 'person');
    expect(personSpan?.text).toBe('ım');
  });

  test('pickTurkicVoice selects Turkish/Turkic voices and returns null for English-only lists', () => {
    const onlyEnglish = [
      { lang: 'en-US', name: 'English (America)' },
      { lang: 'en-GB', name: 'Google UK English Female' },
      { lang: 'de-DE', name: 'Deutsch' },
    ];
    expect(pickTurkicVoice(onlyEnglish)).toBeNull();

    const withTurkish = [
      { lang: 'en-US', name: 'English (America)' },
      { lang: 'tr-TR', name: 'Yelda' },
    ];
    expect(pickTurkicVoice(withTurkish)?.lang).toBe('tr-TR');

    const withAzerbaijani = [
      { lang: 'en-US', name: 'English (America)' },
      { lang: 'az-AZ', name: 'Azerbaijani' },
    ];
    expect(pickTurkicVoice(withAzerbaijani)?.lang).toBe('az-AZ');

    const withUzbek = [
      { lang: 'en-US', name: 'English (America)' },
      { lang: 'uz-UZ', name: 'Uzbek' },
    ];
    expect(pickTurkicVoice(withUzbek)?.lang).toBe('uz-UZ');
  });

  test('exposes all 14 offline ONNX TTS voices and tailored language-pair voice groups', () => {
    expect(DEFAULT_TTS_VOICE).toBe('uzb');
    expect(TTS_VOICES.length).toBe(14);
    expect(TTS_VOICES.map((v) => v.id)).toEqual([
      'uzb',
      'azj',
      'tahmaz',
      'crh',
      'uig',
      'tur_dfki',
      'azb',
      'gag',
      'tuk',
      'alt',
      'kjh',
      'sah',
      'kir',
      'kaz',
    ]);

    // Chagatai group (5 voices, default Özbekçe)
    expect(getDefaultVoiceForPair('tr-chg')).toBe('uzb');
    expect(TTS_VOICE_GROUPS['tr-chg']).toEqual(['uzb', 'azj', 'tahmaz', 'crh', 'uig']);
    expect(getVoicesForPair('tr-chg').map((v) => v.label)).toEqual([
      'Özbekçe',
      'Azerbaycanca',
      'Tahmazca',
      'Kırım Tatarcası',
      'Uygurca',
    ]);

    // Ottoman Turkish group (6 voices, default Türkçe Piper DFKI 60.3 MB)
    expect(getDefaultVoiceForPair('tr-ota')).toBe('tur_dfki');
    expect(TTS_VOICE_GROUPS['tr-ota']).toEqual(['tur_dfki', 'azj', 'azb', 'gag', 'tuk', 'crh']);
    expect(getVoicesForPair('tr-ota').map((v) => v.label)).toEqual([
      'Türkçe',
      'Azerbaycanca',
      'Tebriz Türkçesi',
      'Gagauzca',
      'Türkmence',
      'Kırım Tatarcası',
    ]);

    // Old Turkic / Göktürk group (8 voices, default Türkçe Piper DFKI + 7 Siberian/Steppe/Karluk voices)
    expect(getDefaultVoiceForPair('tr-otk')).toBe('tur_dfki');
    expect(TTS_VOICE_GROUPS['tr-otk']).toEqual([
      'tur_dfki',
      'alt',
      'kjh',
      'sah',
      'kir',
      'kaz',
      'uzb',
      'uig',
    ]);
    expect(getVoicesForPair('tr-otk').map((v) => v.label)).toEqual([
      'Türkçe',
      'Altayca',
      'Hakasça',
      'Saha / Yakutça',
      'Kırgızca',
      'Kazakça',
      'Özbekçe',
      'Uygurca',
    ]);

    const tur = getVoicesForPair('tr-ota')[0];
    expect(tur.id).toBe('tur_dfki');
    expect(tur.engine).toBe('piper');
    expect(tur.sizeLabel).toBe('60.3 MB');
    expect(tur.sizeBytes).toBe(63_201_294);

    for (const v of TTS_VOICES) {
      if (v.engine === 'mms') {
        expect(v.sizeLabel).toBe('109.0 MB');
        expect(v.sizeBytes).toBeGreaterThan(114_000_000);
      }
    }
  });

  test('adaptChagataiForVoice converts Latin/Arabic accurately for all 14 Turkic voice models and matches real vocab.json files', () => {
    const sample = 'yaxşı keldiñiz, hâliñiz neçükdür?';
    const modelsRoot = path.resolve(import.meta.dir, '../../../public/models/tts');

    // 1. Uzbek Cyrillic (uzb — default for Chagatai & Göktürk)
    const uzbText = adaptChagataiForVoice(sample, 'uzb');
    expect(uzbText).toBe('яхши келдингиз ҳалингиз нечукдур');
    expect(adaptChagataiForVoice('köñül taġıġa oḳudum erdem ḫātūn', 'uzb')).toBe(
      'кўнгул тағиға оқудум эрдем хатун',
    );

    // 2 & 3. Azerbaijani Latin (azj & tahmaz)
    const azText = adaptChagataiForVoice(sample, 'azj');
    const tahmazText = adaptChagataiForVoice(sample, 'tahmaz');
    expect(azText).toBe('yaxşı kəldiniz haliniz nəçükdür');
    expect(tahmazText).toBe(azText);
    expect(adaptChagataiForVoice('taġ oḳudum ḫātūn bėrmek', 'azj')).toBe(
      'tağ oqudum xatun bermək',
    );

    // 4. Crimean Tatar Cyrillic (crh)
    const crhText = adaptChagataiForVoice(sample, 'crh');
    expect(crhText.startsWith('яхшы ')).toBe(true);
    expect(crhText).toContain('нъ'); // ñ -> нъ
    expect(adaptChagataiForVoice('taġ oḳudum can çeçek şahar', 'crh')).toBe(
      'тагъ окъудум джан чечек шахар',
    );

    // 5. Modern Uyghur Arabic-Persian (uig) — vowel-initial hamza ئ rule!
    expect(adaptChagataiForVoice('altun', 'uig')).toBe('ئالتۇن');
    expect(adaptChagataiForVoice('oḳudum', 'uig')).toBe('ئوقۇدۇم');
    expect(adaptChagataiForVoice('ulus', 'uig')).toBe('ئۇلۇس');
    expect(adaptChagataiForVoice('erdem', 'uig')).toBe('ئەردەم');
    const uigSample = adaptChagataiForVoice(sample, 'uig');
    expect(uigSample).toContain('ڭ'); // ñ -> ڭ
    expect(uigSample).toContain('ش'); // ş -> ش
    expect(uigSample).toContain('چ'); // ç -> چ

    // 6. South Azerbaijani / Tebriz (azb) — normalizes Ottoman Arabic directly when provided, else Latin->Perso-Arabic
    expect(
      adaptChagataiForVoice('hoş geldiniz, hâliniz nasıldır?', 'azb', 'خوش كلدڭز، حالڭز نصلدر؟'),
    ).toBe('خوش کلدنگز حالنگز نصلدر');
    const azbFallback = adaptChagataiForVoice('vatan sevgisi ve adalet', 'azb');
    expect(azbFallback.length).toBeGreaterThan(8);
    expect(azbFallback).not.toContain('ك');
    expect(azbFallback).not.toContain('ي');

    // 7. Gagauz Latin (gag)
    expect(adaptChagataiForVoice('yaxşı keldiñiz, dağ oḳudum', 'gag')).toBe(
      'yahşı keldiniz daa okudum',
    );

    // 8. Turkmen Latin (tuk): y->ý, ı->y, ñ->ň, v->w, c->j
    expect(adaptChagataiForVoice('vatan can yaxşı keldiñiz', 'tuk')).toBe(
      'watan jan ýahşy keldiňiz',
    );

    // 9-13. Siberian & Steppe Cyrillic voices (alt, kjh, sah, kir, kaz)
    expect(adaptChagataiForVoice('köñül can türk', 'alt')).toBe('кӧҥӱл јан тӱрк');
    expect(adaptChagataiForVoice('köñül taġ can türk', 'kjh')).toBe('кӧңӱл тағ ҷан тӱрк');
    expect(adaptChagataiForVoice('köñül taġ türk hān', 'sah')).toBe('көҥүл таҕ түрк һан');
    expect(adaptChagataiForVoice('köñül can türk', 'kir')).toBe('көңүл жан түрк');
    expect(adaptChagataiForVoice('köñül taġ oḳu çeçek türk', 'kaz')).toBe(
      'көңүл тағ оқұ шешек түрк',
    );

    // Verify every single emitted character is inside each real exported vocab.json!
    if (fs.existsSync(modelsRoot)) {
      for (const voice of TTS_VOICES) {
        const vocabData = JSON.parse(
          fs.readFileSync(path.join(modelsRoot, voice.id, 'vocab.json'), 'utf8'),
        ) as VitsVocabData;

        if (voice.engine === 'piper') {
          const ipa = turkishToPiperIpa(
            "Hoş geldiniz, hâliniz nasıldır? İstanbul'da gönül dağı çok güzeldir; devlet ü vatan içün!",
          );
          expect(ipa.length).toBeGreaterThan(20);
          const idMap = vocabData.phoneme_id_map ?? {};
          for (const ch of ipa) {
            expect(Array.isArray(idMap[ch])).toBe(true);
          }
          const encoded = tokenizePiper(ipa, vocabData);
          expect(encoded.ids[0]).toBe(1); // BOS ^
          expect(encoded.ids[encoded.ids.length - 1]).toBe(2); // EOS $
          expect(encoded.input).toBeInstanceOf(BigInt64Array);
          expect(encoded.inputLengths[0]).toBe(BigInt(encoded.ids.length));
        } else {
          const adapted = adaptChagataiForVoice(
            'yaxşı keldiñiz, hâliñiz neçükdür? altun taġ oḳudum ulus erdem ḫātūn vatan can',
            voice.id,
          );
          expect(adapted.length).toBeGreaterThan(10);
          const vocab = vocabData.vocab ?? {};
          for (const ch of adapted) {
            expect(typeof vocab[ch]).toBe('number');
          }
        }
      }
    }
  });

  test('turkishToPiperIpa and splitPiperSentences follow authentic espeak-ng -v tr prosody rules', () => {
    // 1. ö MUST map to œ (never ø)
    const gonulIpa = turkishToPiperIpa('gönül');
    expect(gonulIpa).toContain('œ');
    expect(gonulIpa).toContain('ɟ'); // front g -> ɟ
    expect(gonulIpa).toContain('ø'); // closed final ü -> ø

    // 2. Back g MUST map to IPA 'ɡ' (U+0261), NEVER ASCII 'g'
    const garipIpa = turkishToPiperIpa('garip');
    expect(garipIpa).toContain('\u0261');
    expect(garipIpa).not.toContain('g');

    // 3. Soft-g lengthens vowel, â -> aː, k stays k
    expect(turkishToPiperIpa('dağ')).toContain('aː');
    expect(turkishToPiperIpa('hâliniz')).toContain('aː');
    expect(turkishToPiperIpa('kitap')).toContain('k');

    // 4. Ottoman izafet " ü " conjunction merges cleanly onto previous word
    const izafetIpa = turkishToPiperIpa('Devlet ü vatan içün');
    expect(izafetIpa.split(' ').length).toBe(3);

    // 5. Comma is NEVER split — stays inside one clause for natural prosody!
    const singleWithComma = splitPiperSentences('Hoş geldiniz, hâliniz nasıldır?');
    expect(singleWithComma).toEqual([
      { text: 'Hoş geldiniz, hâliniz nasıldır?', pauseMs: 0 },
    ]);
    expect(turkishToPiperIpa(singleWithComma[0].text)).toContain(',');

    // 6. Sentence-ending punctuation (. ? ! ;) splits cleanly with 280ms / 360ms pauses
    const multi = splitPiperSentences(
      'Devlet ü vatan içün; güzel bir kitap okuyorum. Hoş geldiniz, hâliniz nasıldır?',
    );
    expect(multi).toEqual([
      { text: 'Devlet ü vatan içün;', pauseMs: 280 },
      { text: 'güzel bir kitap okuyorum.', pauseMs: 360 },
      { text: 'Hoş geldiniz, hâliniz nasıldır?', pauseMs: 0 },
    ]);
  });

  test('tokenizeVits encodes blank-interleaved [0, c1, 0, c2, ..., 0] BigInt64Array + attention_mask', () => {
    const sampleVocab: VitsVocabData = {
      vocab: { a: 26, l: 31, t: 1, u: 28, n: 13, ' ': 5 },
      add_blank: true,
      sampling_rate: 16000,
      pad_id: 0,
    };

    const encoded = tokenizeVits('altun', sampleVocab);
    expect(encoded.ids).toEqual([0, 26, 0, 31, 0, 1, 0, 28, 0, 13, 0]);
    expect(encoded.inputIds).toBeInstanceOf(BigInt64Array);
    expect(encoded.attentionMask).toBeInstanceOf(BigInt64Array);
    expect(encoded.inputIds.length).toBe(11);
    expect(encoded.attentionMask.length).toBe(11);
    expect(Array.from(encoded.inputIds)).toEqual([0n, 26n, 0n, 31n, 0n, 1n, 0n, 28n, 0n, 13n, 0n]);
    expect(Array.from(encoded.attentionMask).every((v) => v === 1n)).toBe(true);
  });
});
