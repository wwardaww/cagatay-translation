import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  CagatayTranslatorProps,
  CompactLexicon,
  LanguagePairId,
  TranslatedWord,
} from './types';
import { buildJoinedArabicSpans } from './engine/arabicScript';
import { loadCompactLexicon } from './engine/lexicon';
import { translateTurkishToChagatai } from './engine/translator';
import { translateTurkishToOttoman } from './engine/pairs/tr-ota/translate';
import { translateTurkishToOldTurkic } from './engine/pairs/tr-otk/translate';
import { ORKHON_WORD_SEPARATOR } from './engine/pairs/tr-otk/runes';
import { chagataiLatinToSpeechText, stopSpeaking } from './speech/speak';
import {
  TTS_VOICE_GROUPS,
  createEmptyCachedVoicesMap,
  deleteVoicePack,
  downloadVoicePack,
  getDefaultVoiceForPair,
  getTtsVoiceMeta,
  getVoicesForPair,
  isTtsVoiceId,
  isVoiceCached,
  listCachedVoices,
  speakWithOnnxVoice,
  stopOnnxPlayback,
  type TtsVoiceId,
} from './onnxTts';
import { VoiceFlagIcon } from './components/VoiceFlagIcon';
import './styles/translator.css';

const VOICE_STORAGE_KEY_PREFIX = 'cagatay_tts_voice_';

function readStoredVoiceForPair(pair: LanguagePairId, explicitFallback?: TtsVoiceId): TtsVoiceId {
  const allowed = TTS_VOICE_GROUPS[pair] ?? TTS_VOICE_GROUPS['tr-chg'];
  const pairDefault =
    explicitFallback && allowed.includes(explicitFallback)
      ? explicitFallback
      : getDefaultVoiceForPair(pair);
  if (typeof window === 'undefined') return pairDefault;
  try {
    const raw = window.localStorage.getItem(`${VOICE_STORAGE_KEY_PREFIX}${pair}`);
    if (isTtsVoiceId(raw) && allowed.includes(raw)) {
      return raw;
    }
    return pairDefault;
  } catch {
    return pairDefault;
  }
}

function formatMb(bytes: number): string {
  return (bytes / (1024 * 1024)).toFixed(1);
}

const DEFAULT_SAMPLE = 'Hoş geldiniz, hâliniz nasıldır?';

interface PairMeta {
  id: LanguagePairId;
  tabLabel: string;
  pageTitle: string;
  pageSubtitle: string;
  outputLabel: string;
  langAttr: 'chg' | 'ota' | 'otk';
  isRunic: boolean;
  emptyHint: string;
  copyLabel: string;
  samples: readonly string[];
}

const PAIR_CONFIG: Readonly<Record<LanguagePairId, PairMeta>> = {
  'tr-chg': {
    id: 'tr-chg',
    tabLabel: 'Türkçe → Çağatayca',
    pageTitle: 'Türkçeden Çağataycaya çeviri',
    pageSubtitle: 'Cümleni yaz; eski Türkçe harfleriyle yazımı, Latin okunuşu ve ekleri aşağıda.',
    outputLabel: 'Çağatayca',
    langAttr: 'chg',
    isRunic: false,
    emptyHint: 'Soldaki kutuya Türkçe bir cümle yazdığında Çağatayca karşılığı burada görünür.',
    copyLabel: 'Çağatayca metni kopyala',
    samples: [
      'Hoş geldiniz, hâliniz nasıldır?',
      'Gönül dağına gidiyorum.',
      'Senin kitabını okudum.',
      'Büyük şehirde iyi dostlar var.',
    ],
  },
  'tr-ota': {
    id: 'tr-ota',
    tabLabel: 'Türkçe → Osmanlıca',
    pageTitle: 'Türkçeden Osmanlıcaya çeviri',
    pageSubtitle: 'Cümleni yaz; klasik Osmanlı imlâsı, Latin okunuşu ve Oğuz ekleri aşağıda.',
    outputLabel: 'Osmanlıca',
    langAttr: 'ota',
    isRunic: false,
    emptyHint: 'Soldaki kutuya Türkçe bir cümle yazdığında Osmanlıca karşılığı burada görünür.',
    copyLabel: 'Osmanlıca metni kopyala',
    samples: [
      'Hoş geldiniz, hâliniz nasıldır?',
      "İstanbul'da deniz çok güzeldir.",
      'Güzel bir kitap okuyorum.',
      'Vatan sevgisi ve adalet devletin temelidir.',
    ],
  },
  'tr-otk': {
    id: 'tr-otk',
    tabLabel: 'Türkçe → Göktürkçe',
    pageTitle: 'Türkçeden Göktürkçeye çeviri',
    pageSubtitle: 'Cümleni yaz; Orhun tamgaları, Eski Türkçe okunuşu ve ekleri aşağıda.',
    outputLabel: 'Göktürkçe',
    langAttr: 'otk',
    isRunic: true,
    emptyHint: 'Soldaki kutuya Türkçe bir cümle yazdığında Orhun tamgalı karşılığı burada görünür.',
    copyLabel: 'Göktürkçe tamgaları kopyala',
    samples: [
      'İyi söz gönüle su gibi gelir.',
      'Gece uyumadım, gündüz oturmadım.',
      'Türk milleti büyük devleti korudu.',
      'Bilge kağan gök tanrı ve yer.',
    ],
  },
};

const PAIR_ORDER: readonly LanguagePairId[] = ['tr-chg', 'tr-ota', 'tr-otk'];

function RubyWordBlock({
  word,
  syllablesRtl,
  langAttr,
  isRunic,
}: {
  word: TranslatedWord;
  syllablesRtl: boolean;
  langAttr: 'chg' | 'ota' | 'otk';
  isRunic: boolean;
}) {
  const scriptSpans = useMemo(
    () =>
      isRunic
        ? word.morphemes.map((m) => ({ text: m.arabic, role: m.role }))
        : buildJoinedArabicSpans(word.morphemes),
    [isRunic, word.morphemes],
  );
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
      <div
        className={`cs-tr-ruby-arabic ${isRunic ? 'cs-tr-otk-script cs-tr-ruby-arabic--otk' : ''}`.trim()}
        lang={langAttr}
        dir="rtl"
      >
        {scriptSpans.map((sp, idx) => (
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
  initialPair = 'tr-chg',
  onPairChange,
  onChange,
  onTranslate,
  onSyllablesRtlChange,
  lexiconUrl = '/data/lexicon-tr-chg.min.json',
  ottomanLexiconUrl = '/data/lexicon-tr-ota.min.json',
  gokturkLexiconUrl = '/data/lexicon-tr-otk.min.json',
  lexicon: providedLexicon,
  ottomanLexicon: providedOttomanLexicon,
  gokturkLexicon: providedGokturkLexicon,
  githubUrl = 'https://github.com/wwardaww/cagatay-translation',
  hideHeader = false,
  maxLength = 500,
  onSpeak,
  ttsModelBaseUrl = '/models/tts',
  ortWasmPath = '/ort/',
  defaultTtsVoice,
  className = '',
}: CagatayTranslatorProps) {
  const [activePair, setActivePair] = useState<LanguagePairId>(initialPair);
  const [internalText, setInternalText] = useState(initialText);
  const text = value !== undefined ? value : internalText;

  const [loadedLexicon, setLoadedLexicon] = useState<CompactLexicon | null>(
    providedLexicon ?? null,
  );
  const [loadedOttomanLexicon, setLoadedOttomanLexicon] = useState<CompactLexicon | null>(
    providedOttomanLexicon ?? null,
  );
  const [loadedGokturkLexicon, setLoadedGokturkLexicon] = useState<CompactLexicon | null>(
    providedGokturkLexicon ?? null,
  );
  const [syllablesRtl, setSyllablesRtl] = useState(true);
  const [copied, setCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);

  const [selectedVoice, setSelectedVoice] = useState<TtsVoiceId>(() =>
    readStoredVoiceForPair(initialPair, defaultTtsVoice),
  );
  const [cachedVoices, setCachedVoices] = useState<Record<TtsVoiceId, boolean>>(() =>
    createEmptyCachedVoicesMap(),
  );
  const [voiceMenuOpen, setVoiceMenuOpen] = useState(false);
  const [pendingDownloadVoice, setPendingDownloadVoice] = useState<TtsVoiceId | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState<{
    percent: number;
    loadedBytes: number;
    totalBytes: number;
  }>({ percent: 0, loadedBytes: 0, totalBytes: 0 });
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const backdropRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const voiceDropdownRef = useRef<HTMLDivElement | null>(null);
  const downloadAbortRef = useRef<AbortController | null>(null);
  const isPristineDefaultRef = useRef<boolean>(
    value === undefined && initialText === DEFAULT_SAMPLE,
  );

  // Sync external initialPair if parent route/URL changes (e.g. popstate or direct route switch)
  useEffect(() => {
    if (initialPair) {
      setActivePair(initialPair);
    }
  }, [initialPair]);

  const pairVoices = useMemo(() => getVoicesForPair(activePair), [activePair]);

  // Keep selected voice aligned with the active language pair's voice group
  useEffect(() => {
    setSelectedVoice(readStoredVoiceForPair(activePair, defaultTtsVoice));
    setVoiceMenuOpen(false);
  }, [activePair, defaultTtsVoice]);

  // Sync external initialText if uncontrolled and initialText changes meaningfully
  useEffect(() => {
    if (value === undefined && initialText) {
      setInternalText(initialText);
    }
  }, [initialText, value]);

  // Lazily fetch the compact lexicon for the active language pair
  useEffect(() => {
    if (activePair === 'tr-chg') {
      if (providedLexicon) {
        setLoadedLexicon(providedLexicon);
        return;
      }
      if (loadedLexicon) return;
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
    }

    if (activePair === 'tr-ota') {
      if (providedOttomanLexicon) {
        setLoadedOttomanLexicon(providedOttomanLexicon);
        return;
      }
      if (loadedOttomanLexicon) return;
      let cancelled = false;
      loadCompactLexicon(ottomanLexiconUrl)
        .then((lex) => {
          if (!cancelled) setLoadedOttomanLexicon(lex);
        })
        .catch(() => {
          // Core Ottoman vocabulary + Oğuz morphology runs offline
        });
      return () => {
        cancelled = true;
      };
    }

    if (providedGokturkLexicon) {
      setLoadedGokturkLexicon(providedGokturkLexicon);
      return;
    }
    if (loadedGokturkLexicon) return;
    let cancelled = false;
    loadCompactLexicon(gokturkLexiconUrl)
      .then((lex) => {
        if (!cancelled) setLoadedGokturkLexicon(lex);
      })
      .catch(() => {
        // Core Old Turkic vocabulary + Orkhon rune engine runs offline
      });
    return () => {
      cancelled = true;
    };
  }, [
    activePair,
    gokturkLexiconUrl,
    lexiconUrl,
    loadedGokturkLexicon,
    loadedLexicon,
    loadedOttomanLexicon,
    ottomanLexiconUrl,
    providedGokturkLexicon,
    providedLexicon,
    providedOttomanLexicon,
  ]);

  // Check browser Cache API for already-downloaded offline ONNX voice packs
  useEffect(() => {
    let cancelled = false;
    void listCachedVoices(ttsModelBaseUrl).then((status) => {
      if (!cancelled) setCachedVoices(status);
    });
    return () => {
      cancelled = true;
    };
  }, [ttsModelBaseUrl]);

  // Close voice dropdown on outside click or Escape
  useEffect(() => {
    if (!voiceMenuOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (voiceDropdownRef.current && !voiceDropdownRef.current.contains(e.target as Node)) {
        setVoiceMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setVoiceMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [voiceMenuOpen]);

  // Close download modal on Escape
  useEffect(() => {
    if (!pendingDownloadVoice) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        downloadAbortRef.current?.abort();
        downloadAbortRef.current = null;
        setIsDownloading(false);
        setDownloadError(null);
        setPendingDownloadVoice(null);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [pendingDownloadVoice]);

  useEffect(() => {
    return () => {
      downloadAbortRef.current?.abort();
      stopSpeaking();
      stopOnnxPlayback();
    };
  }, []);

  const pairMeta = PAIR_CONFIG[activePair];

  const handleSelectPair = useCallback(
    (nextPair: LanguagePairId) => {
      if (nextPair === activePair) return;
      stopSpeaking();
      stopOnnxPlayback();
      setIsSpeaking(false);
      setIsSynthesizing(false);
      setSpeechNotice(null);
      setActivePair(nextPair);
      onPairChange?.(nextPair);
    },
    [activePair, onPairChange],
  );

  const translation = useMemo(() => {
    if (activePair === 'tr-ota') {
      return translateTurkishToOttoman(text, { lexicon: loadedOttomanLexicon });
    }
    if (activePair === 'tr-otk') {
      return translateTurkishToOldTurkic(text, { lexicon: loadedGokturkLexicon });
    }
    return translateTurkishToChagatai(text, { lexicon: loadedLexicon });
  }, [activePair, loadedGokturkLexicon, loadedLexicon, loadedOttomanLexicon, text]);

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
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      const area = document.createElement('textarea');
      area.value = payload;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    }
  }, [translation.fullArabic]);

  const runOnnxSpeech = useCallback(
    async (voiceId: TtsVoiceId) => {
      setSpeechNotice(null);
      await speakWithOnnxVoice(translation.fullLatin, voiceId, {
        baseUrl: ttsModelBaseUrl,
        ortWasmPath,
        arabic: translation.fullArabic,
        onSynthesizing: () => {
          setIsSynthesizing(true);
          setIsSpeaking(false);
        },
        onStart: () => {
          setIsSynthesizing(false);
          setIsSpeaking(true);
        },
        onEnd: () => {
          setIsSynthesizing(false);
          setIsSpeaking(false);
        },
        onError: (msg) => {
          setIsSynthesizing(false);
          setIsSpeaking(false);
          setSpeechNotice(msg);
        },
      });
    },
    [ortWasmPath, translation.fullArabic, translation.fullLatin, ttsModelBaseUrl],
  );

  const handleSelectVoice = useCallback(
    (voiceId: TtsVoiceId) => {
      stopOnnxPlayback();
      setIsSpeaking(false);
      setIsSynthesizing(false);
      setSpeechNotice(null);
      setSelectedVoice(voiceId);
      setVoiceMenuOpen(false);
      try {
        window.localStorage.setItem(`${VOICE_STORAGE_KEY_PREFIX}${activePair}`, voiceId);
      } catch {
        // Ignore storage quota / privacy mode errors
      }
    },
    [activePair],
  );

  const handleDeleteVoice = useCallback(
    async (voiceId: TtsVoiceId, e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      if (selectedVoice === voiceId) {
        stopOnnxPlayback();
        setIsSpeaking(false);
        setIsSynthesizing(false);
      }
      await deleteVoicePack(voiceId, ttsModelBaseUrl);
      setCachedVoices((prev) => ({ ...prev, [voiceId]: false }));
    },
    [selectedVoice, ttsModelBaseUrl],
  );

  const handleCloseDownloadModal = useCallback(() => {
    if (isDownloading) {
      downloadAbortRef.current?.abort();
      downloadAbortRef.current = null;
      setIsDownloading(false);
    }
    setDownloadError(null);
    setPendingDownloadVoice(null);
  }, [isDownloading]);

  const handleConfirmDownload = useCallback(async () => {
    if (!pendingDownloadVoice || isDownloading) return;
    const voiceId = pendingDownloadVoice;
    const meta = getTtsVoiceMeta(voiceId);

    setDownloadError(null);
    setIsDownloading(true);
    setDownloadProgress({ percent: 0, loadedBytes: 0, totalBytes: meta.sizeBytes });

    const controller = new AbortController();
    downloadAbortRef.current = controller;

    try {
      await downloadVoicePack(
        voiceId,
        ttsModelBaseUrl,
        (percent, loadedBytes, totalBytes) => {
          setDownloadProgress({ percent, loadedBytes, totalBytes });
        },
        controller.signal,
      );

      downloadAbortRef.current = null;
      setIsDownloading(false);
      setCachedVoices((prev) => ({ ...prev, [voiceId]: true }));
      setPendingDownloadVoice(null);

      // Immediately speak the current Chagatai sentence once cached!
      await runOnnxSpeech(voiceId);
    } catch (err) {
      downloadAbortRef.current = null;
      setIsDownloading(false);
      if (controller.signal.aborted) {
        return;
      }
      setDownloadError(
        err instanceof Error
          ? err.message
          : 'Ses paketi yüklenirken bir hata oluştu. Lütfen tekrar deneyin.',
      );
    }
  }, [isDownloading, pendingDownloadVoice, runOnnxSpeech, ttsModelBaseUrl]);

  const handleSpeak = useCallback(async () => {
    setSpeechNotice(null);
    if (isSpeaking || isSynthesizing) {
      stopSpeaking();
      stopOnnxPlayback();
      setIsSpeaking(false);
      setIsSynthesizing(false);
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

    const ready =
      cachedVoices[selectedVoice] || (await isVoiceCached(selectedVoice, ttsModelBaseUrl));
    if (ready) {
      if (!cachedVoices[selectedVoice]) {
        setCachedVoices((prev) => ({ ...prev, [selectedVoice]: true }));
      }
      await runOnnxSpeech(selectedVoice);
      return;
    }

    // Not cached yet — show confirmation modal before fetching ~109.0 MB into Cache API
    setVoiceMenuOpen(false);
    setDownloadError(null);
    setDownloadProgress({
      percent: 0,
      loadedBytes: 0,
      totalBytes: getTtsVoiceMeta(selectedVoice).sizeBytes,
    });
    setPendingDownloadVoice(selectedVoice);
  }, [
    cachedVoices,
    isSpeaking,
    isSynthesizing,
    onSpeak,
    runOnnxSpeech,
    selectedVoice,
    translation.fullArabic,
    translation.fullLatin,
    ttsModelBaseUrl,
  ]);

  const activeVoiceMeta = getTtsVoiceMeta(selectedVoice);
  const pendingVoiceMeta = pendingDownloadVoice ? getTtsVoiceMeta(pendingDownloadVoice) : null;

  const charCount = text.length;
  const nearLimit = charCount >= Math.floor(maxLength * 0.9);

  return (
    <div className={`cs-tr-root ${className}`.trim()}>
      <section className="cs-tr-main-band" aria-label={pairMeta.pageTitle}>
        <div className="cs-tr-container">
          {!hideHeader ? (
            <div className="cs-tr-header">
              <div className="cs-tr-title-group">
                <h1 className="cs-tr-title">{pairMeta.pageTitle}</h1>
                <p className="cs-tr-subtitle">{pairMeta.pageSubtitle}</p>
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
              {PAIR_ORDER.map((pairId) => {
                const meta = PAIR_CONFIG[pairId];
                const isActive = pairId === activePair;
                return (
                  <button
                    key={pairId}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`cs-tr-tab ${isActive ? 'cs-tr-tab--active' : ''}`.trim()}
                    onClick={() => handleSelectPair(pairId)}
                  >
                    {meta.tabLabel}
                  </button>
                );
              })}
            </div>

            <div className="cs-tr-samples" aria-label="Örnek cümleler">
              <span className="cs-tr-samples-label">Örnekler:</span>
              {pairMeta.samples.map((sample) => (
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
                    stopOnnxPlayback();
                    setIsSpeaking(false);
                    setIsSynthesizing(false);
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
                <span className="cs-tr-pane-label cs-tr-pane-label--gold">
                  {pairMeta.outputLabel}
                </span>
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
                  <p className="cs-tr-ruby-empty">{pairMeta.emptyHint}</p>
                ) : (
                  translation.words.map((word, idx) => (
                    <React.Fragment key={`${word.source}-${idx}`}>
                      {pairMeta.isRunic && idx > 0 ? (
                        <span
                          className="cs-tr-otk-sep cs-tr-otk-script"
                          aria-hidden="true"
                        >
                          {ORKHON_WORD_SEPARATOR}
                        </span>
                      ) : null}
                      <RubyWordBlock
                        word={word}
                        syllablesRtl={syllablesRtl}
                        langAttr={pairMeta.langAttr}
                        isRunic={pairMeta.isRunic}
                      />
                    </React.Fragment>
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
                  {onSpeak ? (
                    <button
                      type="button"
                      className={`cs-tr-icon-btn ${isSpeaking ? 'cs-tr-icon-btn--speaking' : ''}`.trim()}
                      disabled={translation.words.length === 0}
                      aria-label={isSpeaking ? 'Okumayı durdur' : 'Sesli dinle'}
                      aria-pressed={isSpeaking}
                      title={isSpeaking ? 'Okumayı durdur' : 'Sesli dinle'}
                      onClick={() => void handleSpeak()}
                    >
                      {isSpeaking ? (
                        <svg
                          width="17"
                          height="17"
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          aria-hidden="true"
                        >
                          <rect x="6" y="6" width="12" height="12" rx="2.5" />
                        </svg>
                      ) : (
                        <svg
                          width="19"
                          height="19"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.1"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                          <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                        </svg>
                      )}
                    </button>
                  ) : (
                    <div className="cs-tr-voice-wrap" ref={voiceDropdownRef}>
                      <div
                        className={`cs-tr-speak-split ${isSpeaking ? 'cs-tr-speak-split--speaking' : isSynthesizing ? 'cs-tr-speak-split--loading' : voiceMenuOpen ? 'cs-tr-speak-split--open' : ''}`.trim()}
                      >
                        <button
                          type="button"
                          className="cs-tr-speak-main"
                          disabled={translation.words.length === 0}
                          aria-label={
                            isSynthesizing
                              ? 'Ses hazırlanıyor, durdurmak için tıklayın'
                              : isSpeaking
                                ? 'Okumayı durdur'
                                : `Sesli dinle (${activeVoiceMeta.label})`
                          }
                          aria-pressed={isSpeaking || isSynthesizing}
                          title={
                            isSynthesizing
                              ? 'Ses hazırlanıyor...'
                              : isSpeaking
                                ? 'Okumayı durdur'
                                : `Sesli dinle · ${activeVoiceMeta.label}`
                          }
                          onClick={() => void handleSpeak()}
                        >
                          {isSynthesizing ? (
                            <svg
                              width="18"
                              height="18"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.4"
                              strokeLinecap="round"
                              className="cs-tr-spinner"
                              aria-hidden="true"
                            >
                              <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                            </svg>
                          ) : isSpeaking ? (
                            <svg
                              width="16"
                              height="16"
                              viewBox="0 0 24 24"
                              fill="currentColor"
                              aria-hidden="true"
                            >
                              <rect x="6" y="6" width="12" height="12" rx="2.5" />
                            </svg>
                          ) : (
                            <svg
                              width="19"
                              height="19"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.1"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                              <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                              <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                            </svg>
                          )}
                          {cachedVoices[activeVoiceMeta.id] && !isSpeaking && !isSynthesizing ? (
                            <span className="cs-tr-speak-ready-dot" aria-hidden="true" />
                          ) : null}
                        </button>

                        <span className="cs-tr-speak-divider" aria-hidden="true" />

                        <button
                          type="button"
                          className="cs-tr-speak-caret"
                          aria-haspopup="listbox"
                          aria-expanded={voiceMenuOpen}
                          aria-label={`Ses lehçesi seç (seçili: ${activeVoiceMeta.label})`}
                          title={`Ses lehçesi seç · ${activeVoiceMeta.label}`}
                          onClick={() => setVoiceMenuOpen((prev) => !prev)}
                        >
                          <VoiceFlagIcon voiceId={activeVoiceMeta.id} width={20} height={14} />
                          <svg
                            width="13"
                            height="13"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="cs-tr-voice-chevron"
                            aria-hidden="true"
                          >
                            <polyline points="6 9 12 15 18 9" />
                          </svg>
                        </button>
                      </div>

                      {voiceMenuOpen ? (
                        <div
                          className="cs-tr-voice-menu"
                          role="listbox"
                          aria-label="Seslendirme lehçesi seçin"
                        >
                          <div className="cs-tr-voice-menu-head">
                            <span>Çevrimdışı Türk Lehçeleri</span>
                          </div>
                          {pairVoices.map((voice) => {
                            const isSelected = voice.id === selectedVoice;
                            const isReady = cachedVoices[voice.id];
                            return (
                              <div
                                key={voice.id}
                                className={`cs-tr-voice-row ${isSelected ? 'cs-tr-voice-row--active' : ''}`.trim()}
                              >
                                <button
                                  type="button"
                                  role="option"
                                  aria-selected={isSelected}
                                  className="cs-tr-voice-option"
                                  onClick={() => handleSelectVoice(voice.id)}
                                >
                                  <VoiceFlagIcon voiceId={voice.id} width={22} height={15} />
                                  <span className="cs-tr-voice-name">{voice.label}</span>
                                  {isReady ? (
                                    <span className="cs-tr-voice-badge cs-tr-voice-badge--ready">
                                      Hazır ✓
                                    </span>
                                  ) : (
                                    <span className="cs-tr-voice-badge cs-tr-voice-badge--size">
                                      {voice.sizeLabel}
                                    </span>
                                  )}
                                </button>
                                {isReady ? (
                                  <button
                                    type="button"
                                    className="cs-tr-voice-delete"
                                    aria-label={`${voice.label} ses paketini önbellekten sil`}
                                    title="Önbellekten sil"
                                    onClick={(e) => void handleDeleteVoice(voice.id, e)}
                                  >
                                    <svg
                                      width="14"
                                      height="14"
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="2.1"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      aria-hidden="true"
                                    >
                                      <polyline points="3 6 5 6 21 6" />
                                      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                                      <path d="M10 11v6" />
                                      <path d="M14 11v6" />
                                      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                                    </svg>
                                  </button>
                                ) : null}
                              </div>
                            );
                          })}
                        </div>
                      ) : null}
                    </div>
                  )}

                  <button
                    type="button"
                    className={`cs-tr-icon-btn ${copied ? 'cs-tr-icon-btn--copied' : ''}`.trim()}
                    disabled={translation.words.length === 0}
                    aria-label={copied ? 'Kopyalandı' : pairMeta.copyLabel}
                    title={copied ? 'Kopyalandı' : pairMeta.copyLabel}
                    onClick={() => void handleCopy()}
                  >
                    {copied ? (
                      <svg
                        width="19"
                        height="19"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    ) : (
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <rect x="9" y="9" width="13" height="13" rx="2.5" ry="2.5" />
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                      </svg>
                    )}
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
                      <span
                        className={`cs-tr-word-arabic ${pairMeta.isRunic ? 'cs-tr-otk-script cs-tr-word-arabic--otk' : ''}`.trim()}
                        lang={pairMeta.langAttr}
                        dir="rtl"
                      >
                        {word.arabic}
                      </span>
                    </div>

                    <div className="cs-tr-morpheme-row">
                      {word.morphemes.map((m, mIdx) => (
                        <div
                          key={`${m.latin}-${mIdx}`}
                          className={`cs-tr-morpheme-pill cs-tr-pill--${m.role}`}
                        >
                          <span
                            className={`cs-tr-pill-ar ${pairMeta.isRunic ? 'cs-tr-otk-script cs-tr-pill-ar--otk' : ''}`.trim()}
                            lang={pairMeta.langAttr}
                            dir="rtl"
                          >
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

      {pendingVoiceMeta ? (
        <div
          className="cs-tr-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cs-tr-tts-modal-title"
          onClick={handleCloseDownloadModal}
        >
          <div className="cs-tr-modal" onClick={(e) => e.stopPropagation()}>
            <div className="cs-tr-modal-head">
              <div className="cs-tr-modal-flag-wrap">
                <VoiceFlagIcon voiceId={pendingVoiceMeta.id} width={48} height={34} />
              </div>
              <div className="cs-tr-modal-meta">
                <span className="cs-tr-modal-lang">{pendingVoiceMeta.label}</span>
                <span className="cs-tr-modal-size-badge">{pendingVoiceMeta.sizeLabel}</span>
              </div>
            </div>

            <h2 id="cs-tr-tts-modal-title" className="cs-tr-modal-title">
              &ldquo;{pendingVoiceMeta.label}&rdquo; ses paketini yüklemek ister misiniz?
            </h2>

            <p className="cs-tr-modal-desc">
              Bu dil paketi henüz tarayıcınızda yüklü değil. Onayladığınızda{' '}
              <strong>bilgisayarınıza hiçbir dosya indirilmez</strong> — model yalnızca tarayıcı
              önbelleğine (~{pendingVoiceMeta.sizeLabel}) kaydedilir ve{' '}
              <strong>%100 tarayıcı içinde (çevrimdışı)</strong> çalışır.
            </p>
            <p className="cs-tr-modal-sub">
              İstediğiniz zaman dil menüsünden tek tıkla silebilirsiniz.
            </p>

            {isDownloading ? (
              <div className="cs-tr-progress-box" aria-live="polite">
                <div className="cs-tr-progress-track">
                  <div
                    className="cs-tr-progress-fill"
                    style={{ width: `${downloadProgress.percent}%` }}
                  />
                </div>
                <div className="cs-tr-progress-meta">
                  <span>
                    {formatMb(downloadProgress.loadedBytes)} /{' '}
                    {formatMb(downloadProgress.totalBytes || pendingVoiceMeta.sizeBytes)} MB
                  </span>
                  <span className="cs-tr-progress-pct">%{downloadProgress.percent}</span>
                </div>
              </div>
            ) : null}

            {downloadError ? (
              <div className="cs-tr-modal-error" role="alert">
                {downloadError}
              </div>
            ) : null}

            <div className="cs-tr-modal-actions">
              <button
                type="button"
                className="cs-tr-modal-btn-primary"
                disabled={isDownloading}
                onClick={() => void handleConfirmDownload()}
              >
                {isDownloading
                  ? 'Tarayıcıya yükleniyor...'
                  : `Yükle ve Dinle (${pendingVoiceMeta.sizeLabel})`}
              </button>
              <button
                type="button"
                className="cs-tr-modal-btn-secondary"
                onClick={handleCloseDownloadModal}
              >
                Vazgeç
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
