import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  Check,
  Lock,
  ShieldCheck,
  Sparkles,
  Trophy,
  Zap,
  BookOpen,
  RefreshCcw,
  Target,
  CalendarCheck,
  HelpCircle,
  Clock,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { ACHIEVEMENTS } from '@/constants';
import {
  CharacterAccessoryId,
  CharacterBackgroundId,
  CharacterId,
  CharacterOutfitId,
  CharacterPose,
  UserState,
} from '@/types';
import {
  ACCESSORY_ITEMS,
  BACKGROUND_ITEMS,
  CHARACTER_ARCHETYPES,
  CHARACTER_STAGES,
  computeJourneyStats,
  CustomizationItem,
  getCharacterArchetype,
  getCharacterDisplayName,
  getCharacterEncouragement,
  getCharacterStage,
  getResolvedCharacterState,
  OUTFIT_ITEMS,
  POSE_ITEMS,
} from '@/lib/characterSystem';
import { CharacterAvatar } from '@/components/character/CharacterAvatar';
import { GlassCard } from '@/components/ui/GlassComponents';
import { useLanguage } from '@/i18n/LanguageContext';

type LockerTab = 'avatar' | 'outfit' | 'accessory' | 'background' | 'pose';

export const CharacterView = ({
  user,
  setUser,
  onBack,
  notify,
  setIsKeyboardVisible,
}: {
  user: UserState;
  setUser: React.Dispatch<React.SetStateAction<UserState>>;
  onBack: () => void;
  notify: (message: string, type?: 'xp' | 'info' | 'success') => void;
  setIsKeyboardVisible: (visible: boolean) => void;
}) => {
  const { language, tr, formatMsg } = useLanguage();
  const charState = getResolvedCharacterState(user);
  const journey = useMemo(() => computeJourneyStats(user), [user]);
  const stage = getCharacterStage(journey.level);
  const archetype = getCharacterArchetype(charState.selectedCharacterId);
  const displayName = getCharacterDisplayName(charState, language);
  const encouragement = getCharacterEncouragement(user, language);

  const [activeLockerTab, setActiveLockerTab] = useState<LockerTab>('avatar');
  const [nameInput, setNameInput] = useState(charState.customName);

  const xpInLevel = user.xp % 1000;
  const xpToNext = 1000 - xpInLevel;
  const xpPercent = Math.min(100, Math.round((xpInLevel / 1000) * 100));

  const earnedBadges = useMemo(
    () => ACHIEVEMENTS.filter(a => (user.achievements ?? []).includes(a.id)),
    [user.achievements]
  );

  const handleSelectCharacter = (nextId: CharacterId) => {
    setUser(prev => {
      const prevChar = getResolvedCharacterState(prev);
      return {
        ...prev,
        character: {
          ...prevChar,
          selectedCharacterId: nextId,
          onboarded: true,
        },
      };
    });
    notify(tr.character.characterChangedToast, 'success');
  };

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nameInput.trim().slice(0, 28);
    setUser(prev => {
      const prevChar = getResolvedCharacterState(prev);
      return {
        ...prev,
        character: {
          ...prevChar,
          customName: cleaned,
          onboarded: true,
        },
      };
    });
    setIsKeyboardVisible(false);
    notify(tr.character.nameSavedToast, 'success');
  };

  const handleEquipItem = (item: CustomizationItem) => {
    if (!item.isUnlocked(journey)) return;

    setUser(prev => {
      const prevChar = getResolvedCharacterState(prev);
      const nextChar = { ...prevChar, onboarded: true };
      if (item.category === 'outfit') {
        nextChar.outfit = item.id as CharacterOutfitId;
      } else if (item.category === 'accessory') {
        nextChar.accessory = item.id as CharacterAccessoryId;
      } else if (item.category === 'background') {
        nextChar.background = item.id as CharacterBackgroundId;
      } else if (item.category === 'pose') {
        nextChar.pose = item.id as CharacterPose;
      }
      return {
        ...prev,
        character: nextChar,
      };
    });

    const itemName = language === 'bn' ? item.nameBn : item.nameEn;
    notify(formatMsg(tr.character.itemEquippedToast, { name: itemName }), 'success');
  };

  const currentItems: CustomizationItem[] =
    activeLockerTab === 'outfit'
      ? OUTFIT_ITEMS
      : activeLockerTab === 'accessory'
      ? ACCESSORY_ITEMS
      : activeLockerTab === 'background'
      ? BACKGROUND_ITEMS
      : activeLockerTab === 'pose'
      ? POSE_ITEMS
      : [];

  const isItemEquipped = (item: CustomizationItem): boolean => {
    if (item.category === 'outfit') return charState.outfit === item.id;
    if (item.category === 'accessory') return charState.accessory === item.id;
    if (item.category === 'background') return charState.background === item.id;
    if (item.category === 'pose') return charState.pose === item.id;
    return false;
  };

  return (
    <div className="space-y-6 pb-32">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-3 px-1 pt-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 min-h-[44px] px-3 glass rounded-xl border border-white/15 text-xs font-bold text-gray-200 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{tr.character.backBtn}</span>
        </button>

        <div className="text-right min-w-0">
          <h1 className="text-base font-black text-white truncate">{tr.character.screenTitle}</h1>
          <p className="text-[10px] text-gray-400 truncate">{tr.character.screenSubtitle}</p>
        </div>
      </div>

      {/* Character Stage Hero */}
      <GlassCard className="p-5 border-cyan-400/25 space-y-4">
        <div className="flex flex-col items-center text-center gap-3">
          <CharacterAvatar
            characterId={charState.selectedCharacterId}
            outfit={charState.outfit}
            accessory={charState.accessory}
            background={charState.background}
            pose={charState.pose}
            level={journey.level}
            size="xl"
          />

          <div className="space-y-1 max-w-xs">
            <div className="flex items-center justify-center gap-2 flex-wrap">
              <span className="text-xs font-black text-cyan-300">
                {formatMsg(tr.character.levelBadge, { level: journey.level })}
              </span>
              <span className="text-gray-500">·</span>
              <span className="text-xs font-bold text-amber-300">
                {stage.badgeIcon}{' '}
                {formatMsg(tr.character.stageLabel, {
                  stage: stage.stage,
                  name: language === 'bn' ? stage.nameBn : stage.nameEn,
                })}
              </span>
            </div>

            <h2 className="text-2xl font-black text-white tracking-tight">{displayName}</h2>
            <p className="text-xs font-semibold text-gray-300">
              {language === 'bn' ? archetype.titleBn : archetype.titleEn}
            </p>
          </div>
        </div>

        {/* XP Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-bold">
            <span className="text-purple-300 flex items-center gap-1 tabular-nums">
              <Zap className="w-3.5 h-3.5" />
              {xpInLevel} / 1000 XP
            </span>
            <span className="text-gray-400 tabular-nums">
              {formatMsg(tr.character.nextLevelXp, { xp: xpToNext })}
            </span>
          </div>
          <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden border border-white/10">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${xpPercent}%` }}
              className="h-full bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 rounded-full"
            />
          </div>
        </div>

        {/* Supportive Motivation Banner */}
        <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-400/25 flex items-start gap-2.5">
          <Sparkles className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="text-xs text-emerald-100 leading-relaxed font-medium">{encouragement}</p>
            <p className="text-[10px] text-emerald-300/80 font-bold">{tr.character.noPenaltyTitle}</p>
          </div>
        </div>
      </GlassCard>

      {/* Customization Locker */}
      <section className="space-y-3">
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {(['avatar', 'outfit', 'accessory', 'background', 'pose'] as const).map(tabKey => (
            <button
              key={tabKey}
              type="button"
              onClick={() => setActiveLockerTab(tabKey)}
              className={cn(
                'px-3.5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap min-h-[44px] border transition-all shrink-0',
                activeLockerTab === tabKey
                  ? 'neon-bg-cyan text-black border-transparent shadow-md'
                  : 'glass border-white/10 text-gray-300 hover:text-white'
              )}
            >
              {tr.character.tabs[tabKey]}
            </button>
          ))}
        </div>

        {activeLockerTab === 'avatar' ? (
          <GlassCard className="p-4 border-white/10 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {CHARACTER_ARCHETYPES.map(arch => {
                const isSelected = arch.id === charState.selectedCharacterId;
                const name = language === 'bn' ? arch.defaultNameBn : arch.defaultNameEn;
                const role = language === 'bn' ? arch.titleBn : arch.titleEn;
                const desc = language === 'bn' ? arch.taglineBn : arch.taglineEn;
                return (
                  <button
                    key={arch.id}
                    type="button"
                    onClick={() => handleSelectCharacter(arch.id)}
                    className={cn(
                      'p-3 rounded-2xl border text-left transition-all flex flex-col gap-2 min-h-[44px]',
                      isSelected
                        ? 'border-cyan-400 bg-cyan-400/12 shadow-lg'
                        : 'border-white/10 bg-white/[0.02] hover:border-white/25'
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <CharacterAvatar
                        characterId={arch.id}
                        outfit={charState.outfit}
                        accessory={charState.accessory}
                        background={charState.background}
                        size="sm"
                        animated={false}
                      />
                      {isSelected && (
                        <span className="px-2 py-1 rounded-lg bg-cyan-400 text-black text-[10px] font-black flex items-center gap-1">
                          <Check className="w-3 h-3 stroke-[3]" />
                          {tr.character.equippedBadge}
                        </span>
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-black text-white">{name}</p>
                      <p className="text-[10px] font-bold text-cyan-300 leading-snug">{role}</p>
                      <p className="text-[10px] text-gray-400 mt-1 leading-snug">{desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleSaveName} className="space-y-2 pt-2 border-t border-white/10">
              <label htmlFor="character-name-edit" className="text-xs font-bold text-gray-300 block">
                {tr.character.nameInputLabel}
              </label>
              <div className="flex gap-2">
                <input
                  id="character-name-edit"
                  type="text"
                  maxLength={28}
                  value={nameInput}
                  onChange={e => setNameInput(e.target.value)}
                  onFocus={() => setIsKeyboardVisible(true)}
                  onBlur={() => setIsKeyboardVisible(false)}
                  placeholder={tr.character.nameInputPlaceholder}
                  style={{ fontSize: '16px' }}
                  className="flex-1 min-w-0 bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-white outline-none focus:border-cyan-400"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 min-h-[44px] rounded-xl neon-bg-cyan text-black font-black text-xs shrink-0"
                >
                  {tr.character.saveNameBtn}
                </button>
              </div>
              <p className="text-[10px] text-gray-400">{tr.character.useDefaultNameHint}</p>
            </form>
          </GlassCard>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {currentItems.map(item => {
              const unlocked = item.isUnlocked(journey);
              const equipped = isItemEquipped(item);
              const itemName = language === 'bn' ? item.nameBn : item.nameEn;
              const itemDesc = language === 'bn' ? item.descBn : item.descEn;
              const reqText = language === 'bn' ? item.unlockReqBn : item.unlockReqEn;

              return (
                <GlassCard
                  key={item.key}
                  className={cn(
                    'p-3.5 border transition-all flex items-start gap-3',
                    equipped
                      ? 'border-cyan-400 bg-cyan-400/10'
                      : unlocked
                      ? 'border-white/10'
                      : 'border-white/5 opacity-75'
                  )}
                >
                  <div className="relative shrink-0">
                    <CharacterAvatar
                      characterId={charState.selectedCharacterId}
                      outfit={
                        item.category === 'outfit'
                          ? (item.id as CharacterOutfitId)
                          : charState.outfit
                      }
                      accessory={
                        item.category === 'accessory'
                          ? (item.id as CharacterAccessoryId)
                          : charState.accessory
                      }
                      background={
                        item.category === 'background'
                          ? (item.id as CharacterBackgroundId)
                          : charState.background
                      }
                      pose={
                        item.category === 'pose'
                          ? (item.id as CharacterPose)
                          : charState.pose
                      }
                      level={journey.level}
                      size="sm"
                      animated={false}
                      className={cn(!unlocked && 'grayscale opacity-50')}
                    />
                    {!unlocked && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/45 rounded-[1.35rem]">
                        <Lock className="w-5 h-5 text-gray-200" />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-xs font-black text-white leading-snug">{itemName}</h3>
                      {equipped ? (
                        <span className="text-[10px] font-black text-cyan-300 shrink-0">
                          {tr.character.equippedBadge}
                        </span>
                      ) : unlocked ? (
                        <span className="text-[10px] font-bold text-emerald-300 shrink-0">
                          {tr.character.unlockedBadge}
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-gray-400 shrink-0">
                          {tr.character.lockedBadge}
                        </span>
                      )}
                    </div>

                    <p className="text-[11px] text-gray-400 leading-snug">{itemDesc}</p>

                    {!unlocked ? (
                      <p className="text-[10px] font-bold text-amber-300 leading-snug">{reqText}</p>
                    ) : !equipped ? (
                      <button
                        type="button"
                        onClick={() => handleEquipItem(item)}
                        className="mt-1 px-3 py-2 min-h-[40px] rounded-xl glass border border-cyan-400/40 text-cyan-300 text-[11px] font-black hover:bg-cyan-400/15 transition-colors"
                      >
                        {tr.character.equipBtn}
                      </button>
                    ) : null}
                  </div>
                </GlassCard>
              );
            })}
          </div>
        )}
      </section>

      {/* Growth Stages */}
      <GlassCard className="p-4 border-white/10 space-y-3">
        <h3 className="text-xs font-black text-white">{tr.character.stagesTitle}</h3>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {CHARACTER_STAGES.map(st => {
            const reached = journey.level >= st.minLevel;
            return (
              <div
                key={st.stage}
                className={cn(
                  'p-2.5 rounded-xl border text-center space-y-1',
                  reached
                    ? 'border-cyan-400/35 bg-white/[0.04]'
                    : 'border-white/5 bg-white/[0.01] opacity-50'
                )}
              >
                <div className="text-lg">{st.badgeIcon}</div>
                <p className="text-[10px] font-black text-white leading-tight">
                  {language === 'bn' ? st.nameBn : st.nameEn}
                </p>
                <p className="text-[9px] font-mono text-gray-400">
                  {formatMsg(tr.character.levelBadge, { level: st.minLevel })}
                </p>
              </div>
            );
          })}
        </div>
      </GlassCard>

      {/* Connected Study Journey */}
      <GlassCard className="p-4 border-white/10 space-y-3">
        <div>
          <h3 className="text-xs font-black text-cyan-300">{tr.character.journeyTitle}</h3>
          <p className="text-[11px] text-gray-400 mt-0.5">{tr.character.journeySub}</p>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {[
            { label: tr.character.metrics.chapters, value: journey.completedChapters, icon: BookOpen, color: 'text-cyan-400' },
            { label: tr.character.metrics.revisions, value: journey.totalRevisions, icon: RefreshCcw, color: 'text-emerald-400' },
            { label: tr.character.metrics.quests, value: journey.completedQuests, icon: Target, color: 'text-pink-400' },
            { label: tr.character.metrics.planner, value: journey.completedPlannerTasks, icon: CalendarCheck, color: 'text-purple-400' },
            { label: tr.character.metrics.quizzes, value: journey.completedQuizzes, icon: HelpCircle, color: 'text-amber-400' },
            { label: tr.character.metrics.sessions, value: journey.completedStudySessions, icon: Clock, color: 'text-sky-400' },
          ].map(metric => {
            const Icon = metric.icon;
            return (
              <div
                key={metric.label}
                className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10 space-y-1"
              >
                <Icon className={cn('w-3.5 h-3.5', metric.color)} />
                <p className="text-base font-black text-white tabular-nums">{metric.value}</p>
                <p className="text-[10px] text-gray-400 leading-tight">{metric.label}</p>
              </div>
            );
          })}
        </div>

        {/* Earned Badges */}
        <div className="pt-2 border-t border-white/10 space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-black text-amber-300 flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5" />
              <span>{tr.character.badgesTitle}</span>
            </h4>
            <span className="text-[11px] font-mono text-gray-400">
              {earnedBadges.length}/{ACHIEVEMENTS.length}
            </span>
          </div>
          {earnedBadges.length === 0 ? (
            <p className="text-[11px] text-gray-400">{tr.character.badgesEmpty}</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {earnedBadges.map(badge => (
                <div
                  key={badge.id}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl glass border border-amber-400/25 text-[11px] font-bold text-white"
                >
                  <span>{badge.icon}</span>
                  <span>{tr.analytics.achievements[badge.id]?.name ?? badge.name}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </GlassCard>

      {/* Fair Progress Guarantee */}
      <GlassCard className="p-4 border-emerald-400/20 flex items-start gap-2.5">
        <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
        <p className="text-[11px] text-gray-300 leading-relaxed">{tr.character.fairProgressNote}</p>
      </GlassCard>
    </div>
  );
};
