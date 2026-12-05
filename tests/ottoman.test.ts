import { describe, expect, test } from 'bun:test';
import fs from 'node:fs';
import path from 'node:path';
import type { CompactLexicon } from '../src/types';
import { translateTurkishToOttoman } from '../src/engine/pairs/tr-ota/translate';

const otaLexiconPath = path.resolve(import.meta.dir, '../data/lexicon-tr-ota.min.json');
const otaLexicon = JSON.parse(fs.readFileSync(otaLexiconPath, 'utf8')) as CompactLexicon;

describe('@cagatay-sama/translator Ottoman Turkish (tr-ota) engine', () => {
  test('translates canonical greeting "Hoş geldiniz, hâliniz nasıldır?" with Oğuz Ottoman morphology', () => {
    const res = translateTurkishToOttoman('Hoş geldiniz, hâliniz nasıldır?', {
      lexicon: otaLexicon,
    });

    expect(res.lexiconLoaded).toBe(true);
    expect(res.words.length).toBe(4);
    expect(res.words[0].arabic).toBe('خوش');
    expect(res.words[1].arabic).toBe('كلدیكز');
    expect(res.words[1].trailingPunctArabic).toBe('،');
    expect(res.words[1].morphemes.map((m) => m.role)).toEqual(['root', 'tense', 'person']);
    expect(res.words[2].arabic).toBe('حالكز');
    expect(res.words[2].morphemes.map((m) => m.role)).toEqual(['root', 'person']);
    expect(res.words[3].arabic).toBe('نصلدر');
    expect(res.words[3].trailingPunctArabic).toBe('؟');
    expect(res.words[3].morphemes.map((m) => m.role)).toEqual(['root', 'copula']);
  });

  test('disambiguates critical Ottoman homographs (dağ, su, hoş, hekim, gönül, Türkçe)', () => {
    const res = translateTurkishToOttoman('dağ su hoş hekim gönül Türkçe', {
      lexicon: otaLexicon,
    });
    expect(res.words.map((w) => w.arabic)).toEqual([
      'طاغ',
      'صو',
      'خوش',
      'حكیم',
      'كوكل',
      'توركجه',
    ]);
  });

  test('translates "Güzel bir kitap okuyorum." with -yor -> یور and 1SG person -م', () => {
    const res = translateTurkishToOttoman('Güzel bir kitap okuyorum.', {
      lexicon: otaLexicon,
    });
    expect(res.words.map((w) => w.arabic)).toEqual(['كوزل', 'بر', 'كتاب', 'اوقویورم']);
    expect(res.words[3].morphemes.map((m) => m.role)).toEqual(['root', 'tense', 'person']);
  });

  test('translates "İstanbul\'da deniz çok güzeldir." preserving proper noun without apostrophe in Arabic script', () => {
    const res = translateTurkishToOttoman("İstanbul'da deniz çok güzeldir.", {
      lexicon: otaLexicon,
    });
    expect(res.words[0].arabic).toBe('استانبولده');
    expect(res.words[0].matchType).toBe('proper');
    expect(res.words[0].morphemes.map((m) => m.role)).toEqual(['root', 'person']);
    expect(res.words[1].arabic).toBe('دكز');
    expect(res.words[2].arabic).toBe('چوق');
    expect(res.words[3].arabic).toBe('كوزلدر');
    expect(res.words[3].morphemes.map((m) => m.role)).toEqual(['root', 'copula']);
  });

  test('translates "Vatan sevgisi ve adalet devletin temelidir." with possessive, genitive and copula', () => {
    const res = translateTurkishToOttoman('Vatan sevgisi ve adalet devletin temelidir.', {
      lexicon: otaLexicon,
    });
    expect(res.words[0].arabic).toBe('وطن');
    expect(res.words[1].arabic).toBe('محبتی');
    expect(res.words[2].arabic).toBe('و');
    expect(res.words[3].arabic).toBe('عدالت');
    expect(res.words[4].arabic).toBe('دولتك');
    expect(res.words[5].arabic).toBe('تملیدر');
    expect(res.words[5].morphemes.map((m) => m.role)).toEqual(['root', 'person', 'copula']);
  });

  test('translates "Gönlümdeki sözleri mektupta yazdım." with -ta -> ده and ZWNJ after silent he', () => {
    const res = translateTurkishToOttoman('Gönlümdeki sözleri mektupta yazdım.', {
      lexicon: otaLexicon,
    });
    expect(res.words[0].arabic).toBe('كوكلمده\u200Cكی');
    expect(res.words[1].arabic).toBe('سوزلری');
    expect(res.words[2].arabic).toBe('مكتوبده');
    expect(res.words[3].arabic).toBe('یازدم');
    expect(res.words[3].morphemes.map((m) => m.role)).toEqual(['root', 'tense', 'person']);
  });

  test('preserves proper nouns ("Arda", "Arda\'ya", "Azra hatun baş tacım") cleanly', () => {
    const arda = translateTurkishToOttoman('Arda', { lexicon: otaLexicon });
    expect(arda.words[0].latin).toBe('Arda');
    expect(arda.words[0].arabic).toBe('آردا');
    expect(arda.words[0].matchType).toBe('proper');

    const ardaya = translateTurkishToOttoman("Arda'ya", { lexicon: otaLexicon });
    expect(ardaya.words[0].arabic).toBe('آردایه');
    expect(ardaya.words[0].matchType).toBe('proper');
    expect(ardaya.words[0].morphemes.map((m) => m.role)).toEqual(['root', 'person']);

    const azra = translateTurkishToOttoman('Azra hatun baş tacım', { lexicon: otaLexicon });
    expect(azra.words[0].arabic).toBe('عذرا');
    expect(azra.words[1].arabic).toBe('خاتون');
    expect(azra.words[2].arabic).toBe('باش');
    expect(azra.words[3].arabic).toBe('تاجم');
    expect(azra.words[3].morphemes.map((m) => m.role)).toEqual(['root', 'person']);
  });
});
