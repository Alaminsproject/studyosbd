import React, { useId } from 'react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';
import {
  CharacterAccessoryId,
  CharacterBackgroundId,
  CharacterId,
  CharacterOutfitId,
  CharacterPose,
} from '@/types';
import { getCharacterStage } from '@/lib/characterSystem';

interface CharacterAvatarProps {
  characterId: CharacterId;
  outfit?: CharacterOutfitId;
  accessory?: CharacterAccessoryId;
  background?: CharacterBackgroundId;
  pose?: CharacterPose;
  level?: number;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  animated?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<CharacterAvatarProps['size']>, string> = {
  xs: 'w-12 h-12 rounded-2xl',
  sm: 'w-16 h-16 rounded-[1.35rem]',
  md: 'w-24 h-24 rounded-3xl',
  lg: 'w-36 h-36 rounded-[2rem]',
  xl: 'w-44 h-44 rounded-[2.25rem]',
};

const CHARACTER_PALETTE: Record<
  CharacterId,
  {
    skin: string;
    skinShadow: string;
    hair: string;
    hairHighlight: string;
    eye: string;
    blush: string;
    accent: string;
    headscarf?: string;
    headscarfShade?: string;
  }
> = {
  ayan: {
    skin: '#F0C097',
    skinShadow: '#DC9F70',
    hair: '#1E293B',
    hairHighlight: '#334155',
    eye: '#0F172A',
    blush: '#F48FB1',
    accent: '#22D3EE',
  },
  nabila: {
    skin: '#F3C7A3',
    skinShadow: '#DEA57A',
    hair: '#1E1B4B',
    hairHighlight: '#312E81',
    eye: '#1E1B4B',
    blush: '#FB7185',
    accent: '#C084FC',
    headscarf: '#0D9488',
    headscarfShade: '#115E59',
  },
  rafi: {
    skin: '#D69B6E',
    skinShadow: '#BC7C4E',
    hair: '#18181B',
    hairHighlight: '#3F3F46',
    eye: '#18181B',
    blush: '#F59E0B',
    accent: '#10B981',
  },
  tasnima: {
    skin: '#F7CEAE',
    skinShadow: '#E3AA80',
    hair: '#292524',
    hairHighlight: '#57534E',
    eye: '#1C1917',
    blush: '#FDA4AF',
    accent: '#F59E0B',
  },
};

export const CharacterAvatar: React.FC<CharacterAvatarProps> = ({
  characterId,
  outfit = 'starter_hoodie',
  accessory = 'none',
  background = 'study_desk',
  pose = 'calm',
  level = 1,
  size = 'md',
  animated = true,
  className,
}) => {
  const uid = useId().replace(/:/g, '');
  const palette = CHARACTER_PALETTE[characterId] ?? CHARACTER_PALETTE.ayan;
  const stage = getCharacterStage(level);

  const renderBackground = () => {
    switch (background) {
      case 'green_campus':
        return (
          <g>
            <defs>
              <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0EA5E9" />
                <stop offset="65%" stopColor="#BAE6FD" />
                <stop offset="100%" stopColor="#DCFCE7" />
              </linearGradient>
            </defs>
            <rect width="200" height="200" fill={`url(#${uid}-bg)`} />
            <circle cx="158" cy="36" r="16" fill="#FDE047" opacity="0.95" />
            <ellipse cx="44" cy="40" rx="18" ry="8" fill="#FFFFFF" opacity="0.7" />
            <ellipse cx="56" cy="36" rx="12" ry="7" fill="#FFFFFF" opacity="0.7" />
            <path d="M0 148 Q50 132 105 144 T200 138 L200 200 L0 200 Z" fill="#22C55E" opacity="0.85" />
            <path d="M0 162 Q65 150 135 162 T200 156 L200 200 L0 200 Z" fill="#16A34A" />
            <circle cx="28" cy="126" r="18" fill="#15803D" opacity="0.8" />
            <rect x="25" y="138" width="6" height="16" fill="#78350F" />
          </g>
        );
      case 'rooftop_breeze':
        return (
          <g>
            <defs>
              <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0F172A" />
                <stop offset="60%" stopColor="#312E81" />
                <stop offset="100%" stopColor="#1E1B4B" />
              </linearGradient>
            </defs>
            <rect width="200" height="200" fill={`url(#${uid}-bg)`} />
            <circle cx="156" cy="38" r="13" fill="#FEF08A" />
            <circle cx="161" cy="35" r="11" fill="#1E1B4B" />
            <circle cx="34" cy="32" r="2" fill="#FFFFFF" opacity="0.9" />
            <circle cx="72" cy="24" r="1.5" fill="#A5F3FC" opacity="0.85" />
            <circle cx="115" cy="44" r="2" fill="#FFFFFF" opacity="0.75" />
            <circle cx="176" cy="76" r="1.5" fill="#FDE68A" opacity="0.8" />
            <rect x="0" y="156" width="200" height="44" fill="#1E293B" />
            <line x1="0" y1="156" x2="200" y2="156" stroke="#38BDF8" strokeWidth="2" opacity="0.5" />
            <rect x="18" y="122" width="18" height="34" fill="#0F172A" opacity="0.55" />
            <rect x="164" y="128" width="20" height="28" fill="#0F172A" opacity="0.55" />
          </g>
        );
      case 'library_hall':
        return (
          <g>
            <defs>
              <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#291D16" />
                <stop offset="100%" stopColor="#45271A" />
              </linearGradient>
            </defs>
            <rect width="200" height="200" fill={`url(#${uid}-bg)`} />
            <rect x="12" y="22" width="44" height="145" rx="4" fill="#5C3422" stroke="#78462E" strokeWidth="2" />
            <rect x="144" y="22" width="44" height="145" rx="4" fill="#5C3422" stroke="#78462E" strokeWidth="2" />
            <line x1="12" y1="60" x2="56" y2="60" stroke="#92563A" strokeWidth="3" />
            <line x1="12" y1="100" x2="56" y2="100" stroke="#92563A" strokeWidth="3" />
            <line x1="144" y1="60" x2="188" y2="60" stroke="#92563A" strokeWidth="3" />
            <line x1="144" y1="100" x2="188" y2="100" stroke="#92563A" strokeWidth="3" />
            <rect x="18" y="34" width="7" height="24" rx="1" fill="#F59E0B" />
            <rect x="27" y="38" width="8" height="20" rx="1" fill="#38BDF8" />
            <rect x="37" y="32" width="7" height="26" rx="1" fill="#10B981" />
            <rect x="152" y="36" width="8" height="22" rx="1" fill="#EC4899" />
            <rect x="163" y="32" width="7" height="26" rx="1" fill="#FACC15" />
            <rect x="172" y="38" width="8" height="20" rx="1" fill="#60A5FA" />
            <circle cx="100" cy="40" r="34" fill="#FDE68A" opacity="0.16" />
          </g>
        );
      case 'sunrise_peak':
        return (
          <g>
            <defs>
              <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#7C2D12" />
                <stop offset="48%" stopColor="#F97316" />
                <stop offset="100%" stopColor="#FDE047" />
              </linearGradient>
            </defs>
            <rect width="200" height="200" fill={`url(#${uid}-bg)`} />
            <circle cx="100" cy="112" r="44" fill="#FEF08A" opacity="0.9" />
            <path d="M0 165 L52 120 L100 155 L152 114 L200 162 L200 200 L0 200 Z" fill="#4C1D95" opacity="0.7" />
            <path d="M0 178 L75 144 L132 170 L200 142 L200 200 L0 200 Z" fill="#1E1B4B" opacity="0.85" />
          </g>
        );
      case 'study_desk':
      default:
        return (
          <g>
            <defs>
              <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#0B132B" />
                <stop offset="55%" stopColor="#1C2541" />
                <stop offset="100%" stopColor="#1E293B" />
              </linearGradient>
            </defs>
            <rect width="200" height="200" fill={`url(#${uid}-bg)`} />
            <circle cx="150" cy="46" r="42" fill="#22D3EE" opacity="0.12" />
            <circle cx="48" cy="54" r="32" fill="#818CF8" opacity="0.12" />
            <rect x="0" y="156" width="200" height="44" fill="#0F172A" />
            <line x1="0" y1="156" x2="200" y2="156" stroke="#38BDF8" strokeWidth="1.5" opacity="0.35" />
            {/* Desk lamp silhouette */}
            <path d="M168 156 L168 118 L152 104" stroke="#64748B" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            <path d="M142 100 L160 108 L148 116 Z" fill="#FBBF24" opacity="0.9" />
            <polygon points="148,116 122,156 164,156" fill="#FDE68A" opacity="0.12" />
          </g>
        );
    }
  };

  const renderOutfit = () => {
    switch (outfit) {
      case 'scholar_blazer':
        return (
          <g>
            {/* White shirt + tie */}
            <path d="M62 146 Q100 132 138 146 L146 200 L54 200 Z" fill="#1E3A8A" />
            <polygon points="88,140 112,140 100,174" fill="#F8FAFC" />
            <polygon points="97,144 103,144 105,172 100,178 95,172" fill="#DC2626" />
            {/* Blazer lapels */}
            <path d="M74 140 L94 176 L84 178 L66 150 Z" fill="#172554" />
            <path d="M126 140 L106 176 L116 178 L134 150 Z" fill="#172554" />
            {/* Gold pocket crest */}
            <circle cx="122" cy="166" r="5" fill="#FACC15" />
          </g>
        );
      case 'science_coat':
        return (
          <g>
            <path d="M60 146 Q100 132 140 146 L148 200 L52 200 Z" fill="#F1F5F9" />
            <polygon points="86,140 114,140 100,178" fill="#0EA5E9" />
            <line x1="100" y1="164" x2="100" y2="200" stroke="#CBD5E1" strokeWidth="2.5" />
            <rect x="114" y="162" width="16" height="18" rx="3" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.5" />
            <line x1="118" y1="160" x2="118" y2="168" stroke="#0284C7" strokeWidth="3" strokeLinecap="round" />
            <line x1="124" y1="160" x2="124" y2="168" stroke="#10B981" strokeWidth="3" strokeLinecap="round" />
          </g>
        );
      case 'warrior_cape':
        return (
          <g>
            {/* Flowing cape behind shoulders */}
            <path d="M54 146 L38 200 L162 200 L146 146 Z" fill="#7C3AED" />
            <path d="M62 146 Q100 132 138 146 L144 200 L56 200 Z" fill="#0F172A" />
            {/* Gold shoulder clasps */}
            <circle cx="72" cy="150" r="5" fill="#FBBF24" />
            <circle cx="128" cy="150" r="5" fill="#FBBF24" />
            <path d="M74 150 Q100 162 126 150" stroke="#FBBF24" strokeWidth="2.5" fill="none" />
            <polygon points="100,156 105,164 100,172 95,164" fill="#22D3EE" />
          </g>
        );
      case 'starlight_robe':
        return (
          <g>
            <defs>
              <linearGradient id={`${uid}-robe`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#312E81" />
                <stop offset="100%" stopColor="#0F766E" />
              </linearGradient>
            </defs>
            <path d="M58 146 Q100 130 142 146 L150 200 L50 200 Z" fill={`url(#${uid}-robe)`} />
            <path d="M84 140 L100 176 L116 140" stroke="#FDE047" strokeWidth="3.5" fill="none" strokeLinejoin="round" />
            <circle cx="74" cy="174" r="2.2" fill="#FEF08A" />
            <circle cx="126" cy="176" r="2.2" fill="#FEF08A" />
            <circle cx="100" cy="186" r="2.5" fill="#38BDF8" />
          </g>
        );
      case 'starter_hoodie':
      default:
        return (
          <g>
            <path d="M62 146 Q100 134 138 146 L146 200 L54 200 Z" fill={palette.accent} opacity="0.92" />
            <path d="M76 142 Q100 156 124 142 L118 158 Q100 166 82 158 Z" fill="#0F172A" opacity="0.25" />
            <line x1="92" y1="158" x2="92" y2="178" stroke="#F8FAFC" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="108" y1="158" x2="108" y2="178" stroke="#F8FAFC" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        );
    }
  };

  const renderHairAndHeadwear = () => {
    switch (characterId) {
      case 'nabila':
        return (
          <g>
            {/* Graceful draped headscarf / hijab framing face */}
            <path
              d="M58 96 Q58 50 100 48 Q142 50 142 96 Q146 132 134 148 Q100 154 66 148 Q54 132 58 96 Z"
              fill={palette.headscarf}
            />
            <path
              d="M62 96 Q64 56 100 54 Q136 56 138 96 Q130 68 100 66 Q70 68 62 96 Z"
              fill={palette.headscarfShade}
            />
            {/* Face opening */}
            <ellipse cx="100" cy="98" rx="31" ry="34" fill={palette.skin} />
            <path d="M66 130 Q100 148 134 130 L130 146 Q100 154 70 146 Z" fill={palette.headscarfShade} />
          </g>
        );
      case 'tasnima':
        return (
          <g>
            {/* Twin braids */}
            <circle cx="62" cy="116" r="10" fill={palette.hair} />
            <circle cx="60" cy="132" r="8" fill={palette.hair} />
            <circle cx="138" cy="116" r="10" fill={palette.hair} />
            <circle cx="140" cy="132" r="8" fill={palette.hair} />
            <circle cx="63" cy="122" r="3" fill="#F43F5E" />
            <circle cx="137" cy="122" r="3" fill="#F43F5E" />
            {/* Face */}
            <ellipse cx="100" cy="96" rx="33" ry="35" fill={palette.skin} />
            {/* Hair crown & bangs */}
            <path
              d="M65 92 Q66 52 100 50 Q134 52 135 92 Q124 68 100 72 Q76 68 65 92 Z"
              fill={palette.hair}
            />
            {/* Hairband */}
            <path d="M68 78 Q100 56 132 78" stroke="#F59E0B" strokeWidth="4.5" fill="none" strokeLinecap="round" />
          </g>
        );
      case 'rafi':
        return (
          <g>
            {/* Ears */}
            <circle cx="65" cy="98" r="7" fill={palette.skinShadow} />
            <circle cx="135" cy="98" r="7" fill={palette.skinShadow} />
            {/* Face */}
            <ellipse cx="100" cy="96" rx="33" ry="35" fill={palette.skin} />
            {/* Spiky energetic hair */}
            <path
              d="M66 86 Q64 52 100 46 Q136 52 134 86 L126 68 L114 76 L102 60 L90 76 L76 66 Z"
              fill={palette.hair}
            />
            {/* Sporty headband */}
            <path d="M67 78 Q100 66 133 78" stroke="#10B981" strokeWidth="5" fill="none" strokeLinecap="round" />
          </g>
        );
      case 'ayan':
      default:
        return (
          <g>
            {/* Ears */}
            <circle cx="65" cy="98" r="7" fill={palette.skinShadow} />
            <circle cx="135" cy="98" r="7" fill={palette.skinShadow} />
            {/* Face */}
            <ellipse cx="100" cy="96" rx="33" ry="35" fill={palette.skin} />
            {/* Tousled curious hair */}
            <path
              d="M64 90 Q62 48 100 46 Q138 48 136 90 Q124 68 108 72 Q96 60 82 72 Q70 72 64 90 Z"
              fill={palette.hair}
            />
            <path d="M84 56 Q100 50 116 58" stroke={palette.hairHighlight} strokeWidth="3" fill="none" strokeLinecap="round" />
          </g>
        );
    }
  };

  const renderFaceExpression = () => {
    const isCelebrating = pose === 'celebrating';
    const isDetermined = pose === 'determined';
    const isStudying = pose === 'studying';

    return (
      <g>
        {/* Eyebrows */}
        {isDetermined ? (
          <>
            <path d="M78 82 L91 86" stroke={palette.hair} strokeWidth="2.8" strokeLinecap="round" />
            <path d="M122 82 L109 86" stroke={palette.hair} strokeWidth="2.8" strokeLinecap="round" />
          </>
        ) : (
          <>
            <path d="M79 83 Q86 80 92 83" stroke={palette.hair} strokeWidth="2.4" fill="none" strokeLinecap="round" />
            <path d="M108 83 Q114 80 121 83" stroke={palette.hair} strokeWidth="2.4" fill="none" strokeLinecap="round" />
          </>
        )}

        {/* Eyes */}
        {isCelebrating ? (
          <>
            <path d="M80 94 Q86 88 92 94" stroke={palette.eye} strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M108 94 Q114 88 120 94" stroke={palette.eye} strokeWidth="3" fill="none" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="86" cy={isStudying ? 96 : 94} r="4.5" fill={palette.eye} />
            <circle cx="114" cy={isStudying ? 96 : 94} r="4.5" fill={palette.eye} />
            <circle cx="87.5" cy={isStudying ? 94.5 : 92.5} r="1.6" fill="#FFFFFF" />
            <circle cx="115.5" cy={isStudying ? 94.5 : 92.5} r="1.6" fill="#FFFFFF" />
          </>
        )}

        {/* Warm cheeks */}
        <ellipse cx="77" cy="105" rx="5" ry="2.8" fill={palette.blush} opacity="0.35" />
        <ellipse cx="123" cy="105" rx="5" ry="2.8" fill={palette.blush} opacity="0.35" />

        {/* Mouth */}
        {isCelebrating ? (
          <path d="M90 109 Q100 120 110 109 Z" fill="#9F1239" />
        ) : isDetermined ? (
          <path d="M91 112 Q100 116 110 110" stroke="#7C2D12" strokeWidth="2.6" fill="none" strokeLinecap="round" />
        ) : (
          <path d="M91 110 Q100 117 109 110" stroke="#7C2D12" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        )}
      </g>
    );
  };

  const renderAccessory = () => {
    switch (accessory) {
      case 'study_glasses':
        return (
          <g stroke="#E2E8F0" strokeWidth="2.4" fill="rgba(56,189,248,0.16)">
            <rect x="75" y="86" width="21" height="16" rx="5" />
            <rect x="104" y="86" width="21" height="16" rx="5" />
            <line x1="96" y1="93" x2="104" y2="93" />
          </g>
        );
      case 'notebook_satchel':
        return (
          <g>
            {/* Crossbody strap & study notebook emblem */}
            <line x1="68" y1="146" x2="130" y2="196" stroke="#D97706" strokeWidth="5" strokeLinecap="round" />
            <rect x="122" y="158" width="24" height="30" rx="3" fill="#0EA5E9" stroke="#F8FAFC" strokeWidth="1.5" />
            <line x1="127" y1="166" x2="141" y2="166" stroke="#FFFFFF" strokeWidth="2" />
            <line x1="127" y1="173" x2="138" y2="173" stroke="#FFFFFF" strokeWidth="2" />
          </g>
        );
      case 'compass_pin':
        return (
          <g>
            <circle cx="123" cy="162" r="9" fill="#0F172A" stroke="#FACC15" strokeWidth="2.2" />
            <polygon points="123,156 126,162 123,168 120,162" fill="#22D3EE" />
          </g>
        );
      case 'lantern_charm':
        return (
          <g>
            <circle cx="38" cy="120" r="18" fill="#FDE047" opacity="0.22" />
            <line x1="38" y1="100" x2="38" y2="108" stroke="#FBBF24" strokeWidth="2" />
            <rect x="30" y="108" width="16" height="22" rx="4" fill="#F59E0B" stroke="#FEF08A" strokeWidth="1.8" />
            <rect x="33" y="112" width="10" height="14" rx="2" fill="#FEF9C3" />
          </g>
        );
      case 'laurel_crest':
        return (
          <g>
            <path d="M72 56 Q62 42 74 34" stroke="#FACC15" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <path d="M128 56 Q138 42 126 34" stroke="#FACC15" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <polygon points="100,28 104,38 114,38 106,44 109,54 100,48 91,54 94,44 86,38 96,38" fill="#FDE047" />
          </g>
        );
      case 'none':
      default:
        return null;
    }
  };

  const renderPoseOverlay = () => {
    if (pose === 'studying') {
      return (
        <g>
          {/* Open study book at lower foreground */}
          <path d="M52 174 L100 182 L100 200 L48 194 Z" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1.5" />
          <path d="M148 174 L100 182 L100 200 L152 194 Z" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.5" />
          <line x1="62" y1="184" x2="90" y2="188" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
          <line x1="110" y1="188" x2="138" y2="184" stroke="#818CF8" strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    }
    if (pose === 'determined') {
      return (
        <g>
          {/* Confident fist / warrior spark */}
          <circle cx="152" cy="144" r="10" fill={palette.skin} stroke={palette.skinShadow} strokeWidth="2" />
          <path d="M152 122 L154 130 M166 130 L160 135 M138 130 L144 135" stroke="#FACC15" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );
    }
    if (pose === 'celebrating') {
      return (
        <g>
          <circle cx="48" cy="140" r="9" fill={palette.skin} />
          <circle cx="152" cy="140" r="9" fill={palette.skin} />
          <polygon points="44,58 47,64 53,64 48,68 50,74 44,70 38,74 40,68 35,64 41,64" fill="#FDE047" />
          <polygon points="156,58 159,64 165,64 160,68 162,74 156,70 150,74 152,68 147,64 153,64" fill="#22D3EE" />
        </g>
      );
    }
    return null;
  };

  const renderStageAura = () => {
    if (stage.stage < 2) return null;
    return (
      <g pointerEvents="none">
        <circle
          cx="100"
          cy="106"
          r={stage.stage >= 4 ? '82' : '74'}
          fill="none"
          stroke={stage.auraColor}
          strokeWidth={stage.stage >= 3 ? '2.5' : '1.8'}
          strokeDasharray={stage.stage >= 3 ? '8 6' : '5 7'}
          opacity={stage.stage >= 4 ? '0.65' : '0.45'}
        />
        {stage.stage >= 3 && (
          <>
            <circle cx="32" cy="52" r="3" fill={stage.auraColor} opacity="0.85" />
            <circle cx="168" cy="52" r="3" fill={stage.auraColor} opacity="0.85" />
          </>
        )}
        {stage.stage >= 5 && (
          <circle cx="100" cy="22" r="4" fill="#FDE047" opacity="0.95" />
        )}
      </g>
    );
  };

  return (
    <motion.div
      animate={animated ? { y: [0, -3, 0] } : undefined}
      transition={animated ? { duration: 3.6, repeat: Infinity, ease: 'easeInOut' } : undefined}
      className={cn(
        'relative overflow-hidden border-2 shrink-0 shadow-xl select-none bg-slate-900',
        SIZE_CLASSES[size],
        className
      )}
      style={{
        borderColor: stage.stage >= 2 ? stage.auraColor : 'rgba(255,255,255,0.22)',
        boxShadow:
          stage.stage >= 2
            ? `0 0 22px ${stage.auraColor}33`
            : '0 8px 24px rgba(0, 0, 0, 0.35)',
      }}
    >
      <svg viewBox="0 0 200 200" className="w-full h-full block" role="img" aria-label={characterId}>
        {renderBackground()}
        {renderStageAura()}
        {/* Neck */}
        <rect x="90" y="124" width="20" height="22" rx="8" fill={palette.skinShadow} />
        {renderOutfit()}
        {renderHairAndHeadwear()}
        {renderFaceExpression()}
        {renderAccessory()}
        {renderPoseOverlay()}
      </svg>
    </motion.div>
  );
};
