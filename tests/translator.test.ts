import { describe, expect, test } from 'bun:test';
import fs from 'node:fs';
import path from 'node:path';
import type { CompactLexicon } from '../src/types';
import { translateTurkishToChagatai } from '../src/engine/translator';
import { chagataiLatinToSpeechText, pickTurkicVoice } from '../src/speech/speak';
import {
  DEFAULT_TTS_VOICE,
  TTS_VOICES,
  adaptChagataiForVoice,
  tokenizeVits,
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

  test('exposes exact 5 offline ONNX TTS voices in order with Özbekçe default', () => {
    expect(DEFAULT_TTS_VOICE).toBe('uzb');
    expect(TTS_VOICES.map((v) => v.id)).toEqual(['uzb', 'azj', 'tahmaz', 'crh', 'uig']);
    expect(TTS_VOICES.map((v) => v.label)).toEqual([
      'Özbekçe',
      'Azerbaycanca',
      'Tahmazca',
      'Kırım Tatarcası',
      'Uygurca',
    ]);
    for (const v of TTS_VOICES) {
      expect(v.sizeLabel).toBe('109.0 MB');
      expect(v.sizeBytes).toBeGreaterThan(114_000_000);
    }
  });

  test('adaptChagataiForVoice converts Chagatai Latin accurately for all 5 Turkic voice models', () => {
    const sample = 'yaxşı keldiñiz, hâliñiz neçükdür?';
    const modelsRoot = path.resolve(import.meta.dir, '../../../public/models/tts');

    // 1. Uzbek Cyrillic (uzb — default)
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

    // Verify every single emitted character is inside each real exported vocab.json!
    if (fs.existsSync(modelsRoot)) {
      for (const voice of TTS_VOICES) {
        const vocabData = JSON.parse(
          fs.readFileSync(path.join(modelsRoot, voice.id, 'vocab.json'), 'utf8'),
        ) as VitsVocabData;
        const adapted = adaptChagataiForVoice(
          'yaxşı keldiñiz, hâliñiz neçükdür? altun taġ oḳudum ulus erdem ḫātūn',
          voice.id,
        );
        expect(adapted.length).toBeGreaterThan(10);
        for (const ch of adapted) {
          expect(typeof vocabData.vocab[ch]).toBe('number');
        }
      }
    }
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
