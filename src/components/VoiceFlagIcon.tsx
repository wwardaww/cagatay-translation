import { useId } from 'react';
import type { TtsVoiceId } from '../onnxTts';

export interface VoiceFlagIconProps {
  voiceId: TtsVoiceId;
  width?: number;
  height?: number;
  className?: string;
}

/**
 * Custom crisp inline SVG flags for all 5 Turkic ONNX TTS voices.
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
