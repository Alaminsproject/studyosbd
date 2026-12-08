import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, Check, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { CharacterId, UserState } from '@/types';
import {
  CHARACTER_ARCHETYPES,
  getCharacterArchetype,
  getResolvedCharacterState,
  getUnlockedCustomizationKeys,
} from '@/lib/characterSystem';
import { CharacterAvatar } from '@/components/character/CharacterAvatar';
import { GlassCard } from '@/components/ui/GlassComponents';
import { useLanguage } from '@/i18n/LanguageContext';

export const CharacterOnboardingModal = ({
  user,
  setUser,
  notify,
  setIsKeyboardVisible,
}: {
  user: UserState;
  setUser: React.Dispatch<React.SetStateAction<UserState>>;
  notify: (message: string, type?: 'xp' | 'info' | 'success') => void;
  setIsKeyboardVisible: (visible: boolean) => void;
}) => {
  const { language, tr } = useLanguage();
  const current = getResolvedCharacterState(user);
  const [selectedId, setSelectedId] = useState<CharacterId>(current.selectedCharacterId);
  const [customName, setCustomName] = useState(current.customName);

  const selectedArchetype = getCharacterArchetype(selectedId);
  const defaultName =
    language === 'bn' ? selectedArchetype.defaultNameBn : selectedArchetype.defaultNameEn;

  const completeOnboarding = (useChosen: boolean) => {
    const unlockedKeys = getUnlockedCustomizationKeys(user);
    setUser(prev => {
      const prevChar = getResolvedCharacterState(prev);
      const nextId = useChosen ? selectedId : prevChar.selectedCharacterId;
      const nextName = useChosen ? customName.trim().slice(0, 28) : prevChar.customName;
      const nextSeen = Array.from(new Set([...(prevChar.seenUnlockIds ?? []), ...unlockedKeys]));
      return {
        ...prev,
        character: {
          ...prevChar,
          selectedCharacterId: nextId,
          customName: nextName,
          onboarded: true,
          seenUnlockIds: nextSeen,
        },
      };
    });
    setIsKeyboardVisible(false);
    const chosenName = (useChosen && customName.trim()) || defaultName;
    notify(
      language === 'bn'
        ? `স্বাগতম! ${chosenName} এখন তোমার শেখার সঙ্গী।`
        : `Welcome! ${chosenName} is ready for your learning journey.`,
      'success'
    );
  };

  return (
    <div
      className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/85 backdrop-blur-lg overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="character-onboarding-title"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-md my-auto"
      >
        <GlassCard className="p-5 border-cyan-400/30 space-y-4 shadow-2xl">
          <div className="text-center space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-cyan-400 text-[11px] font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{language === 'bn' ? 'লার্নিং ওয়ারিয়র সেটআপ' : 'Learning Warrior Setup'}</span>
            </div>
            <h2 id="character-onboarding-title" className="text-lg font-black text-white leading-snug">
              {tr.character.onboardingTitle}
            </h2>
            <p className="text-xs text-gray-300 leading-relaxed">{tr.character.onboardingSub}</p>
          </div>

          {/* Live Preview */}
          <div className="flex items-center gap-4 p-3 rounded-2xl bg-white/[0.04] border border-white/10">
            <CharacterAvatar
              characterId={selectedId}
              outfit={current.outfit}
              accessory={current.accessory}
              background={current.background}
              pose="calm"
              level={Math.floor(user.xp / 1000) + 1}
              size="md"
            />
            <div className="min-w-0 flex-1 space-y-1">
              <p className="text-sm font-black text-white truncate">
                {customName.trim() || defaultName}
              </p>
              <p className="text-[11px] font-bold text-cyan-300 truncate">
                {language === 'bn' ? selectedArchetype.titleBn : selectedArchetype.titleEn}
              </p>
              <p className="text-[11px] text-gray-400 leading-snug line-clamp-2">
                {language === 'bn' ? selectedArchetype.taglineBn : selectedArchetype.taglineEn}
              </p>
            </div>
          </div>

          {/* Character Grid */}
          <div className="space-y-2">
            <label className="text-[11px] font-bold text-gray-300 block">
              {tr.character.chooseHeroLabel}
            </label>
            <div className="grid grid-cols-4 gap-2">
              {CHARACTER_ARCHETYPES.map(arch => {
                const isSelected = arch.id === selectedId;
                const archName = language === 'bn' ? arch.defaultNameBn : arch.defaultNameEn;
                return (
                  <button
                    key={arch.id}
                    type="button"
                    onClick={() => setSelectedId(arch.id)}
                    className={cn(
                      'flex flex-col items-center gap-1.5 p-2 rounded-2xl border transition-all min-h-[44px]',
                      isSelected
                        ? 'border-cyan-400 bg-cyan-400/15 shadow-md'
                        : 'border-white/10 bg-white/[0.03] hover:border-white/25'
                    )}
                  >
                    <div className="relative">
                      <CharacterAvatar
                        characterId={arch.id}
                        size="xs"
                        animated={false}
                        background={current.background}
                      />
                      {isSelected && (
                        <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-cyan-400 text-black flex items-center justify-center">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] font-bold text-white truncate w-full text-center">
                      {archName}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Custom Name */}
          <div className="space-y-1.5">
            <label htmlFor="onboarding-character-name" className="text-[11px] font-bold text-gray-300 block">
              {tr.character.nameInputLabel}
            </label>
            <input
              id="onboarding-character-name"
              type="text"
              maxLength={28}
              value={customName}
              onChange={e => setCustomName(e.target.value)}
              onFocus={() => setIsKeyboardVisible(true)}
              onBlur={() => setIsKeyboardVisible(false)}
              placeholder={tr.character.nameInputPlaceholder}
              style={{ fontSize: '16px' }}
              className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-white outline-none focus:border-cyan-400"
            />
            <p className="text-[10px] text-gray-400 leading-snug">{tr.character.useDefaultNameHint}</p>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-2 pt-1">
            <button
              type="button"
              onClick={() => completeOnboarding(true)}
              className="w-full min-h-[46px] py-3 px-4 rounded-2xl neon-bg-cyan text-black font-black text-xs flex items-center justify-center gap-2 active:scale-[0.99] transition-transform"
            >
              <span>{tr.character.confirmStartBtn}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => completeOnboarding(false)}
              className="w-full min-h-[44px] py-2.5 px-4 rounded-xl text-xs font-bold text-gray-400 hover:text-white transition-colors"
            >
              {tr.character.skipForNowBtn}
            </button>
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
};
