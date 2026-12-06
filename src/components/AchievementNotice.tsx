import React, { useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Award, BookOpenCheck, CheckCircle2, Trophy, X } from 'lucide-react';
import type { StudentAchievementStatus } from '../utils/quizLogic';

export type AchievementNoticePayload =
  | {
      id: string;
      kind: 'all-materials';
      totalMaterials: number;
    }
  | {
      id: string;
      kind: 'perfect-quiz';
      score: number;
      maxScore: number;
    };

interface AchievementToastProps {
  notice: AchievementNoticePayload | null;
  onDismiss: () => void;
}

export const AchievementToast: React.FC<AchievementToastProps> = ({
  notice,
  onDismiss,
}) => {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(onDismiss, 6500);
    return () => window.clearTimeout(timer);
  }, [notice?.id, onDismiss]);

  const isPerfectQuiz = notice?.kind === 'perfect-quiz';

  return (
    <AnimatePresence>
      {notice && (
        <motion.aside
          key={notice.id}
          role="status"
          aria-live="polite"
          initial={
            prefersReducedMotion
              ? false
              : { opacity: 0, y: -16, scale: 0.95, filter: 'blur(4px)' }
          }
          animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
          exit={
            prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, y: -12, scale: 0.96, filter: 'blur(4px)' }
          }
          transition={{ duration: prefersReducedMotion ? 0 : 0.34, ease: [0.16, 1, 0.3, 1] }}
          className={`fixed top-4 right-4 sm:right-6 z-50 max-w-sm w-[calc(100%-2rem)] rounded-[18px] border shadow-2xl overflow-hidden ${
            isPerfectQuiz
              ? 'bg-gradient-to-br from-[#FFFBEB] via-white to-[#FFF4CC] border-[#F5B700]/60'
              : 'bg-gradient-to-br from-[#ECFDF5] via-white to-[#EAF9F3] border-[#18A673]/40'
          }`}
        >
          <div
            className={`h-1 w-full ${
              isPerfectQuiz
                ? 'bg-gradient-to-r from-[#F59E0B] via-[#F5B700] to-[#0757C9]'
                : 'bg-gradient-to-r from-[#18A673] via-[#10B981] to-[#0757C9]'
            }`}
          />
          <div className="p-4 flex items-start gap-3.5">
            <motion.div
              initial={prefersReducedMotion ? false : { scale: 0.6, rotate: -15 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 380, damping: 20 }}
              className={`w-11 h-11 rounded-[14px] flex items-center justify-center shrink-0 shadow-xs ${
                isPerfectQuiz
                  ? 'bg-[#FFF0B3] text-[#B45309] border border-[#F5B700]/40'
                  : 'bg-[#D1FAE5] text-[#0F766E] border border-[#18A673]/30'
              }`}
            >
              {isPerfectQuiz ? (
                <Trophy className="w-6 h-6" />
              ) : (
                <BookOpenCheck className="w-6 h-6" />
              )}
            </motion.div>

            <div className="min-w-0 flex-1">
              <div
                className={`text-[11px] font-bold uppercase tracking-wide ${
                  isPerfectQuiz ? 'text-[#B45309]' : 'text-[#117A54]'
                }`}
              >
                Lencana Pencapaian Terbuka
              </div>
              <div className="font-display font-bold text-sm sm:text-base text-[#14213D] mt-0.5">
                {isPerfectQuiz ? 'Nilai Sempurna 100%!' : 'Semua Materi Selesai!'}
              </div>
              <p className="text-xs text-[#3C4B64] mt-0.5 leading-snug">
                {notice.kind === 'perfect-quiz'
                  ? `Hebat! Kamu menjawab benar seluruh soal kuis dengan skor sempurna (${notice.score}/${notice.maxScore}).`
                  : `Luar biasa! Kamu sudah menuntaskan seluruh ${notice.totalMaterials} materi Pendidikan Pancasila.`}
              </p>
            </div>

            <button
              type="button"
              onClick={onDismiss}
              aria-label="Tutup notifikasi pencapaian"
              className="p-1.5 rounded-lg hover:bg-black/5 text-[#6C7890] shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
};

export const AchievementBadgesRow: React.FC<{
  achievements: StudentAchievementStatus;
}> = ({ achievements }) => {
  const prefersReducedMotion = useReducedMotion();

  const items = [
    {
      key: 'all-materials',
      unlocked: achievements.allMaterialsCompleted,
      title: 'Penjelajah Materi',
      statusText: achievements.allMaterialsCompleted
        ? `Tercapai · ${achievements.completedPublishedCount}/${achievements.totalPublishedCount} materi tuntas`
        : `${achievements.completedPublishedCount}/${achievements.totalPublishedCount} materi selesai dibaca`,
      icon: BookOpenCheck,
      accentUnlocked: 'bg-[#EAF9F3] border-[#18A673]/35 text-[#117A54]',
      iconBgUnlocked: 'bg-[#18A673] text-white',
    },
    {
      key: 'perfect-quiz',
      unlocked: achievements.perfectQuizAchieved,
      title: 'Juara Nilai Sempurna',
      statusText: achievements.perfectQuizAchieved
        ? `Tercapai · ${achievements.perfectQuizCount}x skor 100%`
        : 'Raih 100% jawaban benar pada kuis',
      icon: Award,
      accentUnlocked: 'bg-[#FFF9E6] border-[#F5B700]/50 text-[#9A5B00]',
      iconBgUnlocked: 'bg-[#F59E0B] text-white',
    },
  ];

  return (
    <div
      aria-label="Lencana Pencapaian Siswa"
      className="grid grid-cols-1 sm:grid-cols-2 gap-3"
    >
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <motion.div
            key={item.key}
            whileHover={prefersReducedMotion ? undefined : { y: -2 }}
            transition={{ type: 'spring', stiffness: 360, damping: 24 }}
            className={`rounded-[14px] border px-3.5 py-3 flex items-center gap-3 transition-colors ${
              item.unlocked
                ? item.accentUnlocked
                : 'bg-[#F6F9FD] border-[#E2ECF8] text-[#6C7890]'
            }`}
          >
            <div
              className={`w-10 h-10 rounded-[12px] flex items-center justify-center shrink-0 ${
                item.unlocked
                  ? item.iconBgUnlocked
                  : 'bg-[#EAF2FE] text-[#6C7890]'
              }`}
            >
              <Icon className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span
                  className={`text-xs sm:text-sm font-bold truncate ${
                    item.unlocked ? 'text-[#14213D]' : 'text-[#4B5B73]'
                  }`}
                >
                  {item.title}
                </span>
                {item.unlocked && (
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-[#18A673]" />
                )}
              </div>
              <div className="text-[11px] font-semibold truncate mt-0.5 tabular-nums">
                {item.statusText}
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};
