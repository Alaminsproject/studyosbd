import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Zap, ChevronRight } from 'lucide-react';
import { RANKS } from '@/constants';
import { CharacterState } from '@/types';
import { CharacterAvatar } from '@/components/character/CharacterAvatar';
import { getCharacterArchetype } from '@/lib/characterSystem';
import { useLanguage } from '@/i18n/LanguageContext';

export const LevelUpOverlay = ({
  level,
  character,
  onClose,
}: {
  level: number;
  character?: CharacterState;
  onClose: () => void;
}) => {
  const { language, tr, formatMsg } = useLanguage();
  const currentRank = RANKS.reduce((prev, curr) => (level >= curr.level ? curr : prev), RANKS[0]);
  const localizedRankName = tr.analytics.ranks[currentRank.level] ?? currentRank.name;
  const archetype = getCharacterArchetype(character?.selectedCharacterId);
  const charDisplayName =
    character?.customName?.trim() ||
    (language === 'bn' ? archetype.defaultNameBn : archetype.defaultNameEn);
  const [show, setShow] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShow(false);
      setTimeout(onClose, 500);
    }, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => {
            setShow(false);
            setTimeout(onClose, 250);
          }}
          className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/90 backdrop-blur-xl"
        >
          <motion.div
            initial={{ scale: 0.8, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            className="text-center max-w-sm"
          >
            <motion.div
              animate={{ scale: [1, 1.08, 1] }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="mx-auto flex flex-col items-center justify-center mb-5 relative"
            >
              {character ? (
                <div className="relative">
                  <CharacterAvatar
                    characterId={character.selectedCharacterId}
                    outfit={character.outfit}
                    accessory={character.accessory}
                    background={character.background}
                    pose="celebrating"
                    level={level}
                    size="lg"
                  />
                  <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-gradient-to-br from-yellow-400 to-orange-600 rounded-2xl flex items-center justify-center shadow-lg border border-white/25">
                    <Trophy className="w-5 h-5 text-white" />
                  </div>
                </div>
              ) : (
                <div className="w-24 h-24 bg-gradient-to-br from-yellow-400 to-orange-600 rounded-3xl mx-auto flex items-center justify-center shadow-[0_0_50px_rgba(234,179,8,0.4)]">
                  <Trophy className="w-12 h-12 text-white" />
                </div>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
            >
              <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white mb-2">
                {tr.levelUp.title}
              </h2>
              {character && (
                <p className="text-xs font-bold text-emerald-300 mb-2">
                  {formatMsg(tr.character.levelUpCharacterLine, { name: charDisplayName })}
                </p>
              )}
              <div className="flex items-center justify-center gap-2 mb-6">
                <span className="text-gray-500 line-through text-xl">
                  {tr.levelUp.lvlPrefix} {level - 1}
                </span>
                <ChevronRight className="w-4 h-4 text-cyan-400" />
                <span className="text-cyan-400 font-bold text-3xl">
                  {tr.levelUp.lvlPrefix} {level}
                </span>
              </div>

              <div className="glass p-5 rounded-[2rem] border-white/10 inline-block">
                <p className="text-[11px] text-gray-400 font-bold mb-3">{tr.levelUp.rankUnlocked}</p>
                <div className="flex items-center gap-3">
                  <div className={`p-3.5 rounded-2xl ${currentRank.bg} ${currentRank.color}`}>
                    {currentRank.icon}
                  </div>
                  <div className="text-left">
                    <h3 className="font-bold text-lg text-white">{localizedRankName}</h3>
                    <p className="text-[11px] text-gray-400">{tr.levelUp.tapToContinue}</p>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9 }}
              className="mt-8"
            >
              <div className="flex justify-center gap-2 mb-3">
                {[...Array(3)].map((_, i) => (
                  <motion.div
                    key={i}
                    animate={{ y: [0, -10, 0], opacity: [0, 1, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 }}
                  >
                    <Zap className="w-4 h-4 text-yellow-400" />
                  </motion.div>
                ))}
              </div>
              <p className="text-[11px] text-gray-400 tracking-wide">{tr.levelUp.advancing}</p>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
