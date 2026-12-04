import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CagatayTranslatorProps, CompactLexicon, TranslatedWord } from './types';
import { buildJoinedArabicSpans } from './engine/arabicScript';
import { loadCompactLexicon } from './engine/lexicon';
import { translateTurkishToChagatai } from './engine/translator';
import {
  chagataiLatinToSpeechText,
  isSpeechSupported,
  speakChagatai,
  stopSpeaking,
} from './speech/speak';
import './styles/translator.css';

const DEFAULT_SAMPLE = 'Hoş geldiniz, hâliniz nasıldır?';

const QUICK_SAMPLES = [
  'Hoş geldiniz, hâliniz nasıldır?',
  'Gönül dağına gidiyorum.',
  'Senin kitabını okudum.',
  'Büyük şehirde iyi dostlar var.',
];

function RubyWordBlock({
  word,
  syllablesRtl,
}: {
  word: TranslatedWord;
  syllablesRtl: boolean;
}) {
  const joinedArabic = useMemo(() => buildJoinedArabicSpans(word.morphemes), [word.morphemes]);
  const syllables = syllablesRtl ? word.syllablesRtl : word.syllablesLtr;

  return (
    <div className="cs-tr-ruby-word">
      <div className="cs-tr-ruby-top" lang="tr">
        {syllables.length > 0 ? (
          syllables.map((syl, idx) => (
            <React.Fragment key={`${syl.text}-${idx}`}>
              {idx > 0 && syllablesRtl ? <span className="cs-tr-ruby-dot">·</span> : null}
              <span className={`cs-tr-dark--${syl.role}`}>{syl.text}</span>
            </React.Fragment>
          ))
        ) : (
          <span className="cs-tr-dark--root">{word.latin}</span>
        )}
      </div>
      <div className="cs-tr-ruby-arabic" lang="chg" dir="rtl">
        {joinedArabic.map((sp, idx) => (
          <span key={idx} className={`cs-tr-dark--${sp.role}`}>
            {sp.text}
          </span>
        ))}
        {word.trailingPunctArabic ? (
          <span className="cs-tr-dark--root">{word.trailingPunctArabic}</span>
        ) : null}
      </div>
    </div>
  );
}

export function CagatayTranslator({
  initialText = DEFAULT_SAMPLE,
  value,
  onChange,
  onTranslate,
  onSyllablesRtlChange,
  lexiconUrl = '/data/lexicon-tr-chg.min.json',
  lexicon: providedLexicon,
  githubUrl = 'https://github.com/wwardaww/cagatay-translation',
  hideHeader = false,
  maxLength = 500,
  onSpeak,
  className = '',
}: CagatayTranslatorProps) {
  const [internalText, setInternalText] = useState(initialText);
  const text = value !== undefined ? value : internalText;

  const [loadedLexicon, setLoadedLexicon] = useState<CompactLexicon | null>(
    providedLexicon ?? null,
  );
  const [syllablesRtl, setSyllablesRtl] = useState(true);
  const [copied, setCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);

  const backdropRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const isPristineDefaultRef = useRef<boolean>(
    value === undefined && initialText === DEFAULT_SAMPLE,
  );

  // Sync external initialText if uncontrolled and initialText changes meaningfully
  useEffect(() => {
    if (value === undefined && initialText) {
      setInternalText(initialText);
    }
  }, [initialText, value]);

  // Lazily fetch the compact 10,489-entry scholarly lexicon
  useEffect(() => {
    if (providedLexicon) {
      setLoadedLexicon(providedLexicon);
      return;
    }
    let cancelled = false;
    loadCompactLexicon(lexiconUrl)
      .then((lex) => {
        if (!cancelled) setLoadedLexicon(lex);
      })
      .catch(() => {
        // Core vocabulary + morphological engine still runs seamlessly offline
      });
    return () => {
      cancelled = true;
    };
  }, [lexiconUrl, providedLexicon]);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  const translation = useMemo(
    () => translateTurkishToChagatai(text, { lexicon: loadedLexicon }),
    [text, loadedLexicon],
  );

  useEffect(() => {
    onTranslate?.(translation);
  }, [translation, onTranslate]);

  useEffect(() => {
    onSyllablesRtlChange?.(syllablesRtl);
  }, [syllablesRtl, onSyllablesRtlChange]);

  const handleTextChange = useCallback(
    (next: string) => {
      isPristineDefaultRef.current = false;
      const clamped = next.slice(0, maxLength);
      if (value === undefined) {
        setInternalText(clamped);
      }
      onChange?.(clamped);
    },
    [maxLength, onChange, value],
  );

  const handleFirstDefaultSelect = useCallback(() => {
    if (isPristineDefaultRef.current && text === DEFAULT_SAMPLE) {
      isPristineDefaultRef.current = false;
      window.requestAnimationFrame(() => {
        textareaRef.current?.select();
      });
    }
  }, [text]);

  const handleScrollSync = useCallback(() => {
    if (backdropRef.current && textareaRef.current) {
      backdropRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  }, []);

  const handleCopy = useCallback(async () => {
    const payload = translation.fullArabic.trim();
    if (!payload) return;
    try {
      await navigator.clipboard.writeText(payload);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      const area = document.createElement('textarea');
      area.value = payload;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  }, [translation.fullArabic]);

  const handleSpeak = useCallback(async () => {
    setSpeechNotice(null);
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
      return;
    }

    if (onSpeak) {
      setIsSpeaking(true);
      try {
        await onSpeak({
          latin: translation.fullLatin,
          speechText: chagataiLatinToSpeechText(translation.fullLatin),
          arabic: translation.fullArabic,
        });
      } finally {
        setIsSpeaking(false);
      }
      return;
    }

    if (!isSpeechSupported()) {
      setSpeechNotice('Tarayıcınız sesli okuma özelliğini desteklemiyor.');
      return;
    }

    await speakChagatai(translation.fullLatin, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: (msg) => {
        setIsSpeaking(false);
        setSpeechNotice(msg);
      },
    });
  }, [isSpeaking, onSpeak, translation.fullArabic, translation.fullLatin]);

  const charCount = text.length;
  const nearLimit = charCount >= Math.floor(maxLength * 0.9);

  return (
    <div className={`cs-tr-root ${className}`.trim()}>
      <section className="cs-tr-main-band" aria-label="Türkçeden Çağataycaya çeviri">
        <div className="cs-tr-container">
          {!hideHeader ? (
            <div className="cs-tr-header">
              <div className="cs-tr-title-group">
                <h1 className="cs-tr-title">Türkçeden Çağataycaya çeviri</h1>
                <p className="cs-tr-subtitle">
                  Cümleni yaz; Arap harfli yazımı, Latin okunuşu ve ekleri aşağıda.
                </p>
              </div>
              <a
                className="cs-tr-github"
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Açık kaynak — Kodu GitHub'da incele (yeni sekmede açılır)"
              >
                <span className="cs-tr-github-icon" aria-hidden="true">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="#ffffff">
                    <path d="M12 0.5C5.37 0.5 0 5.87 0 12.5c0 5.3 3.44 9.8 8.2 11.39.6.11.82-.26.82-.58v-2.04c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.74.08-.73.08-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.84 2.81 1.31 3.5 1 .11-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6.02 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.25 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.63-5.48 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.22.7.83.58C20.57 22.3 24 17.8 24 12.5 24 5.87 18.63 0.5 12 0.5Z" />
                  </svg>
                </span>
                <span className="cs-tr-github-text">
                  <span className="cs-tr-github-kicker">Açık kaynak</span>
                  <span className="cs-tr-github-label">Kodu GitHub&apos;da incele</span>
                </span>
                <span className="cs-tr-github-arrow" aria-hidden="true">
                  ↗
                </span>
              </a>
            </div>
          ) : null}

          <div className="cs-tr-tabs-bar">
            <div className="cs-tr-tabs" role="tablist" aria-label="Dil çiftleri">
              <button
                type="button"
                role="tab"
                aria-selected="true"
                className="cs-tr-tab cs-tr-tab--active"
              >
                Türkçe → Çağatayca
              </button>
              <button
                type="button"
                role="tab"
                aria-selected="false"
                disabled
                className="cs-tr-tab"
              >
                Türkçe → Osmanlıca
                <span className="cs-tr-soon-badge">Yakında</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected="false"
                disabled
                className="cs-tr-tab"
              >
                Türkçe → Göktürkçe
                <span className="cs-tr-soon-badge">Yakında</span>
              </button>
            </div>

            <div className="cs-tr-samples" aria-label="Örnek cümleler">
              <span className="cs-tr-samples-label">Örnekler:</span>
              {QUICK_SAMPLES.map((sample) => (
                <button
                  key={sample}
                  type="button"
                  className="cs-tr-sample-chip"
                  onClick={() => handleTextChange(sample)}
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>

          {/* Main Split Translator Card */}
          <div className="cs-tr-card">
            <div className="cs-tr-source-pane">
              <div className="cs-tr-pane-header">
                <label htmlFor="cs-tr-source-input" className="cs-tr-pane-label">
                  Türkçe
                </label>
                <span
                  className={`cs-tr-counter ${nearLimit ? 'cs-tr-counter--warn' : ''}`}
                  aria-live="polite"
                >
                  {charCount} / {maxLength}
                </span>
              </div>

              <div className="cs-tr-editor-wrap">
                <div
                  ref={backdropRef}
                  className="cs-tr-editor-backdrop"
                  aria-hidden="true"
                >
                  {translation.sourceSpans.map((sp, idx) => (
                    <span key={idx} className={`cs-tr-src--${sp.role}`}>
                      {sp.text}
                    </span>
                  ))}
                  {text.endsWith('\n') ? '\n ' : null}
                </div>
                <textarea
                  ref={textareaRef}
                  id="cs-tr-source-input"
                  className="cs-tr-editor-input"
                  value={text}
                  maxLength={maxLength}
                  spellCheck={false}
                  placeholder="Türkçe bir cümle yazın..."
                  onFocus={handleFirstDefaultSelect}
                  onClick={handleFirstDefaultSelect}
                  onChange={(e) => handleTextChange(e.target.value)}
                  onScroll={handleScrollSync}
                />
              </div>

              <div className="cs-tr-source-actions">
                <button
                  type="button"
                  className="cs-tr-btn-primary"
                  disabled={text.trim().length === 0}
                  onClick={() => textareaRef.current?.focus()}
                >
                  Çevir
                </button>
                <button
                  type="button"
                  className="cs-tr-btn-secondary"
                  disabled={text.length === 0}
                  onClick={() => {
                    stopSpeaking();
                    setIsSpeaking(false);
                    handleTextChange('');
                    textareaRef.current?.focus();
                  }}
                >
                  Temizle
                </button>
              </div>
            </div>

            <div className="cs-tr-divider" aria-hidden="true" />

            <div className="cs-tr-result-pane" aria-live="polite">
              <div className="cs-tr-pane-header">
                <span className="cs-tr-pane-label cs-tr-pane-label--gold">Çağatayca</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={syllablesRtl}
                  className="cs-tr-switch-btn"
                  onClick={() => setSyllablesRtl((prev) => !prev)}
                >
                  <span
                    className={`cs-tr-switch-track ${syllablesRtl ? 'cs-tr-switch-track--on' : ''}`}
                    aria-hidden="true"
                  >
                    <span className="cs-tr-switch-knob" />
                  </span>
                  <span>Heceleri sırala</span>
                </button>
              </div>

              <div className="cs-tr-ruby-area">
                {translation.words.length === 0 ? (
                  <p className="cs-tr-ruby-empty">
                    Soldaki kutuya Türkçe bir cümle yazdığında Çağatayca karşılığı burada görünür.
                  </p>
                ) : (
                  translation.words.map((word, idx) => (
                    <RubyWordBlock
                      key={`${word.source}-${idx}`}
                      word={word}
                      syllablesRtl={syllablesRtl}
                    />
                  ))
                )}
              </div>

              {speechNotice ? (
                <div className="cs-tr-status-msg" role="status">
                  {speechNotice}
                </div>
              ) : null}

              <div className="cs-tr-result-footer">
                <div className="cs-tr-legend" aria-label="Biçimbirim renk anahtarı">
                  <span className="cs-tr-legend-item">
                    <span className="cs-tr-dot cs-tr-dot--root" aria-hidden="true" />
                    Kök
                  </span>
                  <span className="cs-tr-legend-item">
                    <span className="cs-tr-dot cs-tr-dot--tense" aria-hidden="true" />
                    Zaman eki
                  </span>
                  <span className="cs-tr-legend-item">
                    <span className="cs-tr-dot cs-tr-dot--person" aria-hidden="true" />
                    Kişi eki
                  </span>
                  <span className="cs-tr-legend-item">
                    <span className="cs-tr-dot cs-tr-dot--copula" aria-hidden="true" />
                    Bildirme eki
                  </span>
                </div>

                <div className="cs-tr-action-links">
                  <button
                    type="button"
                    className="cs-tr-action-link"
                    disabled={translation.words.length === 0}
                    onClick={() => void handleSpeak()}
                  >
                    {isSpeaking ? 'Durdur' : 'Sesli dinle'}
                  </button>
                  <button
                    type="button"
                    className="cs-tr-action-link cs-tr-action-link--copy"
                    disabled={translation.words.length === 0}
                    onClick={() => void handleCopy()}
                  >
                    {copied ? 'Kopyalandı' : 'Kopyala'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Word-by-Word Morpheme Breakdown */}
          {translation.words.length > 0 ? (
            <div className="cs-tr-breakdown">
              <h2 className="cs-tr-breakdown-title">Kelime kelime</h2>
              <div className="cs-tr-word-grid">
                {translation.words.map((word, wIdx) => (
                  <article key={`${word.latin}-${wIdx}`} className="cs-tr-word-card">
                    <div className="cs-tr-word-head">
                      <div className="cs-tr-word-reading">
                        <h3 className="cs-tr-word-latin" lang="tr">
                          {word.latin}
                        </h3>
                        <span className="cs-tr-word-gloss">{word.turkishGloss}</span>
                      </div>
                      <span className="cs-tr-word-arabic" lang="chg" dir="rtl">
                        {word.arabic}
                      </span>
                    </div>

                    <div className="cs-tr-morpheme-row">
                      {word.morphemes.map((m, mIdx) => (
                        <div
                          key={`${m.latin}-${mIdx}`}
                          className={`cs-tr-morpheme-pill cs-tr-pill--${m.role}`}
                        >
                          <span className="cs-tr-pill-ar" lang="chg" dir="rtl">
                            {m.arabicDisplay}
                          </span>
                          <span className="cs-tr-pill-lat" lang="tr">
                            {m.latin}
                          </span>
                          <span className="cs-tr-pill-lbl">{m.label}</span>
                        </div>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}
