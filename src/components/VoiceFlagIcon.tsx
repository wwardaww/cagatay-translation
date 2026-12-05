import { useId } from 'react';
import type { TtsVoiceId } from '../onnxTts';

export interface VoiceFlagIconProps {
  voiceId: TtsVoiceId;
  width?: number;
  height?: number;
  className?: string;
}

/**
 * Custom crisp inline SVG flags for all 14 Turkic ONNX TTS voices.
 * Avoids OS-dependent flag emoji rendering bugs on Linux / Windows / macOS.
 */
export function VoiceFlagIcon({
  voiceId,
  width = 20,
  height = 14,
  className = '',
}: VoiceFlagIconProps) {
  const uid = useId();
  const clipId = `cs-flag-clip-${voiceId}-${uid}`;

  if (voiceId === 'alt') {
    // Altai Republic flag — 4 horizontal stripes: wide white (~67%), thin sky blue, thin white, bottom sky blue
    return (
      <svg
        width={width}
        height={height}
        viewBox="0 0 30 21"
        fill="none"
        className={`cs-tr-flag-svg ${className}`.trim()}
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId}>
            <rect width="30" height="21" rx="2.8" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <rect y="0" width="30" height="13.8" fill="#FFFFFF" />
          <rect y="13.8" width="30" height="1.15" fill="#0092D0" />
          <rect y="14.95" width="30" height="1.15" fill="#FFFFFF" />
          <rect y="16.1" width="30" height="4.9" fill="#0092D0" />
        </g>
        <rect
          x="0.35"
          y="0.35"
          width="29.3"
          height="20.3"
          rx="2.5"
          stroke="rgba(255, 255, 255, 0.35)"
          strokeWidth="0.7"
        />
      </svg>
    );
  }

  if (voiceId === 'kjh') {
    // Republic of Khakassia flag — left green vertical stripe with gold solar sign + blue/white/red horizontal stripes
    return (
      <svg
        width={width}
        height={height}
        viewBox="0 0 30 21"
        fill="none"
        className={`cs-tr-flag-svg ${className}`.trim()}
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId}>
            <rect width="30" height="21" rx="2.8" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          {/* Right 3 horizontal stripes: Blue / White / Red */}
          <rect x="8.6" y="0" width="21.4" height="7" fill="#0052B4" />
          <rect x="8.6" y="7" width="21.4" height="7" fill="#FFFFFF" />
          <rect x="8.6" y="14" width="21.4" height="7" fill="#D52B1E" />
          {/* Left vertical green stripe */}
          <rect x="0" y="0" width="8.6" height="21" fill="#009846" />
          {/* Authentic Khakas Solar Symbol (Küneş tamga) in gold */}
          <circle cx="4.3" cy="10.5" r="2.75" stroke="#FFD700" strokeWidth="0.85" />
          <circle cx="4.3" cy="10.5" r="1.45" stroke="#FFD700" strokeWidth="0.65" />
          <circle cx="4.3" cy="10.5" r="0.55" fill="#FFD700" />
          {/* 4 cardinal rays */}
          <path
            d="M4.3 6.3 V7.6 M4.3 13.4 V14.7 M0.8 10.5 H1.7 M6.9 10.5 H7.8"
            stroke="#FFD700"
            strokeWidth="0.85"
            strokeLinecap="round"
          />
        </g>
        <rect
          x="0.35"
          y="0.35"
          width="29.3"
          height="20.3"
          rx="2.5"
          stroke="rgba(255, 255, 255, 0.28)"
          strokeWidth="0.7"
        />
      </svg>
    );
  }

  if (voiceId === 'sah') {
    // Sakha Republic (Yakutia) flag — wide sky blue with central white sun disc + thin white, thin red, bottom green stripes
    return (
      <svg
        width={width}
        height={height}
        viewBox="0 0 30 21"
        fill="none"
        className={`cs-tr-flag-svg ${className}`.trim()}
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId}>
            <rect width="30" height="21" rx="2.8" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <rect y="0" width="30" height="15.2" fill="#51A0D5" />
          <circle cx="15" cy="7.6" r="3.9" fill="#FFFFFF" />
          <rect y="15.2" width="30" height="1.3" fill="#FFFFFF" />
          <rect y="16.5" width="30" height="1.3" fill="#D52B1E" />
          <rect y="17.8" width="30" height="3.2" fill="#00923F" />
        </g>
        <rect
          x="0.35"
          y="0.35"
          width="29.3"
          height="20.3"
          rx="2.5"
          stroke="rgba(255, 255, 255, 0.28)"
          strokeWidth="0.7"
        />
      </svg>
    );
  }

  if (voiceId === 'kir') {
    // Kyrgyzstan flag — crimson red with central golden sun rays and tunduk yurt lattice
    return (
      <svg
        width={width}
        height={height}
        viewBox="0 0 30 21"
        fill="none"
        className={`cs-tr-flag-svg ${className}`.trim()}
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId}>
            <rect width="30" height="21" rx="2.8" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <rect width="30" height="21" fill="#E8112D" />
          {/* Golden Sunburst Rays */}
          <g stroke="#FFEF00" strokeWidth="0.85" strokeLinecap="round">
            <line x1="15" y1="3.4" x2="15" y2="17.6" />
            <line x1="7.9" y1="10.5" x2="22.1" y2="10.5" />
            <line x1="9.95" y1="5.45" x2="20.05" y2="15.55" />
            <line x1="20.05" y1="5.45" x2="9.95" y2="15.55" />
            <line x1="12.25" y1="3.95" x2="17.75" y2="17.05" />
            <line x1="17.75" y1="3.95" x2="12.25" y2="17.05" />
            <line x1="8.45" y1="7.75" x2="21.55" y2="13.25" />
            <line x1="21.55" y1="7.75" x2="8.45" y2="13.25" />
          </g>
          {/* Central Sun Disc & Tunduk Ring */}
          <circle cx="15" cy="10.5" r="4.35" fill="#FFEF00" />
          <circle cx="15" cy="10.5" r="3.45" fill="#E8112D" />
          {/* Crisp Tunduk Crossed Arches */}
          <path
            d="M12.3 8.5 Q15 10.5 17.7 12.5 M17.7 8.5 Q15 10.5 12.3 12.5 M13.4 7.7 Q15 10.5 16.6 13.3 M16.6 7.7 Q15 10.5 13.4 13.3"
            stroke="#FFEF00"
            strokeWidth="0.7"
            fill="none"
          />
        </g>
        <rect
          x="0.35"
          y="0.35"
          width="29.3"
          height="20.3"
          rx="2.5"
          stroke="rgba(255, 255, 255, 0.28)"
          strokeWidth="0.7"
        />
      </svg>
    );
  }

  if (voiceId === 'kaz') {
    // Kazakhstan flag — turquoise sky blue, left vertical golden ornamental band, central golden sun & soaring steppe eagle
    return (
      <svg
        width={width}
        height={height}
        viewBox="0 0 30 21"
        fill="none"
        className={`cs-tr-flag-svg ${className}`.trim()}
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId}>
            <rect width="30" height="21" rx="2.8" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <rect width="30" height="21" fill="#00AFCA" />
          {/* Left vertical golden Koshkar-Muiz ornamental strip */}
          <path
            d="M3.1 2.0 V19.0 M1.9 3.6 H4.3 M1.9 6.6 H4.3 M1.9 9.6 H4.3 M1.9 12.6 H4.3 M1.9 15.6 H4.3 M1.9 18.0 H4.3"
            stroke="#FEC50C"
            strokeWidth="0.95"
            strokeLinecap="round"
          />
          {/* Central Golden Sun with rays */}
          <g stroke="#FEC50C" strokeWidth="0.65" strokeLinecap="round">
            <line x1="16.5" y1="4.4" x2="16.5" y2="13.2" />
            <line x1="12.1" y1="8.8" x2="20.9" y2="8.8" />
            <line x1="13.4" y1="5.7" x2="19.6" y2="11.9" />
            <line x1="19.6" y1="5.7" x2="13.4" y2="11.9" />
          </g>
          <circle cx="16.5" cy="8.8" r="2.75" fill="#FEC50C" />
          {/* Soaring Steppe Eagle Silhouette underneath the sun */}
          <path
            d="M10.1 13.6 C12.0 14.3 13.8 14.2 15.4 15.1 L16.5 16.3 L17.6 15.1 C19.2 14.2 21.0 14.3 22.9 13.6 C21.4 15.4 19.3 16.0 17.5 16.2 L16.5 17.5 L15.5 16.2 C13.7 16.0 11.6 15.4 10.1 13.6 Z"
            fill="#FEC50C"
          />
        </g>
        <rect
          x="0.35"
          y="0.35"
          width="29.3"
          height="20.3"
          rx="2.5"
          stroke="rgba(255, 255, 255, 0.28)"
          strokeWidth="0.7"
        />
      </svg>
    );
  }

  if (voiceId === 'tur_dfki') {
    // Republic of Turkey flag — crimson red with white crescent & 5-pointed star
    return (
      <svg
        width={width}
        height={height}
        viewBox="0 0 30 21"
        fill="none"
        className={`cs-tr-flag-svg ${className}`.trim()}
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId}>
            <rect width="30" height="21" rx="2.8" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <rect width="30" height="21" fill="#E30A17" />
          {/* White Crescent */}
          <circle cx="11.4" cy="10.5" r="5.1" fill="#FFFFFF" />
          <circle cx="12.95" cy="10.5" r="4.05" fill="#E30A17" />
          {/* White 5-Pointed Star */}
          <polygon
            points="16.4,10.5 18.25,9.9 18.25,7.95 19.4,9.5 21.25,8.9 20.1,10.5 21.25,12.1 19.4,11.5 18.25,13.05 18.25,11.1"
            fill="#FFFFFF"
          />
        </g>
        <rect
          x="0.35"
          y="0.35"
          width="29.3"
          height="20.3"
          rx="2.5"
          stroke="rgba(255, 255, 255, 0.28)"
          strokeWidth="0.7"
        />
      </svg>
    );
  }

  if (voiceId === 'azb') {
    // South Azerbaijan (Tabriz) flag — sky-blue / white / green tricolor + red crescent & 8-pointed star
    return (
      <svg
        width={width}
        height={height}
        viewBox="0 0 30 21"
        fill="none"
        className={`cs-tr-flag-svg ${className}`.trim()}
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId}>
            <rect width="30" height="21" rx="2.8" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <rect y="0" width="30" height="7" fill="#0098C3" />
          <rect y="7" width="30" height="7" fill="#FFFFFF" />
          <rect y="14" width="30" height="7" fill="#1FA24A" />
          {/* Red Crescent centered in white band */}
          <circle cx="14.1" cy="10.5" r="2.75" fill="#D61F26" />
          <circle cx="15.05" cy="10.5" r="2.18" fill="#FFFFFF" />
          {/* Red 8-Pointed Star */}
          <polygon
            points="17.5,8.7 17.95,9.75 19.05,9.4 18.4,10.35 19.3,10.5 18.4,10.65 19.05,11.6 17.95,11.25 17.5,12.3 17.05,11.25 15.95,11.6 16.6,10.65 15.7,10.5 16.6,10.35 15.95,9.4 17.05,9.75"
            fill="#D61F26"
          />
        </g>
        <rect
          x="0.35"
          y="0.35"
          width="29.3"
          height="20.3"
          rx="2.5"
          stroke="rgba(255, 255, 255, 0.28)"
          strokeWidth="0.7"
        />
      </svg>
    );
  }

  if (voiceId === 'gag') {
    // Gagauzia flag — wide sky-blue top with 3 gold 5-pointed stars + thin white & red bottom bands
    return (
      <svg
        width={width}
        height={height}
        viewBox="0 0 30 21"
        fill="none"
        className={`cs-tr-flag-svg ${className}`.trim()}
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId}>
            <rect width="30" height="21" rx="2.8" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <rect y="0" width="30" height="12.6" fill="#0072CE" />
          <rect y="12.6" width="30" height="4.2" fill="#FFFFFF" />
          <rect y="16.8" width="30" height="4.2" fill="#CE1126" />
          {/* 3 Gold 5-Pointed Stars in authentic hoist triangle */}
          <polygon
            points="6.2,1.9 6.62,3.15 7.95,3.15 6.88,3.92 7.28,5.18 6.2,4.4 5.12,5.18 5.52,3.92 4.45,3.15 5.78,3.15"
            fill="#FFD100"
          />
          <polygon
            points="3.8,6.7 4.22,7.95 5.55,7.95 4.48,8.72 4.88,9.98 3.8,9.2 2.72,9.98 3.12,8.72 2.05,7.95 3.38,7.95"
            fill="#FFD100"
          />
          <polygon
            points="8.6,6.7 9.02,7.95 10.35,7.95 9.28,8.72 9.68,9.98 8.6,9.2 7.52,9.98 7.92,8.72 6.85,7.95 8.18,7.95"
            fill="#FFD100"
          />
        </g>
        <rect
          x="0.35"
          y="0.35"
          width="29.3"
          height="20.3"
          rx="2.5"
          stroke="rgba(255, 255, 255, 0.28)"
          strokeWidth="0.7"
        />
      </svg>
    );
  }

  if (voiceId === 'tuk') {
    // Turkmenistan flag — emerald green + vertical red carpet stripe with gold göl motifs + white crescent & 5 stars
    return (
      <svg
        width={width}
        height={height}
        viewBox="0 0 30 21"
        fill="none"
        className={`cs-tr-flag-svg ${className}`.trim()}
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId}>
            <rect width="30" height="21" rx="2.8" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <rect width="30" height="21" fill="#00843D" />
          {/* Vertical Crimson Carpet Stripe */}
          <rect x="4.0" y="0" width="5.2" height="21" fill="#C8102E" />
          {/* 5 Geometric Carpet Göl Motifs */}
          <g>
            <polygon points="6.6,1.1 8.1,2.3 6.6,3.5 5.1,2.3" fill="#F2C94C" />
            <circle cx="6.6" cy="2.3" r="0.55" fill="#C8102E" />

            <polygon points="6.6,4.9 8.1,6.1 6.6,7.3 5.1,6.1" fill="#FFFFFF" />
            <circle cx="6.6" cy="6.1" r="0.55" fill="#C8102E" />

            <polygon points="6.6,8.7 8.1,9.9 6.6,11.1 5.1,9.9" fill="#F2C94C" />
            <circle cx="6.6" cy="9.9" r="0.55" fill="#C8102E" />

            <polygon points="6.6,12.5 8.1,13.7 6.6,14.9 5.1,13.7" fill="#FFFFFF" />
            <circle cx="6.6" cy="13.7" r="0.55" fill="#C8102E" />

            <polygon points="6.6,16.3 8.1,17.5 6.6,18.7 5.1,17.5" fill="#F2C94C" />
            <circle cx="6.6" cy="17.5" r="0.55" fill="#C8102E" />
          </g>
          {/* White Waxing Crescent (opening toward hoist) */}
          <circle cx="17.3" cy="6.4" r="3.05" fill="#FFFFFF" />
          <circle cx="16.3" cy="5.75" r="2.55" fill="#00843D" />
          {/* 5 White Stars */}
          <g fill="#FFFFFF">
            <circle cx="12.6" cy="4.2" r="0.65" />
            <circle cx="14.2" cy="5.2" r="0.65" />
            <circle cx="11.8" cy="6.2" r="0.65" />
            <circle cx="13.4" cy="7.3" r="0.65" />
            <circle cx="15.0" cy="8.1" r="0.65" />
          </g>
        </g>
        <rect
          x="0.35"
          y="0.35"
          width="29.3"
          height="20.3"
          rx="2.5"
          stroke="rgba(255, 255, 255, 0.28)"
          strokeWidth="0.7"
        />
      </svg>
    );
  }

  if (voiceId === 'uzb') {
    // Uzbekistan flag: sky blue, thin red, white, thin red, green + white crescent & 12 stars
    return (
      <svg
        width={width}
        height={height}
        viewBox="0 0 30 21"
        fill="none"
        className={`cs-tr-flag-svg ${className}`.trim()}
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId}>
            <rect width="30" height="21" rx="2.8" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <rect y="0" width="30" height="6.4" fill="#0099B5" />
          <rect y="6.4" width="30" height="0.8" fill="#CE1126" />
          <rect y="7.2" width="30" height="6.6" fill="#FFFFFF" />
          <rect y="13.8" width="30" height="0.8" fill="#CE1126" />
          <rect y="14.6" width="30" height="6.4" fill="#1EB53A" />
          {/* White Crescent in top-left blue band */}
          <circle cx="4.3" cy="3.2" r="2.05" fill="#FFFFFF" />
          <circle cx="5.0" cy="3.2" r="1.65" fill="#0099B5" />
          {/* 12 White Stars in 3-4-5 formation */}
          <g fill="#FFFFFF">
            <circle cx="9.6" cy="1.6" r="0.45" />
            <circle cx="11.2" cy="1.6" r="0.45" />
            <circle cx="12.8" cy="1.6" r="0.45" />

            <circle cx="8.0" cy="3.2" r="0.45" />
            <circle cx="9.6" cy="3.2" r="0.45" />
            <circle cx="11.2" cy="3.2" r="0.45" />
            <circle cx="12.8" cy="3.2" r="0.45" />

            <circle cx="6.4" cy="4.8" r="0.45" />
            <circle cx="8.0" cy="4.8" r="0.45" />
            <circle cx="9.6" cy="4.8" r="0.45" />
            <circle cx="11.2" cy="4.8" r="0.45" />
            <circle cx="12.8" cy="4.8" r="0.45" />
          </g>
        </g>
        <rect
          x="0.35"
          y="0.35"
          width="29.3"
          height="20.3"
          rx="2.5"
          stroke="rgba(255, 255, 255, 0.28)"
          strokeWidth="0.7"
        />
      </svg>
    );
  }

  if (voiceId === 'azj' || voiceId === 'tahmaz') {
    return (
      <svg
        width={width}
        height={height}
        viewBox="0 0 30 21"
        fill="none"
        className={`cs-tr-flag-svg ${className}`.trim()}
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId}>
            <rect width="30" height="21" rx="2.8" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <rect y="0" width="30" height="7" fill="#00B5E2" />
          <rect y="7" width="30" height="7" fill="#EF3340" />
          <rect y="14" width="30" height="7" fill="#509E2F" />
          {/* White Crescent */}
          <circle cx="14.1" cy="10.5" r="2.75" fill="#FFFFFF" />
          <circle cx="15.05" cy="10.5" r="2.18" fill="#EF3340" />
          {/* 8-Pointed Star */}
          <polygon
            points="17.5,8.7 17.95,9.75 19.05,9.4 18.4,10.35 19.3,10.5 18.4,10.65 19.05,11.6 17.95,11.25 17.5,12.3 17.05,11.25 15.95,11.6 16.6,10.65 15.7,10.5 16.6,10.35 15.95,9.4 17.05,9.75"
            fill="#FFFFFF"
          />
          {/* Subtle gold micro-sparkle accent for Tahmaz fine-tuned edition */}
          {voiceId === 'tahmaz' ? (
            <polygon
              points="25.8,1.5 26.5,3.2 28.2,3.9 26.5,4.6 25.8,6.3 25.1,4.6 23.4,3.9 25.1,3.2"
              fill="#FFC94D"
            />
          ) : null}
        </g>
        <rect
          x="0.35"
          y="0.35"
          width="29.3"
          height="20.3"
          rx="2.5"
          stroke={voiceId === 'tahmaz' ? 'rgba(255, 201, 77, 0.55)' : 'rgba(255, 255, 255, 0.25)'}
          strokeWidth="0.7"
        />
      </svg>
    );
  }

  if (voiceId === 'crh') {
    // Crimean Tatar Gök Bayrak — sky blue with Samarkand gold Tarak Tamga (top-left)
    return (
      <svg
        width={width}
        height={height}
        viewBox="0 0 30 21"
        fill="none"
        className={`cs-tr-flag-svg ${className}`.trim()}
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId}>
            <rect width="30" height="21" rx="2.8" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <rect width="30" height="21" fill="#2CA5E0" />
          {/* Authentic Tarak Tamga in top-left */}
          <path
            d="M 3.2 3.1 H 11.4 V 4.7 H 10.2 V 7.8 C 10.2 8.7 9.6 9.3 8.6 9.3 H 8.1 V 7.9 H 8.8 V 4.7 H 7.95 V 10.6 H 6.65 V 4.7 H 5.8 V 7.9 H 6.5 V 9.3 H 6.0 C 5.0 9.3 4.4 8.7 4.4 7.8 V 4.7 H 3.2 Z"
            fill="#FFC94D"
          />
        </g>
        <rect
          x="0.35"
          y="0.35"
          width="29.3"
          height="20.3"
          rx="2.5"
          stroke="rgba(255, 255, 255, 0.28)"
          strokeWidth="0.7"
        />
      </svg>
    );
  }

  // uig — East Turkestan / Uyghur Gök Bayrak (sky blue with white crescent & 5-pointed star)
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 30 21"
      fill="none"
      className={`cs-tr-flag-svg ${className}`.trim()}
      aria-hidden="true"
    >
      <defs>
        <clipPath id={clipId}>
          <rect width="30" height="21" rx="2.8" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <rect width="30" height="21" fill="#35A7E0" />
        {/* White Crescent */}
        <circle cx="12.2" cy="10.5" r="5.4" fill="#FFFFFF" />
        <circle cx="13.85" cy="10.5" r="4.25" fill="#35A7E0" />
        {/* White 5-Pointed Star */}
        <polygon
          points="18.8,7.9 19.55,9.95 21.7,10.0 20.0,11.3 20.6,13.4 18.8,12.15 17.0,13.4 17.6,11.3 15.9,10.0 18.05,9.95"
          fill="#FFFFFF"
        />
      </g>
      <rect
        x="0.35"
        y="0.35"
        width="29.3"
        height="20.3"
        rx="2.5"
        stroke="rgba(255, 255, 255, 0.28)"
        strokeWidth="0.7"
      />
    </svg>
  );
}
