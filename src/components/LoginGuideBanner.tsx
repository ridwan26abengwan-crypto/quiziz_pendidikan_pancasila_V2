import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  FileText,
  Gamepad2,
  HelpCircle,
  ShieldCheck,
  SlidersHorizontal,
  Trophy,
  UserCheck,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react';

export type LoginGuideAudience = 'student' | 'teacher';

interface GuideStep {
  number: string;
  title: string;
  description: string;
  tip: string;
  icon: LucideIcon;
}

const GUIDE_STEPS: Record<LoginGuideAudience, GuideStep[]> = {
  student: [
    {
      number: '01',
      title: 'Masuk Portal Siswa',
      description:
        'Masukkan nama lengkap untuk mendapat Kode Siswa Unik (EP-XXXXXX), atau masuk pakai kodemu di perangkat lain.',
      tip: 'Simpan Kode Siswamu agar progres nilai tetap aman.',
      icon: UserCheck,
    },
    {
      number: '02',
      title: 'Pelajari Materi & Buku',
      description:
        'Baca rangkuman Bab 1–4 yang terstruktur serta buka langsung buku PDF Pendidikan Pancasila Kelas V.',
      tip: 'Halaman terakhir yang dibaca tersimpan otomatis.',
      icon: BookOpen,
    },
    {
      number: '03',
      title: 'Kerjakan Kuis Interaktif',
      description:
        'Jawab 5 soal pilihan ganda (18 poin per jawaban benar, skor maksimal 90) lengkap dengan musik penyemangat kuis.',
      tip: 'Kamu bisa mengatur musik kuis lewat tombol audio.',
      icon: Gamepad2,
    },
    {
      number: '04',
      title: 'Pantau Skor & Refleksi',
      description:
        'Lihat peringkat kelas secara realtime, bandingkan skor terbaikmu, dan kirim refleksi belajar untuk guru.',
      tip: 'Semua nilai langsung masuk ke dashboard guru.',
      icon: Trophy,
    },
  ],
  teacher: [
    {
      number: '01',
      title: 'Masuk atau Daftar Guru',
      description:
        'Masuk dengan Google atau daftar memakai Email & Kata Sandi. Gunakan Kode Undangan (GURU-XXXXXX) atau tunggu persetujuan Admin.',
      tip: 'Kode Undangan langsung mengaktifkan Panel Guru seketika.',
      icon: ShieldCheck,
    },
    {
      number: '02',
      title: 'Kelola Materi & Buku PDF',
      description:
        'Perbarui materi Pendidikan Pancasila Bab 1–4 serta atur buku PDF resmi Kelas V agar langsung tampil di akun siswa.',
      tip: 'Perubahan materi langsung tersinkronisasi ke seluruh siswa.',
      icon: FileText,
    },
    {
      number: '03',
      title: 'Atur Soal & Kesulitan Kuis',
      description:
        'Aktif/nonaktifkan soal kuis, filter tingkat kesulitan (Mudah, Sedang, Sulit), atau buat soal otomatis sesuai buku.',
      tip: 'Gunakan pembuat soal buku untuk menambah variasi soal cepat.',
      icon: SlidersHorizontal,
    },
    {
      number: '04',
      title: 'Pantau Siswa & Akses Guru',
      description:
        'Pantau kehadiran, hasil kuis, dan refleksi siswa secara realtime serta setujui pendaftar guru baru di menu Pengaturan.',
      tip: 'Buat Kode Undangan Guru baru kapan saja di Pengaturan.',
      icon: Users,
    },
  ],
};

const STEP_DURATION_MS = 5000;

interface LoginGuideBannerProps {
  audience: LoginGuideAudience;
}

export const LoginGuideBanner: React.FC<LoginGuideBannerProps> = ({
  audience,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const steps = GUIDE_STEPS[audience];
  const [isOpen, setIsOpen] = useState(true);
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isPaused, setIsPaused] = useState(false);

  // Putar langkah panduan secara otomatis saat banner dalam mode sorotan ringkas
  useEffect(() => {
    if (!isOpen || isExpanded || isPaused || prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      setDirection(1);
      setActiveIndex((prev) => (prev + 1) % steps.length);
    }, STEP_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [isOpen, isExpanded, isPaused, prefersReducedMotion, steps.length]);

  const currentStep = steps[activeIndex] || steps[0];
  const CurrentIcon = currentStep.icon;

  const selectStep = (nextIdx: number) => {
    if (nextIdx === activeIndex) return;
    setDirection(nextIdx > activeIndex ? 1 : -1);
    setActiveIndex(nextIdx);
  };

  const handlePrev = () => {
    setDirection(-1);
    setActiveIndex((prev) => (prev - 1 + steps.length) % steps.length);
  };

  const handleNext = () => {
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % steps.length);
  };

  const easeOutExpo = [0.16, 1, 0.3, 1] as const;

  const stepVariants = {
    enter: (dir: number) =>
      prefersReducedMotion
        ? { opacity: 1 }
        : {
            opacity: 0,
            x: dir >= 0 ? 24 : -24,
            filter: 'blur(6px)',
          },
    center: {
      opacity: 1,
      x: 0,
      filter: 'blur(0px)',
    },
    exit: (dir: number) =>
      prefersReducedMotion
        ? { opacity: 0 }
        : {
            opacity: 0,
            x: dir >= 0 ? -24 : 24,
            filter: 'blur(6px)',
          },
  };

  return (
    <div className="relative z-20 max-w-[1180px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-5">
      <AnimatePresence mode="wait">
        {isOpen ? (
          <motion.section
            key={`guide-banner-${audience}`}
            aria-label="Panduan Pemakaian Aplikasi"
            initial={
              prefersReducedMotion
                ? false
                : { opacity: 0, y: -18, scale: 0.975, filter: 'blur(6px)' }
            }
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -14, scale: 0.975, filter: 'blur(6px)' }
            }
            transition={{ duration: prefersReducedMotion ? 0 : 0.44, ease: easeOutExpo }}
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onFocus={() => setIsPaused(true)}
            onBlur={() => setIsPaused(false)}
            className="rounded-[22px] bg-white/95 backdrop-blur-xl border border-[#DCE8FA] shadow-2xl overflow-hidden"
          >
            {/* Garis Kemajuan Otomatis di Puncak Banner */}
            {!isExpanded && (
              <div className="h-1 w-full bg-[#EAF2FE] overflow-hidden">
                <motion.div
                  key={`progress-${audience}-${activeIndex}-${isPaused ? 'paused' : 'run'}`}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: isPaused || prefersReducedMotion ? 1 : 1 }}
                  transition={{
                    duration:
                      isPaused || prefersReducedMotion
                        ? 0
                        : STEP_DURATION_MS / 1000,
                    ease: 'linear',
                  }}
                  style={{ transformOrigin: 'left center' }}
                  className="h-full w-full bg-gradient-to-r from-[#0757C9] via-[#1D7CF2] to-[#F5B700]"
                />
              </div>
            )}

            <div className="flex flex-col lg:flex-row lg:items-stretch">
              {/* Panel Identitas Kiri (Beraksen Biru Pancasila dengan Ikon Morph) */}
              <div className="bg-gradient-to-br from-[#063B8F] via-[#0757C9] to-[#136BE3] text-white px-4 py-3.5 sm:px-5 lg:w-[265px] shrink-0 flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-[14px] bg-white/15 border border-white/20 flex items-center justify-center shrink-0 overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`icon-${audience}-${currentStep.number}`}
                      initial={
                        prefersReducedMotion
                          ? false
                          : { opacity: 0, scale: 0.7, rotate: -14 }
                      }
                      animate={{ opacity: 1, scale: 1, rotate: 0 }}
                      exit={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, scale: 0.7, rotate: 14 }
                      }
                      transition={{
                        duration: prefersReducedMotion ? 0 : 0.28,
                        ease: easeOutExpo,
                      }}
                    >
                      <CurrentIcon className="w-5 h-5 text-[#FDE047]" />
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-[#CBE2FF] tracking-wide uppercase">
                      Panduan
                    </span>
                    <span className="font-mono text-[11px] font-bold text-[#FDE047] bg-white/12 px-2 py-0.5 rounded-[7px] tabular-nums shrink-0">
                      {currentStep.number} / 0{steps.length}
                    </span>
                  </div>
                  <div className="font-display font-bold text-sm sm:text-base text-white mt-0.5 whitespace-nowrap">
                    {audience === 'student' ? 'Portal Siswa' : 'Portal Guru'}
                  </div>
                </div>
              </div>

              {/* Area Konten Sorotan + Kontrol Langkah */}
              <div className="flex-1 px-4 py-3.5 sm:px-5 sm:py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 min-w-0">
                {!isExpanded ? (
                  <div className="min-w-0 flex-1 overflow-hidden">
                    <AnimatePresence mode="wait" custom={direction}>
                      <motion.div
                        key={`${audience}-spotlight-${currentStep.number}`}
                        custom={direction}
                        variants={stepVariants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        transition={{
                          duration: prefersReducedMotion ? 0 : 0.34,
                          ease: easeOutExpo,
                        }}
                        className="space-y-0.5"
                      >
                        <h2 className="font-display font-bold text-sm sm:text-base text-[#063B8F]">
                          {currentStep.number}. {currentStep.title}
                        </h2>
                        <p className="text-xs sm:text-sm text-[#2D3C54] leading-relaxed">
                          {currentStep.description}{' '}
                          <span className="text-[#0757C9] font-semibold">
                            ({currentStep.tip})
                          </span>
                        </p>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                ) : (
                  <div className="min-w-0 flex-1">
                    <h2 className="font-display font-bold text-sm sm:text-base text-[#063B8F] flex items-center gap-2">
                      <Compass className="w-4 h-4 text-[#0757C9]" />
                      Semua Langkah Pemakaian{' '}
                      {audience === 'student' ? 'Portal Siswa' : 'Portal Guru'}
                    </h2>
                    <p className="text-xs text-[#6C7890]">
                      Klik salah satu langkah di bawah untuk menyorot detailnya.
                    </p>
                  </div>
                )}

                {/* Kontrol Nomor Langkah Beranimasi Spring + Lihat Semua + Tutup */}
                <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 shrink-0">
                  {!isExpanded && (
                    <div className="flex items-center gap-1 bg-[#EAF2FE] p-1 rounded-[12px]">
                      <motion.button
                        type="button"
                        whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
                        onClick={handlePrev}
                        aria-label="Langkah panduan sebelumnya"
                        className="w-8 h-8 rounded-[8px] flex items-center justify-center text-[#063B8F] hover:bg-white transition-colors cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </motion.button>
                      {steps.map((step, idx) => {
                        const isActive = idx === activeIndex;
                        return (
                          <button
                            key={step.number}
                            type="button"
                            onClick={() => selectStep(idx)}
                            aria-label={`Pilih langkah ${idx + 1}: ${step.title}`}
                            aria-current={isActive ? 'step' : undefined}
                            className={`relative min-w-[30px] h-8 px-2 rounded-[8px] text-xs font-bold tabular-nums transition-colors cursor-pointer ${
                              isActive
                                ? 'text-white'
                                : 'text-[#063B8F] hover:bg-white/60'
                            }`}
                          >
                            {isActive && (
                              <motion.span
                                layoutId={`guide-step-pill-${audience}`}
                                transition={{
                                  type: 'spring',
                                  stiffness: 460,
                                  damping: 32,
                                }}
                                className="absolute inset-0 rounded-[8px] bg-[#0757C9] shadow-xs"
                                aria-hidden="true"
                              />
                            )}
                            <span className="relative z-10">{idx + 1}</span>
                          </button>
                        );
                      })}
                      <motion.button
                        type="button"
                        whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
                        onClick={handleNext}
                        aria-label="Langkah panduan berikutnya"
                        className="w-8 h-8 rounded-[8px] flex items-center justify-center text-[#063B8F] hover:bg-white transition-colors cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </motion.button>
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <motion.button
                      type="button"
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                      onClick={() => setIsExpanded((v) => !v)}
                      aria-expanded={isExpanded}
                      className="h-10 px-3.5 rounded-[12px] bg-[#EAF2FE] hover:bg-[#D5E6FC] text-[#063B8F] text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>{isExpanded ? 'Ringkas' : 'Lihat Semua'}</span>
                      <motion.span
                        animate={{ rotate: isExpanded ? 180 : 0 }}
                        transition={{ duration: prefersReducedMotion ? 0 : 0.24 }}
                        className="inline-flex"
                      >
                        <ChevronDown className="w-4 h-4" />
                      </motion.span>
                    </motion.button>

                    <motion.button
                      type="button"
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
                      onClick={() => setIsOpen(false)}
                      aria-label="Tutup panduan pemakaian"
                      className="h-10 w-10 rounded-[12px] border border-[#DCE8FA] hover:bg-[#FEECEC] text-[#6C7890] hover:text-[#A81818] inline-flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </motion.button>
                  </div>
                </div>
              </div>
            </div>

            {/* Tampilan 4 Kolom Terbuka dengan Efek Cascade Pudar Masuk/Keluar */}
            <AnimatePresence>
              {isExpanded && (
                <motion.div
                  key={`expanded-${audience}`}
                  initial={
                    prefersReducedMotion
                      ? false
                      : { opacity: 0, height: 0 }
                  }
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, height: 0 }
                  }
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.34,
                    ease: easeOutExpo,
                  }}
                  className="overflow-hidden border-t border-[#E2ECF8] bg-[#F8FBFF]"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E2ECF8]">
                    {steps.map((step, idx) => {
                      const StepIcon = step.icon;
                      const isSelected = idx === activeIndex;
                      return (
                        <motion.button
                          key={step.number}
                          type="button"
                          onClick={() => {
                            selectStep(idx);
                            setIsExpanded(false);
                          }}
                          initial={
                            prefersReducedMotion
                              ? false
                              : { opacity: 0, y: 12, filter: 'blur(4px)' }
                          }
                          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                          transition={{
                            duration: prefersReducedMotion ? 0 : 0.3,
                            delay: prefersReducedMotion ? 0 : idx * 0.06,
                            ease: easeOutExpo,
                          }}
                          whileHover={
                            prefersReducedMotion ? undefined : { y: -2 }
                          }
                          className={`text-left p-4 sm:p-5 transition-colors cursor-pointer flex flex-col justify-between gap-2 ${
                            isSelected
                              ? 'bg-[#EAF4FF]/80'
                              : 'hover:bg-white'
                          }`}
                        >
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-xs font-bold text-[#0757C9] tabular-nums">
                                {step.number}
                              </span>
                              <StepIcon
                                className={`w-4 h-4 ${
                                  isSelected
                                    ? 'text-[#0757C9]'
                                    : 'text-[#6C7890]'
                                }`}
                              />
                            </div>
                            <div className="font-display font-bold text-sm text-[#063B8F]">
                              {step.title}
                            </div>
                            <p className="text-xs text-[#3C4B64] leading-relaxed">
                              {step.description}
                            </p>
                          </div>
                          <div className="text-[11px] font-semibold text-[#0757C9] pt-1">
                            {step.tip}
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.section>
        ) : (
          <motion.div
            key={`guide-reopen-${audience}`}
            initial={
              prefersReducedMotion
                ? false
                : { opacity: 0, y: -10, scale: 0.96, filter: 'blur(4px)' }
            }
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -10, scale: 0.96, filter: 'blur(4px)' }
            }
            transition={{ duration: prefersReducedMotion ? 0 : 0.28, ease: easeOutExpo }}
            className="flex justify-end"
          >
            <motion.button
              type="button"
              whileHover={prefersReducedMotion ? undefined : { y: -1 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
              onClick={() => setIsOpen(true)}
              className="h-10 px-4 rounded-[14px] bg-white/95 hover:bg-white text-[#063B8F] border border-[#DCE8FA] shadow-lg text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <HelpCircle className="w-4 h-4 text-[#0757C9]" />
              <span>Panduan Pemakaian</span>
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
