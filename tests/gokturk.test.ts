import { describe, expect, test } from 'bun:test';
import fs from 'node:fs';
import path from 'node:path';
import type { CompactLexicon } from '../src/types';
import { translateTurkishToOldTurkic } from '../src/engine/pairs/tr-otk/translate';
import { latinToOrkhonRunes, ORKHON_WORD_SEPARATOR } from '../src/engine/pairs/tr-otk/runes';

const otkLexiconPath = path.resolve(import.meta.dir, '../data/lexicon-tr-otk.min.json');
const otkLexicon = JSON.parse(fs.readFileSync(otkLexiconPath, 'utf8')) as CompactLexicon;

describe('@cagatay-sama/translator Old Turkic / Göktürkçe (tr-otk) engine', () => {
  test('encodes "türk" as exact 𐱅𐰇𐰼𐰜 (U+10C1C OEK) and NEVER emits invalid U+10C30 for ök/ük', () => {
    const turk = translateTurkishToOldTurkic('Türk milleti', { lexicon: otkLexicon });
    expect(turk.words[0].latin).toBe('türk');
    expect(turk.words[0].arabic).toBe('𐱅𐰇𐰼𐰜');
    expect(turk.words[0].arabic.includes('\u{10C1C}')).toBe(true);
    expect(turk.words[0].arabic.includes('\u{10C30}')).toBe(false);
    expect(turk.words[1].latin).toBe('budun');
    expect(turk.words[1].arabic).toBe('𐰉𐰆𐰑𐰣');
    expect(turk.fullArabic).toBe(`𐱅𐰇𐰼𐰜${ORKHON_WORD_SEPARATOR}𐰉𐰆𐰑𐰣`);

    // Direct rune engine also guarantees U+10C1C and zero U+10C30
    expect(latinToOrkhonRunes('türk')).toBe('𐱅𐰇𐰼𐰜');
    expect(latinToOrkhonRunes('kök')).toBe('𐰚𐰇𐰜');
    expect(latinToOrkhonRunes('türk kök küç bük').includes('\u{10C30}')).toBe(false);
  });

  test('translates "İyi söz gönüle su gibi gelir." straight into Orkhon Turkic', () => {
    const res = translateTurkishToOldTurkic('İyi söz gönüle su gibi gelir.', {
      lexicon: otkLexicon,
    });

    expect(res.lexiconLoaded).toBe(true);
    expect(res.words.map((w) => w.latin)).toEqual([
      'edgü',
      'sab',
      'köñülke',
      'subça',
      'kelir',
    ]);
    expect(res.words.map((w) => w.arabic)).toEqual([
      '𐰓𐰏𐰇',
      '𐰽𐰉',
      '𐰚𐰇𐰭𐰇𐰠𐰚𐰀',
      '𐰽𐰆𐰉𐰲𐰀',
      '𐰚𐰠𐰼',
    ]);
    expect(res.fullArabic).toBe('𐰓𐰏𐰇⁚𐰽𐰉⁚𐰚𐰇𐰭𐰇𐰠𐰚𐰀⁚𐰽𐰆𐰉𐰲𐰀⁚𐰚𐰠𐰼');
    expect(res.words[2].morphemes.map((m) => m.role)).toEqual(['root', 'person']);
    expect(res.words[4].morphemes.map((m) => m.role)).toEqual(['root', 'tense']);
  });

  test('translates Köl Tigin classic "Gece uyumadım, gündüz oturmadım." with negative past morphemes', () => {
    const res = translateTurkishToOldTurkic('Gece uyumadım, gündüz oturmadım.', {
      lexicon: otkLexicon,
    });

    expect(res.words.map((w) => w.latin)).toEqual(['tün', 'udımadım', 'küntüz', 'olurmadım']);
    expect(res.words[0].arabic).toBe('𐱅𐰇𐰤');
    expect(res.words[1].morphemes.map((m) => m.role)).toEqual(['root', 'tense', 'tense', 'person']);
    expect(res.words[2].arabic).toBe('𐰚𐰇𐰦𐰇𐰔');
    expect(res.words[3].morphemes.map((m) => m.role)).toEqual(['root', 'tense', 'tense', 'person']);
    expect(res.fullArabic.includes('\u{10C30}')).toBe(false);
  });

  test('translates "Bilge kağan gök tanrı ve yer." with verified epigraphic runes', () => {
    const res = translateTurkishToOldTurkic('Bilge kağan gök tanrı ve yer.', {
      lexicon: otkLexicon,
    });
    expect(res.words.map((w) => w.arabic)).toEqual([
      '𐰋𐰃𐰠𐰏𐰀',
      '𐰴𐰍𐰣',
      '𐰚𐰇𐰜',
      '𐱅𐰭𐰼𐰃',
      '𐱃𐰶𐰃',
      '𐰘𐰼',
    ]);
  });

  test('preserves pronominal n in 3SG possessive + locative/ablative/accusative', () => {
    const res = translateTurkishToOldTurkic('devletinde dağından kitabını', {
      lexicon: otkLexicon,
    });
    expect(res.words[0].latin).toBe('ilinte');
    expect(res.words[0].arabic).toContain('𐰦'); // nt ligature
    expect(res.words[1].latin).toBe('tagıntan');
    expect(res.words[2].latin).toBe('bitigin');
  });

  test('maps Modern TR -yor to Old Turkic aorist -(I/A)r + person', () => {
    const res = translateTurkishToOldTurkic('gidiyorum geliyorsun', {
      lexicon: otkLexicon,
    });
    expect(res.words[0].morphemes.map((m) => m.role)).toEqual(['root', 'tense', 'person']);
    expect(res.words[0].latin).toBe('barır men');
    expect(res.words[1].latin).toBe('kelir sen');
  });

  test('transcribes proper nouns ("Arda", "Arda\'ya", "İstanbul\'da") cleanly into Orkhon runes without U+10C30', () => {
    const arda = translateTurkishToOldTurkic('Arda', { lexicon: otkLexicon });
    expect(arda.words[0].matchType).toBe('proper');
    expect(arda.words[0].latin).toBe('Arda');
    expect(arda.words[0].arabic).toBe('𐰀𐰺𐰑𐰀');

    const ardaya = translateTurkishToOldTurkic("Arda'ya", { lexicon: otkLexicon });
    expect(ardaya.words[0].matchType).toBe('proper');
    expect(ardaya.words[0].morphemes.map((m) => m.role)).toEqual(['root', 'person']);
    expect(ardaya.words[0].arabic).toBe('𐰀𐰺𐰑𐰀𐰍𐰀');

    const istanbulda = translateTurkishToOldTurkic("İstanbul'da", { lexicon: otkLexicon });
    expect(istanbulda.words[0].matchType).toBe('proper');
    expect(istanbulda.words[0].morphemes.map((m) => m.role)).toEqual(['root', 'person']);
    expect(istanbulda.fullArabic.includes('\u{10C30}')).toBe(false);
    // Verify no ZWJ or tatweel ever appears in Old Turkic output
    expect(istanbulda.fullArabic.includes('\u200D')).toBe(false);
    expect(istanbulda.fullArabic.includes('ـ')).toBe(false);
  });
});
