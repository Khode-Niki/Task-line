"use client";

import { useId } from "react";
import type { AvatarCategory, AvatarPresetId } from "@/types/schema";

export interface CharacterAvatarMeta {
  id: AvatarPresetId;
  name: string;
  roleHint: string;
  category: AvatarCategory | "other";
}

export const CHARACTER_AVATAR_PRESETS: readonly CharacterAvatarMeta[] = [
  // Boys / Young Men (پسر)
  { id: "amir", name: "امیر", roleHint: "هودی کژوال", category: "boy" },
  { id: "parsa", name: "پارسا", roleHint: "عینک مدرن", category: "boy" },
  { id: "mahan", name: "ماهان", roleHint: "هدفون اسپرت", category: "boy" },
  // Girls / Young Women (دختر)
  { id: "sara", name: "سارا", roleHint: "موی موج‌دار", category: "girl" },
  { id: "negin", name: "نگین", roleHint: "عینک گرد", category: "girl" },
  { id: "taraneh", name: "ترانه", roleHint: "استایل مدرن", category: "girl" },
  // Men (مرد)
  { id: "arash", name: "آرش", roleHint: "ریش مرتب و کت", category: "man" },
  { id: "kaveh", name: "کاوه", roleHint: "یقه‌اسکی اجرایی", category: "man" },
  { id: "farhad", name: "فرهاد", roleHint: "تک‌لید عینکی", category: "man" },
  // Women (زن)
  { id: "maryam", name: "مریم", roleHint: "کت رسمی", category: "woman" },
  { id: "nazanin", name: "نازنین", roleHint: "شال مینیمال", category: "woman" },
  { id: "elham", name: "الهام", roleHint: "عینک و رسمی", category: "woman" },
  // Dynamic Initials Fallback
  { id: "initials", name: "حروف نام", roleHint: "نشان متنی", category: "other" },
] as const;

export const CHARACTER_ONLY_PRESETS = CHARACTER_AVATAR_PRESETS.filter(
  (item) => item.id !== "initials"
);

/** Normalizes legacy preset IDs from older localStorage sessions safely */
export function normalizeAvatarPreset(raw?: string): AvatarPresetId {
  if (!raw) return "arash";
  const valid = CHARACTER_AVATAR_PRESETS.some((p) => p.id === raw);
  if (valid) return raw as AvatarPresetId;
  if (raw === "minimal") return "initials";
  return "arash";
}

interface CharacterAvatarSvgProps {
  preset: AvatarPresetId;
  initials?: string;
}

/**
 * High-craft Apple/Figma-style flat-3D vector bust portrait collection.
 * Uses scoped `useId()` gradient IDs so multiple instances render cleanly with zero SVG collisions.
 */
export function CharacterAvatarSvg({
  preset,
  initials = "آر",
}: CharacterAvatarSvgProps) {
  const uid = useId().replace(/:/g, "");
  const gBg = `${uid}-bg`;
  const gGlow = `${uid}-glow`;
  const gOutfit = `${uid}-outfit`;
  const gHair = `${uid}-hair`;
  const gSkin = `${uid}-skin`;

  if (preset === "initials") {
    return (
      <svg viewBox="0 0 128 128" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id={gBg} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#818cf8" />
            <stop offset="50%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#c084fc" />
          </linearGradient>
        </defs>
        <rect width="128" height="128" fill={`url(#${gBg})`} />
        <circle cx="34" cy="28" r="40" fill="rgba(255,255,255,0.22)" />
        <text
          x="64"
          y="74"
          textAnchor="middle"
          fill="#0f172a"
          fontSize="40"
          fontWeight="800"
          fontFamily="inherit"
        >
          {initials}
        </text>
      </svg>
    );
  }

  /* ====================================================================== */
  /* 1. امیر — Boy: Casual hoodie, modern spiky hair, cyan-blue glow         */
  /* ====================================================================== */
  if (preset === "amir") {
    return (
      <svg viewBox="0 0 128 128" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id={gBg} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#67e8f9" />
            <stop offset="55%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#1d4ed8" />
          </linearGradient>
          <linearGradient id={gOutfit} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
          <linearGradient id={gSkin} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f8ceb4" />
            <stop offset="100%" stopColor="#e5ad8d" />
          </linearGradient>
        </defs>
        <rect width="128" height="128" fill={`url(#${gBg})`} />
        <circle cx="94" cy="26" r="34" fill="rgba(255,255,255,0.22)" />
        {/* Hoodie shoulders & hood rim */}
        <path
          d="M16 128 C20 96, 38 86, 64 86 C90 86, 108 96, 112 128 Z"
          fill={`url(#${gOutfit})`}
        />
        <path
          d="M36 90 C44 106, 84 106, 92 90 C84 82, 44 82, 36 90 Z"
          fill="#1e293b"
        />
        {/* Hoodie drawstrings */}
        <path d="M54 99 L52 120" stroke="#e2e8f0" strokeWidth="2.8" strokeLinecap="round" />
        <path d="M74 99 L76 120" stroke="#e2e8f0" strokeWidth="2.8" strokeLinecap="round" />
        {/* Neck + shadow */}
        <rect x="54" y="72" width="20" height="22" rx="9" fill="#dfa483" />
        <path d="M54 81 Q64 88 74 81 L74 75 L54 75 Z" fill="#c78868" opacity="0.55" />
        {/* Ears */}
        <circle cx="38" cy="56" r="6.5" fill="#eab394" />
        <circle cx="90" cy="56" r="6.5" fill="#eab394" />
        {/* Face */}
        <rect x="40" y="29" width="48" height="53" rx="23" fill={`url(#${gSkin})`} />
        {/* Modern spiky hair */}
        <path
          d="M37 52 C35 34, 42 20, 56 17 L61 23 L68 14 L73 21 L82 17 C91 23, 94 37, 91 52 C88 41, 82 34, 72 34 C62 34, 53 31, 44 39 C41 43, 39 47, 37 52 Z"
          fill="#1e1b2e"
        />
        <path
          d="M52 24 C60 20, 72 21, 80 26"
          stroke="#475569"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity="0.55"
        />
        {/* Eyebrows & Eyes */}
        <path d="M47 47 Q53 44 58 46" stroke="#1e1b2e" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        <path d="M70 46 Q75 44 81 47" stroke="#1e1b2e" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        <circle cx="53" cy="54" r="3.4" fill="#181826" />
        <circle cx="75" cy="54" r="3.4" fill="#181826" />
        <circle cx="54.2" cy="52.8" r="1.2" fill="#fff" />
        <circle cx="76.2" cy="52.8" r="1.2" fill="#fff" />
        {/* Cheek warmth & friendly grin */}
        <ellipse cx="47" cy="63" rx="4.5" ry="2.2" fill="#f48c8c" opacity="0.32" />
        <ellipse cx="81" cy="63" rx="4.5" ry="2.2" fill="#f48c8c" opacity="0.32" />
        <path d="M55 67 Q64 75 73 67" stroke="#8c4f3d" strokeWidth="2.8" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  /* ====================================================================== */
  /* 2. پارسا — Boy: Designer glasses, wavy hair, crew-neck, purple-indigo   */
  /* ====================================================================== */
  if (preset === "parsa") {
    return (
      <svg viewBox="0 0 128 128" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id={gBg} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#c4b5fd" />
            <stop offset="55%" stopColor="#818cf8" />
            <stop offset="100%" stopColor="#4338ca" />
          </linearGradient>
          <linearGradient id={gOutfit} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#1e40af" />
          </linearGradient>
          <linearGradient id={gSkin} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fae0cb" />
            <stop offset="100%" stopColor="#e8ba9a" />
          </linearGradient>
        </defs>
        <rect width="128" height="128" fill={`url(#${gBg})`} />
        <circle cx="30" cy="24" r="32" fill="rgba(255,255,255,0.2)" />
        {/* Crew-neck tee */}
        <path d="M18 128 C22 97, 40 88, 64 88 C88 88, 106 97, 110 128 Z" fill={`url(#${gOutfit})`} />
        <path d="M47 89 C52 100, 76 100, 81 89" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="4" />
        {/* Neck */}
        <rect x="54" y="72" width="20" height="22" rx="9" fill="#e1b08f" />
        <circle cx="38" cy="56" r="6" fill="#ecbe9e" />
        <circle cx="90" cy="56" r="6" fill="#ecbe9e" />
        {/* Face */}
        <rect x="40" y="29" width="48" height="53" rx="23" fill={`url(#${gSkin})`} />
        {/* Wavy swept hair */}
        <path
          d="M37 54 C35 30, 48 16, 67 16 C85 16, 94 31, 91 53 C87 40, 80 34, 71 33 C60 39, 48 39, 41 47 Z"
          fill="#2e1f1c"
        />
        <path
          d="M46 27 C57 20, 73 22, 83 30"
          stroke="#5c3d36"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
          opacity="0.7"
        />
        {/* Eyes */}
        <circle cx="52" cy="54" r="3.1" fill="#1e1b2e" />
        <circle cx="76" cy="54" r="3.1" fill="#1e1b2e" />
        <circle cx="53.1" cy="52.8" r="1.1" fill="#fff" />
        <circle cx="77.1" cy="52.8" r="1.1" fill="#fff" />
        {/* Designer Glasses */}
        <rect x="42" y="46" width="20" height="15" rx="5.5" fill="rgba(255,255,255,0.18)" stroke="#1e1b4b" strokeWidth="2.8" />
        <rect x="66" y="46" width="20" height="15" rx="5.5" fill="rgba(255,255,255,0.18)" stroke="#1e1b4b" strokeWidth="2.8" />
        <path d="M62 53 L66 53" stroke="#1e1b4b" strokeWidth="2.8" />
        <path d="M46 50 L50 57" stroke="rgba(255,255,255,0.55)" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M70 50 L74 57" stroke="rgba(255,255,255,0.55)" strokeWidth="1.5" strokeLinecap="round" />
        {/* Warm smile */}
        <path d="M56 68 Q64 74 72 68" stroke="#995b46" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  /* ====================================================================== */
  /* 3. ماهان — Boy: Headphones around neck, sporty top, emerald-teal        */
  /* ====================================================================== */
  if (preset === "mahan") {
    return (
      <svg viewBox="0 0 128 128" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id={gBg} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6ee7b7" />
            <stop offset="55%" stopColor="#14b8a6" />
            <stop offset="100%" stopColor="#0f766e" />
          </linearGradient>
          <linearGradient id={gOutfit} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#090d16" />
          </linearGradient>
          <linearGradient id={gSkin} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f1c29f" />
            <stop offset="100%" stopColor="#d89b74" />
          </linearGradient>
        </defs>
        <rect width="128" height="128" fill={`url(#${gBg})`} />
        <circle cx="96" cy="28" r="30" fill="rgba(255,255,255,0.22)" />
        {/* Sporty zip top */}
        <path d="M16 128 C20 96, 38 87, 64 87 C90 87, 108 96, 112 128 Z" fill={`url(#${gOutfit})`} />
        <path d="M64 95 L64 128" stroke="#2dd4bf" strokeWidth="2.5" opacity="0.7" />
        {/* Neck */}
        <rect x="54" y="72" width="20" height="22" rx="9" fill="#d0936d" />
        {/* Studio Headphones around neck */}
        <path d="M40 94 C44 109, 84 109, 88 94" fill="none" stroke="#94a3b8" strokeWidth="6" strokeLinecap="round" />
        <rect x="35" y="84" width="12" height="19" rx="6" fill="#0f172a" stroke="#5eead4" strokeWidth="2" />
        <rect x="81" y="84" width="12" height="19" rx="6" fill="#0f172a" stroke="#5eead4" strokeWidth="2" />
        {/* Ears + Face */}
        <circle cx="38" cy="55" r="6" fill="#e1a883" />
        <circle cx="90" cy="55" r="6" fill="#e1a883" />
        <rect x="40" y="28" width="48" height="53" rx="23" fill={`url(#${gSkin})`} />
        {/* Textured fade hair */}
        <path
          d="M38 49 C38 28, 48 16, 64 16 C80 16, 90 28, 90 49 C86 38, 79 31, 64 31 C49 31, 42 38, 38 49 Z"
          fill="#171721"
        />
        <path d="M48 24 Q64 17 80 24" stroke="#334155" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        {/* Eyes & Smile */}
        <path d="M47 46 Q53 43 58 46" stroke="#171721" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        <path d="M70 46 Q75 43 81 46" stroke="#171721" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        <circle cx="53" cy="54" r="3.3" fill="#111827" />
        <circle cx="75" cy="54" r="3.3" fill="#111827" />
        <circle cx="54.2" cy="52.8" r="1.2" fill="#fff" />
        <circle cx="76.2" cy="52.8" r="1.2" fill="#fff" />
        <path d="M55 66 Q64 74 73 66" stroke="#7c422f" strokeWidth="2.8" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  /* ====================================================================== */
  /* 4. سارا — Girl: Long wavy hair, minimal earrings, pastel pink-violet    */
  /* ====================================================================== */
  if (preset === "sara") {
    return (
      <svg viewBox="0 0 128 128" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id={gBg} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fbcfe8" />
            <stop offset="55%" stopColor="#f472b6" />
            <stop offset="100%" stopColor="#7e22ce" />
          </linearGradient>
          <linearGradient id={gHair} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4c231c" />
            <stop offset="100%" stopColor="#29120e" />
          </linearGradient>
          <linearGradient id={gOutfit} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#e9d5ff" />
            <stop offset="100%" stopColor="#a855f7" />
          </linearGradient>
          <linearGradient id={gSkin} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fde2d0" />
            <stop offset="100%" stopColor="#efc0a6" />
          </linearGradient>
        </defs>
        <rect width="128" height="128" fill={`url(#${gBg})`} />
        <circle cx="28" cy="24" r="34" fill="rgba(255,255,255,0.26)" />
        {/* Back flowing wavy hair */}
        <path
          d="M27 56 C24 28, 42 15, 64 15 C86 15, 104 28, 101 56 C103 78, 107 98, 98 118 L30 118 C21 98, 25 78, 27 56 Z"
          fill={`url(#${gHair})`}
        />
        {/* Shoulders / Top */}
        <path d="M22 128 C27 98, 43 90, 64 90 C85 90, 101 98, 106 128 Z" fill={`url(#${gOutfit})`} />
        {/* Neck */}
        <rect x="55" y="74" width="18" height="22" rx="8" fill="#e8b498" />
        {/* Minimal pearl earrings */}
        <circle cx="38" cy="64" r="3.2" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1" />
        <circle cx="90" cy="64" r="3.2" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1" />
        {/* Face */}
        <rect x="41" y="31" width="46" height="51" rx="22" fill={`url(#${gSkin})`} />
        {/* Curtain bangs */}
        <path
          d="M39 51 C39 30, 50 20, 64 20 C78 20, 89 30, 89 51 C82 39, 73 33, 64 30 C55 33, 46 39, 39 51 Z"
          fill={`url(#${gHair})`}
        />
        <path d="M49 27 Q64 21 79 27" stroke="#7c3f34" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.7" />
        {/* Expressive eyes + blush + smile */}
        <path d="M47 48 Q53 45 58 47" stroke="#3b1d18" strokeWidth="2" strokeLinecap="round" fill="none" />
        <path d="M70 47 Q75 45 81 48" stroke="#3b1d18" strokeWidth="2" strokeLinecap="round" fill="none" />
        <circle cx="53" cy="55" r="3.3" fill="#231214" />
        <circle cx="75" cy="55" r="3.3" fill="#231214" />
        <circle cx="54.2" cy="53.8" r="1.2" fill="#fff" />
        <circle cx="76.2" cy="53.8" r="1.2" fill="#fff" />
        <ellipse cx="47" cy="63" rx="5" ry="2.4" fill="#fb7185" opacity="0.34" />
        <ellipse cx="81" cy="63" rx="5" ry="2.4" fill="#fb7185" opacity="0.34" />
        <path d="M56 68 Q64 74 72 68" stroke="#be4b63" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  /* ====================================================================== */
  /* 5. نگین — Girl: Round glasses, high bun, cozy sweater, cyan-lavender    */
  /* ====================================================================== */
  if (preset === "negin") {
    return (
      <svg viewBox="0 0 128 128" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id={gBg} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#a5f3fc" />
            <stop offset="55%" stopColor="#93c5fd" />
            <stop offset="100%" stopColor="#9333ea" />
          </linearGradient>
          <linearGradient id={gOutfit} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f5f3ff" />
            <stop offset="100%" stopColor="#c4b5fd" />
          </linearGradient>
          <linearGradient id={gSkin} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fce0cc" />
            <stop offset="100%" stopColor="#eab99a" />
          </linearGradient>
        </defs>
        <rect width="128" height="128" fill={`url(#${gBg})`} />
        <circle cx="98" cy="24" r="30" fill="rgba(255,255,255,0.25)" />
        {/* Top hair bun */}
        <circle cx="64" cy="18" r="14" fill="#1e1b2e" />
        <path d="M52 24 Q64 19 76 24" stroke="#f472b6" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        {/* Cozy ribbed sweater */}
        <path d="M18 128 C23 97, 40 88, 64 88 C88 88, 105 97, 110 128 Z" fill={`url(#${gOutfit})`} />
        <path d="M46 90 C54 104, 74 104, 82 90" fill="none" stroke="#a78bfa" strokeWidth="5" strokeLinecap="round" opacity="0.55" />
        {/* Neck + Ears */}
        <rect x="55" y="74" width="18" height="20" rx="8" fill="#e2ae8f" />
        <circle cx="39" cy="57" r="5.5" fill="#edc0a3" />
        <circle cx="89" cy="57" r="5.5" fill="#edc0a3" />
        {/* Face */}
        <rect x="41" y="31" width="46" height="51" rx="22" fill={`url(#${gSkin})`} />
        {/* Side-swept bangs */}
        <path
          d="M39 53 C39 30, 49 21, 64 21 C79 21, 89 30, 89 53 C83 41, 76 36, 68 35 C58 38, 48 41, 39 53 Z"
          fill="#1e1b2e"
        />
        {/* Eyes */}
        <circle cx="52" cy="56" r="3" fill="#181826" />
        <circle cx="76" cy="56" r="3" fill="#181826" />
        <circle cx="53" cy="54.8" r="1.1" fill="#fff" />
        <circle cx="77" cy="54.8" r="1.1" fill="#fff" />
        {/* Stylish round gold glasses */}
        <circle cx="52" cy="56" r="9.5" fill="rgba(255,255,255,0.16)" stroke="#f59e0b" strokeWidth="2.4" />
        <circle cx="76" cy="56" r="9.5" fill="rgba(255,255,255,0.16)" stroke="#f59e0b" strokeWidth="2.4" />
        <path d="M61.5 56 L66.5 56" stroke="#f59e0b" strokeWidth="2.4" />
        {/* Smile + blush */}
        <ellipse cx="47" cy="65" rx="4.2" ry="2" fill="#f472b6" opacity="0.32" />
        <ellipse cx="81" cy="65" rx="4.2" ry="2" fill="#f472b6" opacity="0.32" />
        <path d="M57 70 Q64 75 71 70" stroke="#b95567" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  /* ====================================================================== */
  /* 6. ترانه — Girl: Short bob haircut, casual jacket, coral-rose gradient  */
  /* ====================================================================== */
  if (preset === "taraneh") {
    return (
      <svg viewBox="0 0 128 128" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id={gBg} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fecdd3" />
            <stop offset="52%" stopColor="#fb7185" />
            <stop offset="100%" stopColor="#be123c" />
          </linearGradient>
          <linearGradient id={gOutfit} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4f46e5" />
            <stop offset="100%" stopColor="#1e1b4b" />
          </linearGradient>
          <linearGradient id={gSkin} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fde1cd" />
            <stop offset="100%" stopColor="#ecba9b" />
          </linearGradient>
        </defs>
        <rect width="128" height="128" fill={`url(#${gBg})`} />
        <circle cx="30" cy="28" r="32" fill="rgba(255,255,255,0.24)" />
        {/* Sleek short bob hair silhouette */}
        <path
          d="M31 54 C30 27, 45 16, 64 16 C83 16, 98 27, 97 54 C97 72, 95 83, 87 88 L41 88 C33 83, 31 72, 31 54 Z"
          fill="#261822"
        />
        {/* Jacket over white tee */}
        <path d="M20 128 C25 97, 42 89, 64 89 C86 89, 103 97, 108 128 Z" fill={`url(#${gOutfit})`} />
        <path d="M51 90 L64 128 L77 90 Z" fill="#f8fafc" />
        {/* Neck */}
        <rect x="55" y="73" width="18" height="21" rx="8" fill="#e5b193" />
        {/* Face */}
        <rect x="41" y="30" width="46" height="51" rx="22" fill={`url(#${gSkin})`} />
        {/* Bob bangs with glossy highlight */}
        <path
          d="M39 50 C40 28, 50 20, 64 20 C78 20, 88 28, 89 50 C81 37, 73 32, 60 33 C51 34, 44 40, 39 50 Z"
          fill="#261822"
        />
        <path d="M49 27 Q62 21 76 26" stroke="#6b425a" strokeWidth="2.8" strokeLinecap="round" fill="none" opacity="0.7" />
        {/* Eyes & cheerful grin */}
        <circle cx="53" cy="54" r="3.3" fill="#1e1520" />
        <circle cx="75" cy="54" r="3.3" fill="#1e1520" />
        <circle cx="54.2" cy="52.8" r="1.2" fill="#fff" />
        <circle cx="76.2" cy="52.8" r="1.2" fill="#fff" />
        <ellipse cx="47" cy="62" rx="4.5" ry="2.2" fill="#fb7185" opacity="0.35" />
        <ellipse cx="81" cy="62" rx="4.5" ry="2.2" fill="#fb7185" opacity="0.35" />
        <path d="M55 67 Q64 75 73 67" stroke="#be123c" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  /* ====================================================================== */
  /* 7. آرش — Man: Neat beard, smart-casual shirt/blazer, deep ocean-blue    */
  /* ====================================================================== */
  if (preset === "arash") {
    return (
      <svg viewBox="0 0 128 128" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id={gBg} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#7dd3fc" />
            <stop offset="52%" stopColor="#2563eb" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
          <linearGradient id={gOutfit} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#090d1a" />
          </linearGradient>
          <linearGradient id={gSkin} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f1c3a4" />
            <stop offset="100%" stopColor="#d99d7a" />
          </linearGradient>
        </defs>
        <rect width="128" height="128" fill={`url(#${gBg})`} />
        <circle cx="94" cy="26" r="34" fill="rgba(255,255,255,0.2)" />
        {/* Smart-casual blazer + crisp white collar */}
        <path d="M14 128 C19 95, 38 86, 64 86 C90 86, 109 95, 114 128 Z" fill={`url(#${gOutfit})`} />
        <path d="M49 87 L64 118 L79 87 Z" fill="#f8fafc" />
        <path d="M44 88 L56 112 L50 116 L38 92 Z" fill="#334155" />
        <path d="M84 88 L72 112 L78 116 L90 92 Z" fill="#334155" />
        {/* Neck */}
        <rect x="54" y="72" width="20" height="22" rx="9" fill="#d39673" />
        {/* Ears + Face */}
        <circle cx="37" cy="55" r="6.5" fill="#e1a785" />
        <circle cx="91" cy="55" r="6.5" fill="#e1a785" />
        <rect x="39" y="27" width="50" height="55" rx="24" fill={`url(#${gSkin})`} />
        {/* Styled voluminous dark hair */}
        <path
          d="M37 52 C35 28, 46 15, 65 15 C84 15, 93 28, 91 52 C88 39, 81 32, 66 32 C53 32, 43 37, 37 52 Z"
          fill="#181c2c"
        />
        <path d="M48 23 Q64 18 81 24" stroke="#3b4566" strokeWidth="2.8" strokeLinecap="round" fill="none" />
        {/* Neat sculpted beard & mustache */}
        <path
          d="M40 58 C41 74, 50 83, 64 83 C78 83, 87 74, 88 58 C84 68, 76 74, 64 74 C52 74, 44 68, 40 58 Z"
          fill="#1f2436"
          opacity="0.88"
        />
        <path d="M55 66 Q64 62 73 66" stroke="#1f2436" strokeWidth="3.2" strokeLinecap="round" fill="none" />
        {/* Eyebrows, Eyes & confident smile */}
        <path d="M46 46 Q52 43 58 45" stroke="#181c2c" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        <path d="M70 45 Q76 43 82 46" stroke="#181c2c" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        <circle cx="52.5" cy="53" r="3.2" fill="#111827" />
        <circle cx="75.5" cy="53" r="3.2" fill="#111827" />
        <circle cx="53.6" cy="51.8" r="1.1" fill="#fff" />
        <circle cx="76.6" cy="51.8" r="1.1" fill="#fff" />
        <path d="M57 70 Q64 74 71 70" stroke="#f8fafc" strokeWidth="2.4" strokeLinecap="round" fill="none" opacity="0.9" />
      </svg>
    );
  }

  /* ====================================================================== */
  /* 8. کاوه — Man: Clean-shaven executive, turtleneck, slate-violet         */
  /* ====================================================================== */
  if (preset === "kaveh") {
    return (
      <svg viewBox="0 0 128 128" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id={gBg} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#cbd5e1" />
            <stop offset="50%" stopColor="#6366f1" />
            <stop offset="100%" stopColor="#312e81" />
          </linearGradient>
          <linearGradient id={gOutfit} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1e1b2e" />
            <stop offset="100%" stopColor="#090912" />
          </linearGradient>
          <linearGradient id={gSkin} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f5cfb5" />
            <stop offset="100%" stopColor="#dfaa88" />
          </linearGradient>
        </defs>
        <rect width="128" height="128" fill={`url(#${gBg})`} />
        <circle cx="28" cy="24" r="34" fill="rgba(255,255,255,0.22)" />
        {/* Executive Turtleneck */}
        <path d="M15 128 C20 96, 38 87, 64 87 C90 87, 108 96, 113 128 Z" fill={`url(#${gOutfit})`} />
        <rect x="49" y="77" width="30" height="19" rx="7" fill="#27243b" />
        <path d="M51 84 L77 84" stroke="rgba(255,255,255,0.16)" strokeWidth="2" />
        {/* Ears & Sculpted Clean-Shaven Face */}
        <circle cx="38" cy="54" r="6" fill="#e4b08f" />
        <circle cx="90" cy="54" r="6" fill="#e4b08f" />
        <rect x="40" y="27" width="48" height="53" rx="22" fill={`url(#${gSkin})`} />
        {/* Sleek swept-back hair with subtle silver temple glint */}
        <path
          d="M38 49 C37 26, 48 15, 64 15 C80 15, 91 26, 90 49 C86 36, 78 30, 64 30 C50 30, 42 36, 38 49 Z"
          fill="#27273a"
        />
        <path d="M40 43 L44 37" stroke="#cbd5e1" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
        <path d="M88 43 L84 37" stroke="#cbd5e1" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
        {/* Eyes & Calm Confident Smile */}
        <path d="M46 46 L58 45" stroke="#27273a" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M70 45 L82 46" stroke="#27273a" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="52.5" cy="53" r="3.1" fill="#181826" />
        <circle cx="75.5" cy="53" r="3.1" fill="#181826" />
        <circle cx="53.6" cy="51.9" r="1.1" fill="#fff" />
        <circle cx="76.6" cy="51.9" r="1.1" fill="#fff" />
        <path d="M55 68 Q64 73 73 67" stroke="#9b5c46" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  /* ====================================================================== */
  /* 9. فرهاد — Man: Glasses + trimmed beard, senior tech lead, amber-purple */
  /* ====================================================================== */
  if (preset === "farhad") {
    return (
      <svg viewBox="0 0 128 128" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id={gBg} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="50%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#6b21a8" />
          </linearGradient>
          <linearGradient id={gOutfit} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1e3a5f" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
          <linearGradient id={gSkin} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f0bf9c" />
            <stop offset="100%" stopColor="#d49670" />
          </linearGradient>
        </defs>
        <rect width="128" height="128" fill={`url(#${gBg})`} />
        <circle cx="96" cy="24" r="32" fill="rgba(255,255,255,0.24)" />
        {/* Tech-lead collared overshirt */}
        <path d="M14 128 C19 96, 38 87, 64 87 C90 87, 109 96, 114 128 Z" fill={`url(#${gOutfit})`} />
        <path d="M51 88 L64 114 L77 88 Z" fill="#e2e8f0" />
        <rect x="54" y="72" width="20" height="22" rx="9" fill="#ce906c" />
        <circle cx="37" cy="55" r="6" fill="#dca17e" />
        <circle cx="91" cy="55" r="6" fill="#dca17e" />
        {/* Face */}
        <rect x="39" y="27" width="50" height="55" rx="24" fill={`url(#${gSkin})`} />
        {/* Neat short hair */}
        <path
          d="M38 49 C37 26, 48 16, 64 16 C80 16, 91 26, 90 49 C86 37, 78 32, 64 32 C50 32, 42 37, 38 49 Z"
          fill="#292023"
        />
        {/* Full trimmed beard */}
        <path
          d="M39 58 C40 76, 50 85, 64 85 C78 85, 88 76, 89 58 C84 69, 76 74, 64 74 C52 74, 44 69, 39 58 Z"
          fill="#2d2326"
        />
        <path d="M54 67 Q64 62 74 67" stroke="#2d2326" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        {/* Eyes & Glasses */}
        <circle cx="52" cy="53" r="3" fill="#181826" />
        <circle cx="76" cy="53" r="3" fill="#181826" />
        <circle cx="53" cy="51.9" r="1" fill="#fff" />
        <circle cx="77" cy="51.9" r="1" fill="#fff" />
        <rect x="42" y="45" width="20" height="14" rx="4.5" fill="rgba(255,255,255,0.16)" stroke="#1f1621" strokeWidth="2.8" />
        <rect x="66" y="45" width="20" height="14" rx="4.5" fill="rgba(255,255,255,0.16)" stroke="#1f1621" strokeWidth="2.8" />
        <path d="M62 52 L66 52" stroke="#1f1621" strokeWidth="2.8" />
        {/* Warm smile */}
        <path d="M57 71 Q64 75 71 71" stroke="#f8fafc" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  /* ====================================================================== */
  /* 10. مریم — Woman: Elegant blazer, styled hair, royal purple-pink        */
  /* ====================================================================== */
  if (preset === "maryam") {
    return (
      <svg viewBox="0 0 128 128" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id={gBg} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#e879f9" />
            <stop offset="52%" stopColor="#a855f7" />
            <stop offset="100%" stopColor="#831843" />
          </linearGradient>
          <linearGradient id={gOutfit} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#312e81" />
            <stop offset="100%" stopColor="#1e1b4b" />
          </linearGradient>
          <linearGradient id={gSkin} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fce0cd" />
            <stop offset="100%" stopColor="#eab798" />
          </linearGradient>
        </defs>
        <rect width="128" height="128" fill={`url(#${gBg})`} />
        <circle cx="30" cy="24" r="34" fill="rgba(255,255,255,0.22)" />
        {/* Styled voluminous back hair */}
        <path
          d="M28 54 C27 25, 44 15, 64 15 C84 15, 101 25, 100 54 C100 76, 94 94, 86 102 L42 102 C34 94, 28 76, 28 54 Z"
          fill="#221524"
        />
        {/* Professional Blazer & Silk Blouse */}
        <path d="M18 128 C23 96, 40 88, 64 88 C88 88, 105 96, 110 128 Z" fill={`url(#${gOutfit})`} />
        <path d="M51 89 L64 120 L77 89 Z" fill="#fdf2f8" />
        <path d="M44 90 L57 116 L51 120 L38 94 Z" fill="#4338ca" />
        <path d="M84 90 L71 116 L77 120 L90 94 Z" fill="#4338ca" />
        {/* Neck + Earrings */}
        <rect x="55" y="73" width="18" height="21" rx="8" fill="#e2ad8f" />
        <circle cx="39" cy="63" r="2.8" fill="#fde68a" />
        <circle cx="89" cy="63" r="2.8" fill="#fde68a" />
        {/* Face */}
        <rect x="41" y="30" width="46" height="51" rx="22" fill={`url(#${gSkin})`} />
        {/* Side-parted styled hair */}
        <path
          d="M39 51 C39 28, 50 19, 66 19 C81 19, 89 29, 89 51 C83 38, 76 34, 69 32 C59 38, 48 40, 39 51 Z"
          fill="#221524"
        />
        <path d="M52 25 Q67 20 80 27" stroke="#5b3761" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        {/* Eyes & Composed Smile */}
        <path d="M47 47 Q53 44 58 46" stroke="#221524" strokeWidth="2" strokeLinecap="round" fill="none" />
        <path d="M70 46 Q75 44 81 47" stroke="#221524" strokeWidth="2" strokeLinecap="round" fill="none" />
        <circle cx="53" cy="54" r="3.2" fill="#1c1120" />
        <circle cx="75" cy="54" r="3.2" fill="#1c1120" />
        <circle cx="54.1" cy="52.8" r="1.15" fill="#fff" />
        <circle cx="76.1" cy="52.8" r="1.15" fill="#fff" />
        <ellipse cx="47" cy="62" rx="4.4" ry="2.1" fill="#ec4899" opacity="0.28" />
        <ellipse cx="81" cy="62" rx="4.4" ry="2.1" fill="#ec4899" opacity="0.28" />
        <path d="M56 68 Q64 74 72 68" stroke="#be185d" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  /* ====================================================================== */
  /* 11. نازنین — Woman: Minimalist headscarf/shawl, teal-cyan gradient      */
  /* ====================================================================== */
  if (preset === "nazanin") {
    return (
      <svg viewBox="0 0 128 128" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id={gBg} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#99f6e4" />
            <stop offset="52%" stopColor="#22d3ee" />
            <stop offset="100%" stopColor="#0369a1" />
          </linearGradient>
          <linearGradient id={gOutfit} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0f766e" />
            <stop offset="100%" stopColor="#134e4a" />
          </linearGradient>
          <linearGradient id={gGlow} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ecfeff" />
            <stop offset="55%" stopColor="#a5f3fc" />
            <stop offset="100%" stopColor="#38bdf8" />
          </linearGradient>
          <linearGradient id={gSkin} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fde1ce" />
            <stop offset="100%" stopColor="#eab798" />
          </linearGradient>
        </defs>
        <rect width="128" height="128" fill={`url(#${gBg})`} />
        <circle cx="94" cy="24" r="32" fill="rgba(255,255,255,0.26)" />
        {/* Outer minimalist draped headscarf silhouette */}
        <path
          d="M27 58 C27 25, 43 16, 64 16 C85 16, 101 25, 101 58 C101 76, 105 94, 110 128 L18 128 C23 94, 27 76, 27 58 Z"
          fill={`url(#${gGlow})`}
        />
        {/* Inner shoulder tunic */}
        <path d="M24 128 C30 100, 44 92, 64 92 C84 92, 98 100, 104 128 Z" fill={`url(#${gOutfit})`} />
        {/* Soft draped scarf fold across shoulders */}
        <path
          d="M32 76 C40 96, 86 98, 96 76 C98 90, 92 106, 76 112 C56 116, 36 106, 32 76 Z"
          fill="rgba(255,255,255,0.48)"
        />
        {/* Subtle inner under-scarf shadow */}
        <ellipse cx="64" cy="54" rx="26" ry="29" fill="#0f766e" opacity="0.24" />
        {/* Face */}
        <rect x="42" y="30" width="44" height="50" rx="22" fill={`url(#${gSkin})`} />
        {/* Delicate front hair peek under shawl */}
        <path d="M44 43 C48 31, 56 28, 64 28 C72 28, 80 31, 84 43 C77 35, 51 35, 44 43 Z" fill="#2c1d1b" opacity="0.85" />
        {/* Warm expressive eyes & friendly smile */}
        <path d="M48 48 Q53 45 58 47" stroke="#2c1d1b" strokeWidth="2" strokeLinecap="round" fill="none" />
        <path d="M70 47 Q75 45 80 48" stroke="#2c1d1b" strokeWidth="2" strokeLinecap="round" fill="none" />
        <circle cx="53" cy="55" r="3.2" fill="#1e1416" />
        <circle cx="75" cy="55" r="3.2" fill="#1e1416" />
        <circle cx="54.1" cy="53.8" r="1.15" fill="#fff" />
        <circle cx="76.1" cy="53.8" r="1.15" fill="#fff" />
        <ellipse cx="48" cy="63" rx="4.5" ry="2.2" fill="#fb7185" opacity="0.32" />
        <ellipse cx="80" cy="63" rx="4.5" ry="2.2" fill="#fb7185" opacity="0.32" />
        <path d="M56 68 Q64 74 72 68" stroke="#b54d5f" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  /* ====================================================================== */
  /* 12. الهام — Woman: Glasses, sleek formal attire, soft gold-rose         */
  /* ====================================================================== */
  return (
    <svg viewBox="0 0 128 128" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id={gBg} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="48%" stopColor="#f9a8d4" />
          <stop offset="100%" stopColor="#be185d" />
        </linearGradient>
        <linearGradient id={gOutfit} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#881337" />
          <stop offset="100%" stopColor="#4c0519" />
        </linearGradient>
        <linearGradient id={gSkin} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fbe0cc" />
          <stop offset="100%" stopColor="#e8b697" />
        </linearGradient>
      </defs>
      <rect width="128" height="128" fill={`url(#${gBg})`} />
      <circle cx="28" cy="26" r="32" fill="rgba(255,255,255,0.28)" />
      {/* Neatly styled updo/back hair */}
      <path
        d="M31 53 C31 26, 46 16, 64 16 C82 16, 97 26, 97 53 C96 71, 91 84, 83 92 L45 92 C37 84, 32 71, 31 53 Z"
        fill="#2e1d26"
      />
      {/* Formal burgundy blazer + cream silk V-neck */}
      <path d="M18 128 C23 96, 40 88, 64 88 C88 88, 105 96, 110 128 Z" fill={`url(#${gOutfit})`} />
      <path d="M51 89 L64 118 L77 89 Z" fill="#fef3c7" />
      <rect x="55" y="73" width="18" height="21" rx="8" fill="#e1ab8c" />
      {/* Face */}
      <rect x="41" y="30" width="46" height="51" rx="22" fill={`url(#${gSkin})`} />
      {/* Swept front hair */}
      <path
        d="M39 50 C40 28, 51 20, 65 20 C79 20, 88 28, 89 50 C82 37, 74 33, 64 31 C54 36, 45 39, 39 50 Z"
        fill="#2e1d26"
      />
      {/* Eyes */}
      <circle cx="52" cy="55" r="3" fill="#1e141a" />
      <circle cx="76" cy="55" r="3" fill="#1e141a" />
      <circle cx="53" cy="53.8" r="1.1" fill="#fff" />
      <circle cx="77" cy="53.8" r="1.1" fill="#fff" />
      {/* Refined Cat-Eye / Formal Glasses */}
      <path
        d="M41 51 C41 47, 45 46, 52 46 C58 46, 61 49, 61 54 C61 59, 57 62, 51 62 C45 62, 41 58, 41 51 Z"
        fill="rgba(255,255,255,0.18)"
        stroke="#4c0519"
        strokeWidth="2.5"
      />
      <path
        d="M87 51 C87 47, 83 46, 76 46 C70 46, 67 49, 67 54 C67 59, 71 62, 77 62 C83 62, 87 58, 87 51 Z"
        fill="rgba(255,255,255,0.18)"
        stroke="#4c0519"
        strokeWidth="2.5"
      />
      <path d="M61 53 L67 53" stroke="#4c0519" strokeWidth="2.5" />
      {/* Warm formal smile */}
      <ellipse cx="47" cy="64" rx="4" ry="1.9" fill="#f472b6" opacity="0.3" />
      <ellipse cx="81" cy="64" rx="4" ry="1.9" fill="#f472b6" opacity="0.3" />
      <path d="M56 69 Q64 74 72 69" stroke="#9f1239" strokeWidth="2.6" strokeLinecap="round" fill="none" />
    </svg>
  );
}
