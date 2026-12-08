import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Clock,
  Disc3,
  Gamepad2,
  HelpCircle,
  LogOut,
  Music,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Trophy,
  Volume2,
  VolumeX,
  XCircle,
  Zap,
} from 'lucide-react';
import type { OptionKey, Question, Quiz, QuizResult } from '../types/edu';
import {
  DIFFICULTY_META,
  formatQuizDuration,
  getQuizRankBadge,
  QUIZ_DIFFICULTY_LABELS,
  QUIZ_OPTION_THEMES,
  resolveActiveQuestionsForQuiz,
  scoreQuizAttempt,
  type ScoredAttempt,
} from '../utils/quizLogic';
import {
  QUIZ_MUSIC_TRACKS,
  quizAudio,
  type QuizMusicMood,
} from '../utils/quizAudio';

interface QuizRunnerProps {
  quizzes: Quiz[];
  questions: Question[];
  studentName: string;
  onSubmitAttempt: (
    quiz: Quiz,
    scored: ScoredAttempt
  ) => Promise<QuizResult>;
  onNavigate: (tab: 'leaderboard' | 'reflection' | 'dashboard') => void;
}

const OPTION_KEYS: OptionKey[] = ['A', 'B', 'C', 'D'];

const OptionShapeGlyph: React.FC<{ shape: 'diamond' | 'triangle' | 'circle' | 'square' }> = ({
  shape,
}) => {
  if (shape === 'diamond') {
    return (
      <svg viewBox="0 0 16 16" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
        <path d="M8 1.5L14.5 8L8 14.5L1.5 8Z" />
      </svg>
    );
  }
  if (shape === 'triangle') {
    return (
      <svg viewBox="0 0 16 16" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
        <path d="M8 2L14.5 13.5H1.5Z" />
      </svg>
    );
  }
  if (shape === 'circle') {
    return (
      <svg viewBox="0 0 16 16" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
        <circle cx="8" cy="8" r="6" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 16 16" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
      <rect x="2.5" y="2.5" width="11" height="11" rx="2" />
    </svg>
  );
};

export const QuizRunner: React.FC<QuizRunnerProps> = ({
  quizzes,
  questions,
  studentName,
  onSubmitAttempt,
  onNavigate,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const activeQuizzes = quizzes.filter((q) => q.isActive);
  const [selectedQuizId, setSelectedQuizId] = useState<string>(
    activeQuizzes[0]?.id || ''
  );
  const activeQuiz =
    activeQuizzes.find((q) => q.id === selectedQuizId) ||
    activeQuizzes[0] ||
    null;

  const quizQuestions = useMemo(() => {
    if (!activeQuiz) return [];
    return resolveActiveQuestionsForQuiz(activeQuiz, questions);
  }, [activeQuiz, questions]);

  // Quiz session states
  const [countdownStep, setCountdownStep] = useState<number | null>(null);
  const [started, setStarted] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<
    Record<string, OptionKey | ''>
  >({});
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [finishedResult, setFinishedResult] = useState<{
    scored: ScoredAttempt;
    quiz: Quiz;
    durationSeconds: number;
  } | null>(null);

  // Audio & Music controls
  const [musicMood, setMusicMood] = useState<QuizMusicMood>('semangat');
  const [musicMuted, setMusicMuted] = useState(false);
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [lobbyPreviewPlaying, setLobbyPreviewPlaying] = useState(false);
  const countdownTimerRef = useRef<number | null>(null);

  const clearCountdownTimer = () => {
    if (countdownTimerRef.current !== null) {
      window.clearTimeout(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
  };

  // Ensure music always stops cleanly if component unmounts
  useEffect(() => {
    return () => {
      clearCountdownTimer();
      quizAudio.stopMusic();
    };
  }, []);

  // Elapsed timer during active quiz
  useEffect(() => {
    if (!started || finishedResult) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [started, finishedResult]);

  // Keyboard shortcuts during active quiz (A/B/C/D or 1/2/3/4 + Left/Right arrows)
  useEffect(() => {
    if (!started || showConfirmModal || quizQuestions.length === 0) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }
      const key = e.key.toUpperCase();
      const currentQuestion = quizQuestions[currentIdx];
      if (!currentQuestion) return;

      const keyMap: Record<string, OptionKey> = {
        A: 'A',
        B: 'B',
        C: 'C',
        D: 'D',
        '1': 'A',
        '2': 'B',
        '3': 'C',
        '4': 'D',
      };

      if (keyMap[key]) {
        const chosen = keyMap[key];
        setSelectedAnswers((prev) => ({
          ...prev,
          [currentQuestion.id]: chosen,
        }));
        quizAudio.playSelectOption(OPTION_KEYS.indexOf(chosen));
      } else if (e.key === 'ArrowRight' && currentIdx < quizQuestions.length - 1) {
        setCurrentIdx((i) => Math.min(quizQuestions.length - 1, i + 1));
        quizAudio.playNextQuestion();
      } else if (e.key === 'ArrowLeft' && currentIdx > 0) {
        setCurrentIdx((i) => Math.max(0, i - 1));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [started, showConfirmModal, currentIdx, quizQuestions]);

  const activeQuizzesWithQuestions = useMemo(
    () =>
      activeQuizzes.filter(
        (qz) => resolveActiveQuestionsForQuiz(qz, questions).length > 0
      ),
    [activeQuizzes, questions]
  );

  if (!activeQuiz || activeQuizzesWithQuestions.length === 0) {
    return (
      <div className="edu-card p-10 text-center">
        <Gamepad2 className="w-12 h-12 text-[#6C7890]/50 mx-auto mb-3" />
        <h2 className="font-display font-bold text-xl text-[#14213D] mb-2">
          Belum ada kuis aktif tersedia
        </h2>
        <p className="text-sm text-[#6C7890]">
          Guru belum mengaktifkan kuis atau soal yang sesuai dengan tingkat kesulitan yang dipilih.
        </p>
      </div>
    );
  }

  const toggleMuteMusic = () => {
    const nextMuted = !musicMuted;
    setMusicMuted(nextMuted);
    quizAudio.setMuted(nextMuted);
    if (!nextMuted && (started || countdownStep !== null) && !isMusicPlaying) {
      quizAudio.startMusic(musicMood);
      setIsMusicPlaying(true);
    }
  };

  const toggleSfx = () => {
    const next = !sfxEnabled;
    setSfxEnabled(next);
    quizAudio.setSfxEnabled(next);
  };

  const handleChangeMood = (mood: QuizMusicMood) => {
    setMusicMood(mood);
    quizAudio.changeMood(mood);
  };

  const toggleLobbyMusicPreview = () => {
    if (lobbyPreviewPlaying) {
      quizAudio.stopMusic();
      setLobbyPreviewPlaying(false);
      setIsMusicPlaying(false);
    } else {
      setMusicMuted(false);
      quizAudio.setMuted(false);
      quizAudio.startMusic(musicMood);
      setLobbyPreviewPlaying(true);
      setIsMusicPlaying(true);
    }
  };

  const enterActiveArenaNow = () => {
    clearCountdownTimer();
    setCountdownStep(null);
    setStarted(true);
    setElapsedSeconds(0);
    quizAudio.playCountdownBeep(true);
  };

  const startQuiz = (quizId: string) => {
    clearCountdownTimer();
    setSelectedQuizId(quizId);
    setCurrentIdx(0);
    setSelectedAnswers({});
    setFinishedResult(null);
    setSubmitError('');
    setElapsedSeconds(0);
    setLobbyPreviewPlaying(false);

    // Start upbeat quiz intro & groove immediately inside the user click gesture!
    quizAudio.unlock();
    quizAudio.setMuted(musicMuted);
    quizAudio.setSfxEnabled(sfxEnabled);
    quizAudio.playQuizStartIntro();
    quizAudio.startMusic(musicMood);
    setIsMusicPlaying(!musicMuted);

    // Crisp 3 -> 2 -> 1 Quizizz countdown (snappy 550ms per beat)
    setStarted(false);
    setCountdownStep(3);
    quizAudio.playCountdownBeep(false);

    countdownTimerRef.current = window.setTimeout(() => {
      setCountdownStep(2);
      quizAudio.playCountdownBeep(false);
      countdownTimerRef.current = window.setTimeout(() => {
        setCountdownStep(1);
        quizAudio.playCountdownBeep(false);
        countdownTimerRef.current = window.setTimeout(() => {
          enterActiveArenaNow();
        }, 550);
      }, 550);
    }, 550);
  };

  const handleExitQuizToLobby = () => {
    clearCountdownTimer();
    quizAudio.stopMusic();
    setIsMusicPlaying(false);
    setLobbyPreviewPlaying(false);
    setCountdownStep(null);
    setStarted(false);
    setShowConfirmModal(false);
  };

  const handleSelectOption = (questionId: string, optionKey: OptionKey) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: optionKey,
    }));
    quizAudio.playSelectOption(OPTION_KEYS.indexOf(optionKey));
  };

  const handleConfirmFinish = async () => {
    setSubmitting(true);
    setSubmitError('');
    quizAudio.unlock();
    try {
      const scored = scoreQuizAttempt(
        quizQuestions,
        selectedAnswers,
        activeQuiz.pointsPerQuestion
      );
      await onSubmitAttempt(activeQuiz, scored);
      quizAudio.stopMusic();
      setIsMusicPlaying(false);
      quizAudio.playHoreeCheer(scored.percentage);

      setFinishedResult({
        scored,
        quiz: activeQuiz,
        durationSeconds: elapsedSeconds,
      });
      setShowConfirmModal(false);
      setStarted(false);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Gagal menyimpan hasil kuis. Silakan coba lagi.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  // 1. HALAMAN HASIL KUIS CELEBRATION (§11)
  if (finishedResult) {
    const { scored, quiz, durationSeconds } = finishedResult;
    const rankBadge = getQuizRankBadge(scored.percentage);

    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="edu-card relative overflow-hidden p-7 sm:p-10 text-center space-y-6"
        >
          {/* Decorative Celebratory Confetti Ribbons (compositor-only, reduced-motion safe) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-28 overflow-hidden"
          >
            {[
              { left: '10%', color: '#0757C9', delay: '0s' },
              { left: '24%', color: '#F5B700', delay: '0.35s' },
              { left: '42%', color: '#18A673', delay: '0.15s' },
              { left: '62%', color: '#E52424', delay: '0.5s' },
              { left: '78%', color: '#0757C9', delay: '0.25s' },
              { left: '90%', color: '#F5B700', delay: '0.45s' },
            ].map((piece, i) => (
              <span
                key={i}
                className="quiz-confetti-piece absolute top-0 w-2.5 h-5 rounded-sm opacity-70"
                style={{
                  left: piece.left,
                  backgroundColor: piece.color,
                  animationDelay: piece.delay,
                }}
              />
            ))}
          </div>

          <div className="relative z-10 space-y-5">
            <motion.div
              initial={prefersReducedMotion ? false : { scale: 0.4, rotate: -14 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 360, damping: 18 }}
              className="w-20 h-20 rounded-full bg-gradient-to-br from-[#FFF5D6] to-[#FFE28A] text-[#B45309] flex items-center justify-center mx-auto shadow-sm border border-[#F5B700]/40"
            >
              <Trophy className="w-10 h-10" />
            </motion.div>

            <div className="space-y-1.5">
              <div className="text-xs font-bold text-[#0757C9] tracking-wide">
                Kuis Selesai · {quiz.title}
              </div>
              <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#14213D]">
                {rankBadge.title}
              </h2>
              <p className="text-sm text-[#6C7890]">
                {rankBadge.subtitle} Siswa:{' '}
                <strong className="text-[#14213D]">{studentName}</strong>
              </p>
            </div>

            {(scored.percentage >= 100 ||
              (scored.totalQuestions > 0 &&
                scored.correctCount >= scored.totalQuestions)) && (
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 6, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.28 }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-[14px] bg-gradient-to-r from-[#FFF6D6] to-[#FFEB99] border border-[#F5B700]/60 text-[#92400E] text-xs sm:text-sm font-bold shadow-xs mx-auto"
              >
                <Award className="w-4 h-4 text-[#D97706] shrink-0" />
                Lencana Juara Nilai Sempurna (100%) Terbuka!
              </motion.div>
            )}

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 24, delay: 0.08 }}
              className="rounded-[20px] bg-gradient-to-br from-[#063B8F] via-[#0757C9] to-[#1D74E8] text-white p-6 max-w-sm mx-auto shadow-md"
            >
              <div className="text-xs font-semibold text-[#EAF4FF] mb-1">
                Skor Akhir Kamu
              </div>
              <div className="font-mono font-bold text-5xl tabular-nums">
                {scored.score}{' '}
                <span className="text-xl text-[#EAF4FF]/80">
                  / {scored.maxScore}
                </span>
              </div>
              <div className="mt-2.5 flex items-center justify-center gap-3 text-xs font-bold text-[#F5B700]">
                <span>{scored.predicate}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{scored.percentage}%</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 tabular-nums text-[#EAF4FF]">
                  <Clock className="w-3.5 h-3.5" />
                  {formatQuizDuration(durationSeconds)}
                </span>
              </div>
            </motion.div>

            <div className="grid grid-cols-3 gap-3 sm:gap-4 max-w-lg mx-auto">
              {[
                {
                  label: 'Benar',
                  value: scored.correctCount,
                  boxClass: 'bg-[#EAF9F3] border-[#18A673]/20',
                  labelClass: 'text-[#18A673]',
                },
                {
                  label: 'Salah',
                  value: scored.wrongCount,
                  boxClass: 'bg-[#FEECEC] border-[#E52424]/20',
                  labelClass: 'text-[#E52424]',
                },
                {
                  label: 'Persentase',
                  value: `${scored.percentage}%`,
                  boxClass: 'bg-[#EAF4FF] border-[#0757C9]/20',
                  labelClass: 'text-[#0757C9]',
                },
              ].map((stat, idx) => (
                <motion.div
                  key={stat.label}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, delay: 0.14 + idx * 0.05 }}
                  whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                  className={`rounded-[16px] border p-4 ${stat.boxClass}`}
                >
                  <div className={`text-xs font-semibold ${stat.labelClass}`}>
                    {stat.label}
                  </div>
                  <div className="font-mono font-bold text-2xl text-[#14213D] tabular-nums mt-1">
                    {stat.value}
                  </div>
                </motion.div>
              ))}
            </div>

            <p className="text-sm sm:text-base font-medium text-[#14213D] bg-[#F6F9FD] border border-[#E2ECF8] rounded-[16px] p-4 max-w-xl mx-auto">
              {scored.feedbackMessage}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <motion.button
                type="button"
                whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                onClick={() => onNavigate('leaderboard')}
                className="px-5 py-3 rounded-[16px] bg-[#0757C9] text-white font-bold text-sm hover:bg-[#063B8F] transition-colors cursor-pointer whitespace-nowrap"
              >
                Lihat Papan Peringkat
              </motion.button>
              <motion.button
                type="button"
                whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                onClick={() => onNavigate('reflection')}
                className="px-5 py-3 rounded-[16px] bg-[#18A673] text-white font-bold text-sm hover:bg-[#13875d] transition-colors cursor-pointer whitespace-nowrap"
              >
                Tulis Refleksi Belajar
              </motion.button>
              <motion.button
                type="button"
                whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                onClick={() => startQuiz(quiz.id)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-[16px] border border-[#D4E2F4] bg-white text-[#14213D] font-semibold text-sm hover:bg-[#F6F9FD] transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                Main Kuis Lagi
              </motion.button>
              <motion.button
                type="button"
                whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                onClick={() => {
                  quizAudio.unlock();
                  quizAudio.setMuted(false);
                  quizAudio.setSfxEnabled(true);
                  setMusicMuted(false);
                  setSfxEnabled(true);
                  quizAudio.playHoreeCheer(scored.percentage);
                }}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-[16px] bg-[#FFF6DF] border border-[#F5B700]/50 text-[#92400E] font-bold text-sm hover:bg-[#FFEDB8] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Volume2 className="w-4 h-4 text-[#D97706]" />
                Putar Suara Horeee!
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* Pembahasan Jawaban */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, delay: 0.16 }}
          className="edu-card p-6 space-y-4"
        >
          <h3 className="font-display font-bold text-lg text-[#14213D]">
            Pembahasan Jawabanmu
          </h3>
          <div className="space-y-3">
            {quizQuestions.map((q, idx) => {
              const rec = scored.answers[idx];
              const optTextMap: Record<OptionKey, string> = {
                A: q.optionA,
                B: q.optionB,
                C: q.optionC,
                D: q.optionD,
              };
              const chosenKey = rec?.selectedOption as OptionKey | '';
              const diffInfo = DIFFICULTY_META[q.difficulty || 'sedang'];
              return (
                <motion.div
                  key={q.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, delay: Math.min(idx * 0.04, 0.22) }}
                  className={`rounded-[16px] border p-4 space-y-2.5 ${
                    rec?.isCorrect
                      ? 'border-[#18A673]/30 bg-[#F4FBF8]'
                      : 'border-[#E52424]/25 bg-[#FFF8F8]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                        <span style={{ color: diffInfo.colorHex }}>
                          Tingkat {diffInfo.label}
                        </span>
                        {q.chapter && (
                          <>
                            <span aria-hidden="true" className="text-[#6C7890]">·</span>
                            <span className="text-[#6C7890]">{q.chapter}</span>
                          </>
                        )}
                      </div>
                      <p className="text-sm font-semibold text-[#14213D]">
                        {idx + 1}. {q.question}
                      </p>
                    </div>
                    {rec?.isCorrect ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#18A673] shrink-0 whitespace-nowrap">
                        <CheckCircle2 className="w-4 h-4" />+{rec.pointsEarned} Poin
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#E52424] shrink-0 whitespace-nowrap">
                        <XCircle className="w-4 h-4" />0 Poin
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-[#6C7890] flex flex-col sm:flex-row sm:flex-wrap gap-2 sm:gap-5">
                    <span>
                      Jawabanmu:{' '}
                      <strong className="text-[#14213D]">
                        {chosenKey
                          ? `${chosenKey}. ${optTextMap[chosenKey]}`
                          : 'Tidak dijawab'}
                      </strong>
                    </span>
                    <span>
                      Kunci Jawaban:{' '}
                      <strong className="text-[#18A673]">
                        {q.correctOption}. {optTextMap[q.correctOption]}
                      </strong>
                    </span>
                  </div>
                  {q.explanation && (
                    <div className="rounded-[12px] bg-white/85 border border-[#DCE7F6] px-3.5 py-2.5 text-xs text-[#14213D] leading-relaxed">
                      <strong className="text-[#063B8F]">Pembahasan Buku: </strong>
                      {q.explanation}
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>
    );
  }

  // 2. LAYAR HITUNG MUNDUR (COUNTDOWN 3-2-1 ALA QUIZIZZ)
  if (countdownStep !== null) {
    return (
      <div className="max-w-2xl mx-auto">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.25 }}
          className="rounded-[22px] bg-gradient-to-br from-[#063B8F] via-[#0757C9] to-[#1B6FE0] text-white p-8 sm:p-12 text-center shadow-lg space-y-6"
        >
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#F5B700]">
            <Music className="w-4 h-4" />
            Musik Kuis Dimulai ·{' '}
            {QUIZ_MUSIC_TRACKS.find((t) => t.id === musicMood)?.label || 'Semangat Juara'}
          </div>

          <div className="space-y-2">
            <h2 className="font-display font-bold text-xl sm:text-2xl text-[#EAF4FF]">
              Bersiaplah, {studentName}!
            </h2>
            <p className="text-sm text-[#EAF4FF]/85">
              {activeQuiz.title} segera dimulai...
            </p>
          </div>

          <motion.div
            key={countdownStep}
            initial={prefersReducedMotion ? false : { scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 420, damping: 20 }}
            className="w-28 h-28 rounded-full bg-[#F5B700] text-[#14213D] font-display font-bold text-5xl flex items-center justify-center mx-auto shadow-xl"
          >
            {countdownStep}
          </motion.div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <motion.button
              type="button"
              whileHover={prefersReducedMotion ? undefined : { y: -2 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
              onClick={enterActiveArenaNow}
              className="px-5 py-2.5 rounded-[14px] bg-white text-[#063B8F] font-bold text-sm hover:bg-[#EAF4FF] transition-colors cursor-pointer whitespace-nowrap"
            >
              Lewati Hitung Mundur
            </motion.button>
            <motion.button
              type="button"
              whileHover={prefersReducedMotion ? undefined : { y: -2 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
              onClick={toggleMuteMusic}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[14px] bg-white/15 hover:bg-white/25 text-white font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              {musicMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              {musicMuted ? 'Nyalakan Musik' : 'Bisukan Musik'}
            </motion.button>
          </div>
        </motion.div>
      </div>
    );
  }

  // 3. LAYAR LOBI PENGANTAR KUIS (ARENA LOBBY)
  if (!started) {
    return (
      <div className="space-y-6">
        {/* Arena Lobby Banner + Music Setup */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-[20px] bg-gradient-to-r from-[#063B8F] via-[#0757C9] to-[#217AE8] text-white p-6 sm:p-8 shadow-md"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#F5B700]">
                <Zap className="w-4 h-4" />
                Arena Kuis Interaktif · Pendidikan Pancasila Kelas V
              </div>
              <h2 className="font-display font-bold text-2xl sm:text-3xl">
                Siap Bermain & Raih Skor Tertinggi, {studentName}?
              </h2>
              <p className="text-sm text-[#EAF4FF]/90 leading-relaxed">
                Pilih irama musik latar favoritmu di bawah ini. Musik akan otomatis
                berputar saat kamu menekan tombol <strong>Mulai Kuis Sekarang</strong>!
              </p>
            </div>

            {/* Interactive Music Selector Card inside Lobby */}
            <div className="rounded-[18px] bg-white/12 border border-white/20 p-4 sm:p-5 space-y-3 lg:min-w-[390px]">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 font-display font-bold text-sm">
                  <Disc3
                    className={`w-4 h-4 text-[#F5B700] ${
                      lobbyPreviewPlaying && !prefersReducedMotion ? 'animate-spin' : ''
                    }`}
                  />
                  Musik Latar Kuis
                </div>
                <motion.button
                  type="button"
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
                  onClick={toggleLobbyMusicPreview}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] bg-[#F5B700] text-[#14213D] font-bold text-xs hover:bg-[#ffd247] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {lobbyPreviewPlaying ? (
                    <>
                      <Square className="w-3 h-3 fill-current" />
                      Hentikan Pratinjau
                    </>
                  ) : (
                    <>
                      <Play className="w-3 h-3 fill-current" />
                      Putar Pratinjau
                    </>
                  )}
                </motion.button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {QUIZ_MUSIC_TRACKS.map((track) => {
                  const selected = musicMood === track.id;
                  return (
                    <motion.button
                      key={track.id}
                      type="button"
                      whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                      onClick={() => handleChangeMood(track.id)}
                      className={`p-2.5 rounded-[12px] text-left transition-colors cursor-pointer border ${
                        selected
                          ? 'bg-white text-[#063B8F] border-white font-bold'
                          : 'bg-white/10 text-white border-white/15 hover:bg-white/20'
                      }`}
                    >
                      <div className="text-xs font-bold truncate">{track.label}</div>
                      <div
                        className={`text-[11px] truncate ${
                          selected ? 'text-[#6C7890]' : 'text-[#EAF4FF]/80'
                        }`}
                      >
                        {track.tempoBpm} BPM
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between gap-2 pt-1 text-xs">
                <button
                  type="button"
                  onClick={toggleMuteMusic}
                  className="inline-flex items-center gap-1.5 text-[#EAF4FF] hover:text-white font-semibold cursor-pointer"
                >
                  {musicMuted ? (
                    <VolumeX className="w-4 h-4 text-[#F5B700]" />
                  ) : (
                    <Volume2 className="w-4 h-4 text-[#F5B700]" />
                  )}
                  {musicMuted ? 'Musik: Dimatikan' : 'Musik: Otomatis Nyala'}
                </button>
                <button
                  type="button"
                  onClick={toggleSfx}
                  className="inline-flex items-center gap-1.5 text-[#EAF4FF] hover:text-white font-semibold cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#F5B700]" />
                  {sfxEnabled ? 'Efek Suara: Aktif' : 'Efek Suara: Mati'}
                </button>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {activeQuizzes.map((quiz, qIdx) => {
            const resolvedList = resolveActiveQuestionsForQuiz(quiz, questions);
            const qCount = resolvedList.length;
            const maxPts = resolvedList.reduce(
              (sum, q) => sum + (q.points > 0 ? q.points : quiz.pointsPerQuestion),
              0
            );
            const difficultyLabel =
              QUIZ_DIFFICULTY_LABELS[quiz.difficulty || 'semua'];
            return (
              <motion.div
                key={quiz.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: Math.min(qIdx * 0.06, 0.24) }}
                whileHover={prefersReducedMotion ? undefined : { y: -4 }}
                className="edu-card overflow-hidden flex flex-col justify-between transition-shadow hover:shadow-md"
              >
                <div className="h-2 bg-gradient-to-r from-[#0757C9] via-[#F5B700] to-[#18A673]" />
                <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between space-y-6">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="w-12 h-12 rounded-[16px] bg-[#EAF4FF] text-[#0757C9] flex items-center justify-center">
                        <Gamepad2 className="w-6 h-6" />
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0757C9]">
                        <Sparkles className="w-3.5 h-3.5" />
                        {difficultyLabel}
                      </span>
                    </div>
                    <h3 className="font-display font-bold text-xl text-[#14213D]">
                      {quiz.title}
                    </h3>
                    <p className="text-sm text-[#6C7890] leading-relaxed">
                      {quiz.description}
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div className="grid grid-cols-3 gap-3 text-center">
                      <div className="rounded-[14px] bg-[#EAF4FF] p-3">
                        <div className="font-mono font-bold text-lg text-[#0757C9] tabular-nums">
                          {qCount}
                        </div>
                        <div className="text-xs font-semibold text-[#14213D]/75">
                          Soal Aktif
                        </div>
                      </div>
                      <div className="rounded-[14px] bg-[#FFF6DF] p-3">
                        <div className="font-mono font-bold text-lg text-[#B45309] tabular-nums">
                          {quiz.pointsPerQuestion}
                        </div>
                        <div className="text-xs font-semibold text-[#14213D]/75">
                          Poin / Soal
                        </div>
                      </div>
                      <div className="rounded-[14px] bg-[#EAF9F3] p-3">
                        <div className="font-mono font-bold text-lg text-[#18A673] tabular-nums">
                          {maxPts}
                        </div>
                        <div className="text-xs font-semibold text-[#14213D]/75">
                          Skor Maks
                        </div>
                      </div>
                    </div>

                    <motion.button
                      type="button"
                      disabled={qCount === 0}
                      whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                      onClick={() => startQuiz(quiz.id)}
                      className="w-full py-3.5 px-5 rounded-[16px] bg-[#0757C9] hover:bg-[#063B8F] disabled:opacity-50 border-b-4 border-[#042E72] active:border-b-0 text-white font-bold text-sm sm:text-base transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      {qCount > 0 ? 'Mulai Kuis Sekarang' : 'Belum Ada Soal Aktif'}
                      {qCount > 0 && <ArrowRight className="w-5 h-5" />}
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    );
  }

  // 4. TAMPILAN ARENA MENGERJAKAN KUIS (§10)
  const currentQuestion = quizQuestions[currentIdx];
  const totalQ = quizQuestions.length;
  const progressPct = Math.round(((currentIdx + 1) / totalQ) * 100);
  const currentSelected = selectedAnswers[currentQuestion.id] || '';
  const answeredCount = quizQuestions.filter(
    (q) => Boolean(selectedAnswers[q.id])
  ).length;
  const unansweredIndices = quizQuestions
    .map((q, idx) => (!selectedAnswers[q.id] ? idx + 1 : null))
    .filter((num): num is number => num !== null);

  const optionMap: Record<OptionKey, string> = {
    A: currentQuestion.optionA,
    B: currentQuestion.optionB,
    C: currentQuestion.optionC,
    D: currentQuestion.optionD,
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Arena Quiz HUD & Music Bar */}
      <div className="rounded-[20px] bg-gradient-to-r from-[#063B8F] via-[#0757C9] to-[#1A6FE3] text-white p-5 sm:p-6 shadow-md space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-[#F5B700] flex items-center gap-2">
              <span>{activeQuiz.title}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                Soal {currentIdx + 1} dari {totalQ}
              </span>
            </div>
            <div className="flex items-center gap-4 mt-1">
              <span className="inline-flex items-center gap-1.5 font-mono font-bold text-base sm:text-lg tabular-nums">
                <Clock className="w-4 h-4 text-[#F5B700]" />
                {formatQuizDuration(elapsedSeconds)}
              </span>
              <span className="text-xs sm:text-sm text-[#EAF4FF] font-semibold tabular-nums">
                {answeredCount}/{totalQ} Terjawab
              </span>
            </div>
          </div>

          {/* Live Music & Exit Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const idx = QUIZ_MUSIC_TRACKS.findIndex((t) => t.id === musicMood);
                const next = QUIZ_MUSIC_TRACKS[(idx + 1) % QUIZ_MUSIC_TRACKS.length];
                if (next) handleChangeMood(next.id);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[12px] bg-white/12 hover:bg-white/22 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
              title="Ganti irama musik kuis"
            >
              <Music className="w-3.5 h-3.5 text-[#F5B700]" />
              {QUIZ_MUSIC_TRACKS.find((t) => t.id === musicMood)?.label || 'Semangat Juara'}
            </button>

            <button
              type="button"
              onClick={toggleMuteMusic}
              aria-pressed={!musicMuted}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-[12px] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                musicMuted
                  ? 'bg-white/12 text-[#EAF4FF] hover:bg-white/20'
                  : 'bg-[#F5B700] text-[#14213D] hover:bg-[#ffd247]'
              }`}
            >
              {!musicMuted && isMusicPlaying ? (
                <span className="inline-flex items-end gap-0.5 h-3.5" aria-hidden="true">
                  <span className="quiz-eq-bar w-1 h-full bg-[#14213D] rounded-full" />
                  <span className="quiz-eq-bar quiz-eq-bar-2 w-1 h-full bg-[#14213D] rounded-full" />
                  <span className="quiz-eq-bar quiz-eq-bar-3 w-1 h-full bg-[#14213D] rounded-full" />
                </span>
              ) : (
                <VolumeX className="w-3.5 h-3.5" />
              )}
              {musicMuted ? 'Musik Bisu' : 'Musik Aktif'}
            </button>

            <button
              type="button"
              onClick={handleExitQuizToLobby}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[12px] bg-white/12 hover:bg-[#E52424] text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              Keluar
            </button>
          </div>
        </div>

        {/* Segmented Progress Bar */}
        <div
          className="w-full h-2.5 rounded-full bg-white/20 overflow-hidden"
          role="progressbar"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <motion.div
            className="h-full bg-[#F5B700] rounded-full"
            initial={false}
            animate={{ width: `${progressPct}%` }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { type: 'spring', stiffness: 260, damping: 28 }
            }
          />
        </div>

        {/* Question Stepper Pills */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {quizQuestions.map((q, idx) => {
              const isAnswered = Boolean(selectedAnswers[q.id]);
              const isCurrent = idx === currentIdx;
              return (
                <motion.button
                  key={q.id}
                  type="button"
                  whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
                  onClick={() => setCurrentIdx(idx)}
                  aria-label={`Soal ${idx + 1}${isAnswered ? ', sudah dijawab' : ''}`}
                  className={`w-9 h-9 rounded-[11px] text-sm font-bold tabular-nums transition-colors cursor-pointer ${
                    isCurrent
                      ? 'bg-[#F5B700] text-[#14213D] shadow-sm scale-105'
                      : isAnswered
                        ? 'bg-[#18A673] text-white'
                        : 'bg-white/15 text-white hover:bg-white/25'
                  }`}
                >
                  {idx + 1}
                </motion.button>
              );
            })}
          </div>
          <span className="hidden sm:inline text-xs text-[#EAF4FF]/85">
            Pintasan: Tombol A–D atau 1–4
          </span>
        </div>
      </div>

      {/* Animated Question Card + Quizizz 2x2 Color Tile Grid */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestion.id}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
          transition={{ duration: 0.16 }}
          className="edu-card p-6 sm:p-8 space-y-6"
        >
          <div className="space-y-2 border-b border-[#EEF3FA] pb-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold tabular-nums">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[#0757C9]">
                  Pertanyaan {currentIdx + 1} dari {totalQ}
                </span>
                <span aria-hidden="true" className="text-[#6C7890]">·</span>
                <span
                  style={{
                    color: DIFFICULTY_META[currentQuestion.difficulty || 'sedang']
                      .colorHex,
                  }}
                >
                  Tingkat{' '}
                  {DIFFICULTY_META[currentQuestion.difficulty || 'sedang'].label}
                </span>
                {currentQuestion.chapter && (
                  <>
                    <span aria-hidden="true" className="text-[#6C7890]">·</span>
                    <span className="text-[#6C7890] font-semibold">
                      {currentQuestion.chapter}
                    </span>
                  </>
                )}
              </div>
              <span className="text-[#18A673]">
                Bobot {currentQuestion.points} Poin
              </span>
            </div>
            <h3 className="font-display font-bold text-xl sm:text-2xl text-[#14213D] leading-snug">
              {currentQuestion.question}
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {OPTION_KEYS.map((key, keyIdx) => {
              const isSelected = currentSelected === key;
              const theme = QUIZ_OPTION_THEMES[key];
              return (
                <motion.button
                  key={key}
                  type="button"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.2,
                    delay: keyIdx * 0.04,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  whileHover={prefersReducedMotion ? undefined : { y: -3, scale: 1.015 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                  onClick={() => handleSelectOption(currentQuestion.id, key)}
                  aria-pressed={isSelected}
                  style={{
                    borderColor: isSelected ? theme.accentHex : '#DCE7F6',
                    borderBottomColor: isSelected ? theme.borderHex : theme.accentHex,
                    backgroundColor: isSelected ? theme.lightBgHex : '#FFFFFF',
                  }}
                  className={`w-full text-left p-4 sm:p-5 rounded-[18px] border-2 border-b-4 transition-shadow flex items-center justify-between gap-3 cursor-pointer ${
                    isSelected ? 'shadow-md' : 'hover:shadow-sm'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span
                      style={{
                        backgroundColor: theme.accentHex,
                        color: theme.textOnAccentHex,
                      }}
                      className="w-11 h-11 rounded-[14px] flex flex-col items-center justify-center font-display font-bold text-sm shrink-0 shadow-xs"
                    >
                      <OptionShapeGlyph shape={theme.shape} />
                      <span className="text-[11px] leading-none mt-0.5">{key}</span>
                    </span>
                    <span className="text-sm sm:text-base font-semibold text-[#14213D] leading-snug">
                      {optionMap[key]}
                    </span>
                  </div>

                  <AnimatePresence>
                    {isSelected && (
                      <motion.span
                        initial={prefersReducedMotion ? false : { scale: 0.3, rotate: -25, opacity: 0 }}
                        animate={{ scale: 1, rotate: 0, opacity: 1 }}
                        exit={prefersReducedMotion ? undefined : { scale: 0.3, opacity: 0 }}
                        transition={{ type: 'spring', stiffness: 480, damping: 20 }}
                        style={{ backgroundColor: theme.accentHex }}
                        className="w-7 h-7 rounded-full text-white flex items-center justify-center shrink-0"
                        aria-label="Terpilih"
                      >
                        <Check className="w-4 h-4 stroke-[3]" />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>
              );
            })}
          </div>

          {/* Prev / Next / Finish Controls */}
          <div className="pt-4 border-t border-[#E2ECF8] flex flex-wrap items-center justify-between gap-3">
            <motion.button
              type="button"
              disabled={currentIdx === 0}
              whileHover={prefersReducedMotion ? undefined : { x: -1 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-[16px] border border-[#D4E2F4] bg-white text-[#14213D] font-bold text-sm disabled:opacity-40 hover:bg-[#F6F9FD] cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              SEBELUMNYA
            </motion.button>

            <div className="text-xs font-semibold text-[#6C7890] hidden sm:block tabular-nums">
              {answeredCount === totalQ
                ? 'Semua soal sudah terjawab!'
                : `${totalQ - answeredCount} soal belum dijawab`}
            </div>

            {currentIdx < totalQ - 1 ? (
              <motion.button
                type="button"
                whileHover={prefersReducedMotion ? undefined : { x: 1 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                onClick={() => {
                  setCurrentIdx((i) => Math.min(totalQ - 1, i + 1));
                  quizAudio.playNextQuestion();
                }}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-[16px] bg-[#0757C9] border-b-4 border-[#053E91] text-white font-bold text-sm hover:bg-[#063B8F] cursor-pointer whitespace-nowrap"
              >
                BERIKUTNYA
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            ) : (
              <motion.button
                type="button"
                whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                onClick={() => setShowConfirmModal(true)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-[16px] bg-[#18A673] border-b-4 border-[#117A54] text-white font-bold text-sm hover:bg-[#13875d] cursor-pointer whitespace-nowrap"
              >
                <Award className="w-4 h-4" />
                SELESAI & KUMPULKAN
              </motion.button>
            )}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {showConfirmModal && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-quiz-title"
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.93, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.95, y: 8 }}
              transition={{ type: 'spring', stiffness: 380, damping: 28 }}
              className="edu-card max-w-md w-full p-6 sm:p-7 space-y-5"
            >
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-[14px] bg-[#EAF4FF] text-[#0757C9] flex items-center justify-center shrink-0">
                  <HelpCircle className="w-6 h-6" />
                </div>
                <div>
                  <h3
                    id="confirm-quiz-title"
                    className="font-display font-bold text-xl text-[#14213D]"
                  >
                    Akhiri & Kumpulkan Kuis?
                  </h3>
                  <p className="text-sm text-[#6C7890] mt-1">
                    Kamu telah menjawab{' '}
                    <strong className="text-[#14213D] tabular-nums">
                      {answeredCount} dari {totalQ}
                    </strong>{' '}
                    soal dalam waktu{' '}
                    <strong className="text-[#14213D] tabular-nums">
                      {formatQuizDuration(elapsedSeconds)}
                    </strong>
                    .
                  </p>
                  {unansweredIndices.length > 0 && (
                    <p className="text-xs font-semibold text-[#B45309] mt-2">
                      Soal belum terjawab: nomor {unansweredIndices.join(', ')}.
                    </p>
                  )}
                </div>
              </div>

              {submitError && (
                <div className="rounded-[12px] bg-[#FEECEC] px-3.5 py-2.5 text-xs text-[#A81818]">
                  {submitError}
                </div>
              )}

              <div className="flex items-center justify-end gap-3">
                <motion.button
                  type="button"
                  disabled={submitting}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                  onClick={() => setShowConfirmModal(false)}
                  className="px-4 py-2.5 rounded-[14px] border border-[#D4E2F4] bg-white text-[#14213D] font-semibold text-sm hover:bg-[#F6F9FD] cursor-pointer whitespace-nowrap"
                >
                  Periksa Kembali
                </motion.button>
                <motion.button
                  type="button"
                  disabled={submitting}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                  onClick={handleConfirmFinish}
                  className="px-5 py-2.5 rounded-[14px] bg-[#18A673] text-white font-bold text-sm hover:bg-[#13875d] disabled:opacity-60 cursor-pointer whitespace-nowrap"
                >
                  {submitting ? 'Menyimpan...' : 'Ya, Kumpulkan Kuis'}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
