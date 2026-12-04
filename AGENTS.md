# AGENTS.md — AI Coding Agent Engineering Handbook

This document defines the strict architectural, linguistic, UI, and verification rules for AI coding agents (Claude, Gemini, Codex, Cursor, Antigravity, etc.) working inside **`@cagatay-sama/translator`** (`https://github.com/wwardaww/cagatay-translation`).

---

## 1. Repository Map

```text
.
├── src/
│   ├── index.ts                     # Public library exports
│   ├── types.ts                     # Strict TypeScript interfaces (0 any)
│   ├── CagatayTranslator.tsx        # Self-contained drop-in React component
│   ├── engine/
│   │   ├── lexicon.ts               # CompactLexicon lazy loader, cache & ranked O(1) lookup
│   │   ├── arabicScript.ts          # Latin->Chagatai Arabic converter, ZWJ span joiner, RTL/LTR syllabifier
│   │   ├── morphology.ts            # Phrase/core tables, TR verb/noun suffix analyzer, proper nouns, softening reversal
│   │   └── translator.ts            # Tokenizer & end-to-end translateTurkishToChagatai() pipeline
│   ├── speech/
│   │   └── speak.ts                 # Turkic-only Web Speech API helper (pickTurkicVoice, waitForVoices)
│   └── styles/
│       └── translator.css           # Scoped `.cs-tr-*` CSS (zero Tailwind / external UI framework deps)
├── data/
│   └── lexicon-tr-chg.min.json      # 10,489 scholarly Chagatai entries / 15,484 TR lookup keys (~300 KB gzip)
├── docs/
│   ├── guidelines.md                # 7-chapter Classical Chagatai grammar & orthography reference
│   └── ADDING-A-LANGUAGE.md         # Blueprint for adding new language pairs (tr-ota, tr-otk)
├── assets/
│   └── logo.png                     # Official Çağatay-Sama mascot artwork
└── tests/
    └── translator.test.ts           # Bun unit & regression tests
```

---

## 2. Linguistic Non-Negotiables (Read `docs/guidelines.md` First!)

1. **NEVER invent or hallucinate Chagatai vocabulary or Arabic spellings.** Every new lexical item must come from a verified primary Turkological source cited in `README.md` or `docs/guidelines.md`.
2. **Respect Classical Chagatai (Karluk) Grammar Rules:**
   - Word-initial `d-→t-`, `g-→k-`, `v-→b-` (`dağ→taġ`, `gel→kel`, `var→bar`, `ol→bol`, `ver→bėr`).
   - Preserve velar/uvular distinction (`ḳ/q` vs `k`, `ġ` vs `g`) and nasal `ñ` (`نگ`/`ڭ`).
   - **Zero pronominal `n` after 3SG possessive:** `dağına → taġıġa` (NOT `taġına`), `sözünden → sözidin`.
   - **Negative aorist is ALWAYS `-mas / -mes`** (never Oğuz `-maz / -mez`).
   - **1PL definite past is ALWAYS rounded `-duḳ / -dük`** (`keldük`, `alduḳ`).
   - **Ablative is ALWAYS unrounded `-dın / -din / -tın / -tin`**.
   - **Interrogative particle is ALWAYS rounded `mu / mü`**.
   - **Arabic-Persian loanwords without `k/g` take back-vowel suffixes** (`şaharda`, `tācım`, `ʿālemġa`).
3. **Proper Noun & Consonant-Softening Integrity:**
   - Never strip suffixes off apostrophe-separated proper noun stems (`Arda'ya → Ardaġa / آرداغا`).
   - Never over-strip bare 1-letter vowel suffixes off capitalized words onto short (`<= 3`) or consonant-softened stems (`Arda`, `Azra`, `Dora`).
   - Keep reverse Turkish consonant softening working for common nouns (`tacım → taç → tācım`, `kitabını → kitāb`, `yüreği → yürek`).
   - Do NOT add common Turkish nouns (`deniz`, `gül`, `kaya`, `aslan`) to `UNAMBIGUOUS_PROPER_NAMES`.
4. **Preserve BiDi & Cursive Arabic Joining:**
   - Whenever coloring adjacent Arabic morphemes in separate `<span>` elements, always route through `buildJoinedArabicSpans()` so ZWJ (`\u200D`) preserves cursive ligatures across span boundaries.

---

## 3. Speech, Clipboard & UI Rules

- **TTS (`src/speech/speak.ts`):** NEVER allow `window.speechSynthesis` to silently speak Chagatai with an English voice. Always await `waitForVoices()` and filter through `pickTurkicVoice()` (`tr*` → `az/uz/kk/ky/tk` → `null` with friendly Turkish error notice). Preserve the optional `onSpeak` prop for custom TTS adapters.
- **Clipboard (`Kopyala`):** Copy ONLY pure Chagatai Arabic (`translation.fullArabic.trim()`), never Latin ruby text. Keep the button width stable (`white-space: nowrap`) so clicking never wraps lines.
- **Scoped CSS (`src/styles/translator.css`):** Prefix all classes with `.cs-tr-*`. Do NOT introduce Tailwind classes or external CSS dependencies.
- **Keep Core Engine Headless:** Never reference `window` or `document` inside `src/engine/*`.

---

## 4. Mandatory Verification Gates (Before Any PR)

Every change MUST pass BOTH checks with zero warnings/errors:

```bash
npx tsc --noEmit   # Strict TS: 0 errors, 0 `any`
bun test           # All unit & regression tests passing (add tests for every fix!)
```
