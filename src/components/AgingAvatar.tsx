"use client";

import React from "react";
import { Gender } from "@/types/citizen";
import { getLifeStage } from "@/lib/economy";

interface AgingAvatarProps {
  age: number;
  gender: Gender;
  skinTone: string;
  hairColor: string;
  size?: number;
  className?: string;
}

/**
 * Zero-cost SVG aging avatar.
 * Visually adapts height, head-to-body ratio, hair, facial details, glasses,
 * and clothing as the citizen grows from baby (0) to senior (60+).
 */
export function AgingAvatar({
  age,
  gender,
  skinTone,
  hairColor,
  size = 110,
  className = "",
}: AgingAvatarProps) {
  const stage = getLifeStage(age);

  // Hair turns silver/white at 60+, slight grey temples at 48-59
  const effectiveHair =
    age >= 60 ? "#CBD5E1" : age >= 50 ? "#64748B" : hairColor;

  // Height scaling inside the 120x140 viewBox so children look visibly shorter next to parents
  const scaleMap = {
    baby: 0.64,
    toddler: 0.74,
    school: 0.84,
    teen: 0.93,
    young_adult: 1.0,
    adult: 1.0,
    senior: 0.96,
  } as const;

  const scale = scaleMap[stage.key];
  const translateY = (1 - scale) * 132;
  const translateX = (1 - scale) * 60;

  // Clothing palette per life stage
  const shirtColorMap = {
    baby: "#38BDF8",
    toddler: "#F59E0B",
    school: "#0EA5E9",
    teen: "#6366F1",
    young_adult: "#00AF66",
    adult: "#1E3A5F",
    senior: "#475569",
  } as const;

  const shirtColor = shirtColorMap[stage.key];
  const isFemale = gender === "female";

  return (
    <svg
      width={size}
      height={Math.round(size * 1.16)}
      viewBox="0 0 120 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`transition-all duration-500 ease-out ${className}`}
      aria-label={`${age} yaşlı vətəndaş avatarı`}
    >
      {/* Subtle ground shadow */}
      <ellipse cx="60" cy="133" rx="32" ry="5" fill="rgba(15,23,42,0.28)" />

      <g
        transform={`translate(${translateX}, ${translateY}) scale(${scale})`}
        className="transition-transform duration-500 ease-out"
      >
        {/* Back hair for female characters (toddler+) */}
        {isFemale && age >= 3 && (
          <path
            d={
              age <= 12
                ? "M32 48 C30 72, 34 86, 40 90 L80 90 C86 86, 90 72, 88 48 Z"
                : "M30 46 C26 78, 30 98, 38 104 L82 104 C90 98, 94 78, 90 46 Z"
            }
            fill={effectiveHair}
          />
        )}

        {/* Shoulders & Torso */}
        <path
          d="M24 130 C24 102, 38 92, 60 92 C82 92, 96 102, 96 130 Z"
          fill={shirtColor}
        />

        {/* Stage-specific outfit details */}
        {stage.key === "baby" && (
          /* Cute baby bib */
          <path
            d="M44 95 C44 112, 76 112, 76 95 Z"
            fill="#F8FAFC"
            opacity="0.95"
          />
        )}

        {stage.key === "school" && (
          /* School collar + backpack straps */
          <>
            <path d="M48 93 L60 104 L72 93" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
            <rect x="36" y="96" width="5" height="28" rx="2.5" fill="#0F172A" opacity="0.55" />
            <rect x="79" y="96" width="5" height="28" rx="2.5" fill="#0F172A" opacity="0.55" />
          </>
        )}

        {(stage.key === "adult" || stage.key === "senior") && (
          /* Collar / blazer lapel */
          <>
            <path d="M47 92 L60 112 L73 92 Z" fill="#F8FAFC" opacity="0.9" />
            {!isFemale && (
              <path d="M58 96 L62 96 L63 116 L60 120 L57 116 Z" fill="#EF3340" opacity="0.85" />
            )}
          </>
        )}

        {/* Neck */}
        <rect x="52" y="80" width="16" height="16" rx="6" fill={skinTone} />

        {/* Ears */}
        <circle cx="33" cy="58" r="6" fill={skinTone} />
        <circle cx="87" cy="58" r="6" fill={skinTone} />

        {/* Head */}
        <rect
          x="35"
          y="28"
          width="50"
          height="58"
          rx={age <= 5 ? "25" : "22"}
          fill={skinTone}
        />

        {/* Hair Top */}
        {age <= 2 ? (
          /* Baby curl */
          <path
            d="M52 29 C56 18, 68 20, 64 29"
            stroke={effectiveHair}
            strokeWidth="4.5"
            strokeLinecap="round"
            fill="none"
          />
        ) : isFemale ? (
          <path
            d="M34 52 C34 30, 44 22, 60 22 C76 22, 86 30, 86 52 C81 40, 72 36, 60 36 C48 36, 39 40, 34 52 Z"
            fill={effectiveHair}
          />
        ) : (
          <path
            d="M35 48 C35 29, 45 22, 60 22 C75 22, 85 29, 85 48 C80 38, 70 34, 60 35 C50 34, 40 38, 35 48 Z"
            fill={effectiveHair}
          />
        )}

        {/* Grey temples for 45-59 */}
        {age >= 45 && age < 60 && (
          <>
            <rect x="35" y="44" width="4" height="8" rx="2" fill="#CBD5E1" opacity="0.7" />
            <rect x="81" y="44" width="4" height="8" rx="2" fill="#CBD5E1" opacity="0.7" />
          </>
        )}

        {/* Eyes */}
        <circle cx="49" cy="55" r={age <= 5 ? "3.4" : "2.8"} fill="#0F172A" />
        <circle cx="71" cy="55" r={age <= 5 ? "3.4" : "2.8"} fill="#0F172A" />
        <circle cx="50" cy="54" r="1" fill="#FFFFFF" />
        <circle cx="72" cy="54" r="1" fill="#FFFFFF" />

        {/* Eyebrows */}
        <path
          d="M44 48 Q49 46 54 48"
          stroke={effectiveHair}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M66 48 Q71 46 76 48"
          stroke={effectiveHair}
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Rosy cheeks for children */}
        {age <= 12 && (
          <>
            <circle cx="43" cy="63" r="4" fill="#FB7185" opacity="0.35" />
            <circle cx="77" cy="63" r="4" fill="#FB7185" opacity="0.35" />
          </>
        )}

        {/* Subtle maturity / smile lines for 42+ */}
        {age >= 42 && (
          <>
            <path d="M42 64 Q44 68 43 72" stroke="rgba(15,23,42,0.18)" strokeWidth="1.3" strokeLinecap="round" />
            <path d="M78 64 Q76 68 77 72" stroke="rgba(15,23,42,0.18)" strokeWidth="1.3" strokeLinecap="round" />
          </>
        )}

        {/* Glasses for seniors (60+) */}
        {age >= 60 && (
          <g stroke="#334155" strokeWidth="2" fill="rgba(255,255,255,0.18)">
            <rect x="41" y="49" width="16" height="12" rx="4" />
            <rect x="63" y="49" width="16" height="12" rx="4" />
            <line x1="57" y1="55" x2="63" y2="55" />
          </g>
        )}

        {/* Light beard for adult males (24+) */}
        {!isFemale && age >= 24 && (
          <path
            d="M40 66 C42 82, 50 86, 60 86 C70 86, 78 82, 80 66 C76 74, 68 77, 60 77 C52 77, 44 74, 40 66 Z"
            fill={effectiveHair}
            opacity={age >= 60 ? "0.75" : "0.45"}
          />
        )}

        {/* Smile */}
        <path
          d="M52 69 Q60 76 68 69"
          stroke="#7C2D12"
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="none"
        />
      </g>
    </svg>
  );
}
