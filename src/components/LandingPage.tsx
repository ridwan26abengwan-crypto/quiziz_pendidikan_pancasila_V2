import React from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  FileText,
  Gamepad2,
  ShieldCheck,
  Star,
  Trophy,
} from 'lucide-react';
import { IndonesiaFlagMark, PancasilaCrestIcon } from './BrandEmblem';

interface LandingPageProps {
  onStartStudent: () => void;
  onOpenTeacherLogin: () => void;
}

const FEATURES = [
  {
    number: '01',
    title: 'Materi',
    subtitle: 'Pendidikan Pancasila Terstruktur',
    description:
      'Pelajari Bab 1–4 mulai dari Nilai Pancasila, Norma, Bhinneka Tunggal Ika, hingga Keutuhan NKRI dengan bahasa yang mudah dipahami siswa Kelas V.',
    icon: FileText,
    cardBg: 'bg-[#E3F1FF] border-[#BBD9FF]',
    iconBg: 'bg-[#0757C9] text-white',
  },
  {
    number: '02',
    title: 'Kuis Interaktif',
    subtitle: 'Latihan 5 Soal Pilihan Ganda',
    description:
      'Uji pemahamanmu melalui kuis modern dengan progress bar langsung, navigasi antarsoal, serta pembahasan skor secara otomatis.',
    icon: Gamepad2,
    cardBg: 'bg-[#FFF1D6] border-[#FCD996]',
    iconBg: 'bg-[#F59E0B] text-white',
  },
  {
    number: '03',
    title: 'Prestasi',
    subtitle: 'Papan Peringkat & Riwayat Skor',
    description:
      'Pantau skor tertinggi, rata-rata nilai, dan peringkatmu di kelas bersama teman-teman secara realtime.',
    icon: Trophy,
    cardBg: 'bg-[#F0E7FF] border-[#D7C0FF]',
    iconBg: 'bg-[#7C3AED] text-white',
  },
  {
    number: '04',
    title: 'Membaca Buku',
    subtitle: 'Pembaca Buku PDF Digital',
    description:
      'Baca buku Pendidikan Pancasila Kelas V langsung di aplikasi dengan fitur zoom, daftar halaman, dan lanjutkan membaca otomatis.',
    icon: BookOpen,
    cardBg: 'bg-[#DCFCE7] border-[#A7F3C5]',
    iconBg: 'bg-[#18A673] text-white',
  },
];

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

export const LandingPage: React.FC<LandingPageProps> = ({
  onStartStudent,
  onOpenTeacherLogin,
}) => {
  return (
    <div className="min-h-screen flex flex-col bg-[#F6F9FD] text-[#14213D]">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#E2ECF8]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <motion.div
              whileHover={{ rotate: [-2, 2, 0] }}
              transition={{ duration: 0.3 }}
              className="w-11 h-11 rounded-[14px] bg-[#EAF4FF] flex items-center justify-center shrink-0"
            >
              <IndonesiaFlagMark className="w-7 h-5" />
            </motion.div>
            <div className="min-w-0">
              <div className="font-display font-bold text-lg sm:text-xl tracking-tight text-[#063B8F] whitespace-nowrap">
                EDU PANCASILA
              </div>
              <p className="text-xs text-[#6C7890] truncate">
                Belajar Pendidikan Pancasila
              </p>
            </div>
          </div>

          <motion.button
            type="button"
            onClick={onOpenTeacherLogin}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-[14px] border border-[#0757C9]/25 bg-[#EAF4FF] text-[#063B8F] font-semibold text-sm hover:bg-[#0757C9] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" />
            Login Guru
          </motion.button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="relative overflow-hidden bg-gradient-to-br from-[#063B8F] via-[#0757C9] to-[#1D7CF2] text-white">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.38, ease: EASE_OUT_EXPO }}
                className="lg:col-span-7 space-y-4"
              >
                <p className="text-sm font-semibold text-[#EAF4FF] tracking-wide">
                  Pendidikan Pancasila • Kelas V
                </p>

                <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-[52px] leading-[1.12] text-balance">
                  Belajar Pancasila Jadi Lebih Seru!
                </h1>

                <p className="text-base sm:text-lg font-semibold text-[#F5B700]">
                  Belajar • Bermain • Berpikir • Berprestasi
                </p>

                <p className="text-base sm:text-lg text-[#EAF4FF]/95 max-w-xl leading-relaxed">
                  Jelajahi materi Pendidikan Pancasila, baca buku, kerjakan kuis
                  interaktif, dan raih prestasi terbaikmu.
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <motion.button
                    type="button"
                    onClick={onStartStudent}
                    whileHover={{ y: -2, scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                    className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-[18px] bg-[#F5B700] text-[#14213D] font-bold text-base shadow-lg hover:bg-[#ffd038] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    MULAI BELAJAR
                    <ArrowRight className="w-5 h-5" />
                  </motion.button>

                  <motion.a
                    href="#fitur-pembelajaran"
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    className="inline-flex items-center justify-center px-6 py-4 rounded-[18px] bg-white/12 border border-white/25 text-white font-semibold text-base hover:bg-white/20 transition-colors whitespace-nowrap"
                  >
                    Lihat Fitur
                  </motion.a>
                </div>
              </motion.div>

              {/* Cheerful Illustrated Visual Frame cropped cleanly to the left 9:10 artwork */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.44, delay: 0.08, ease: EASE_OUT_EXPO }}
                className="lg:col-span-5"
              >
                <motion.div
                  whileHover={{ y: -5, rotate: -0.6 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                  className="max-w-[390px] mx-auto rounded-[22px] bg-white p-2.5 shadow-2xl"
                >
                  <div className="relative overflow-hidden rounded-[16px] bg-[#EAF4FF]">
                    <div className="aspect-[9/10] w-full overflow-hidden">
                      <img
                        src="/assets/aistudio/Portal_EduPancasila_Ceria_f1838172.png"
                        alt="Ilustrasi siswa SD belajar Pendidikan Pancasila bersama EDU PANCASILA"
                        className="w-[165%] max-w-none h-full object-cover object-left"
                      />
                    </div>
                    <div className="bg-[#063B8F] text-white px-4 py-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <PancasilaCrestIcon className="w-7 h-7 shrink-0" />
                        <span className="text-xs sm:text-sm font-semibold">
                          Portal Ceria Siswa Kelas V SD
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={onStartStudent}
                        className="text-xs font-bold text-[#F5B700] hover:underline whitespace-nowrap cursor-pointer"
                      >
                        Masuk Siswa →
                      </button>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            </div>
          </div>

          {/* Red-white patriotic bottom stripe */}
          <div className="h-3 w-full flex">
            <div className="flex-1 bg-[#E52424]" />
            <div className="flex-1 bg-white" />
          </div>
        </section>

        {/* Feature Cards */}
        <section
          id="fitur-pembelajaran"
          className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14"
        >
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
            className="max-w-2xl mb-9"
          >
            <p className="text-sm font-bold text-[#0757C9] mb-2">
              Fitur Utama Pembelajaran
            </p>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#14213D] text-balance">
              Semua Kebutuhan Belajar Pancasila Kelas V dalam Satu Platform
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <motion.div
                  key={feat.number}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{
                    duration: 0.34,
                    delay: idx * 0.06,
                    ease: EASE_OUT_EXPO,
                  }}
                  whileHover={{ y: -5, scale: 1.015 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={onStartStudent}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onStartStudent();
                    }
                  }}
                  className={`rounded-[20px] border p-6 shadow-sm flex flex-col justify-between transition-shadow hover:shadow-md cursor-pointer ${feat.cardBg}`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <motion.div
                        whileHover={{ rotate: 6, scale: 1.08 }}
                        transition={{ type: 'spring', stiffness: 380, damping: 20 }}
                        className={`w-12 h-12 rounded-[16px] flex items-center justify-center shadow-xs ${feat.iconBg}`}
                      >
                        <Icon className="w-6 h-6" />
                      </motion.div>
                      <span className="font-mono font-bold text-lg text-[#063B8F] tabular-nums">
                        {feat.number}
                      </span>
                    </div>
                    <h3 className="font-display font-bold text-xl text-[#14213D] mb-1">
                      {feat.title}
                    </h3>
                    <p className="text-xs font-semibold text-[#063B8F] mb-3">
                      {feat.subtitle}
                    </p>
                    <p className="text-sm text-[#14213D]/80 leading-relaxed">
                      {feat.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* Scoring System Section */}
        <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pb-16">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.36, ease: EASE_OUT_EXPO }}
            className="edu-card p-8 sm:p-10 bg-white"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 space-y-3">
                <p className="text-sm font-bold text-[#0757C9]">
                  Sistem Penilaian Kuis
                </p>
                <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#14213D]">
                  Penilaian Jelas, Adil, dan Memotivasi
                </h2>
                <p className="text-sm sm:text-base text-[#6C7890] leading-relaxed">
                  Setiap pengerjaan kuis terdiri atas 5 soal pilihan ganda
                  berbobot 18 poin per jawaban benar dengan skor maksimal 90
                  poin. Hasil langsung tercatat ke riwayat siswa dan papan
                  peringkat.
                </p>
              </div>

              <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  {
                    icon: CheckCircle2,
                    value: '5 Soal',
                    caption: 'Pilihan Ganda A–D',
                    bg: 'bg-[#EAF4FF]',
                    iconColor: 'text-[#0757C9]',
                    textColor: 'text-[#063B8F]',
                  },
                  {
                    icon: Star,
                    value: '18 Poin / Soal',
                    caption: 'Setiap Jawaban Benar',
                    bg: 'bg-[#FFF8E1]',
                    iconColor: 'text-[#F5B700]',
                    textColor: 'text-[#14213D]',
                  },
                  {
                    icon: Award,
                    value: '90 Skor Maksimal',
                    caption: 'Masuk Papan Peringkat',
                    bg: 'bg-[#EAF9F3]',
                    iconColor: 'text-[#18A673]',
                    textColor: 'text-[#18A673]',
                  },
                ].map((metric, idx) => {
                  const MetricIcon = metric.icon;
                  return (
                    <motion.div
                      key={metric.value}
                      initial={{ opacity: 0, scale: 0.94 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true, amount: 'some' }}
                      transition={{
                        type: 'spring',
                        stiffness: 340,
                        damping: 24,
                        delay: idx * 0.07,
                      }}
                      whileHover={{ y: -3 }}
                      className={`rounded-[18px] ${metric.bg} p-5 text-center`}
                    >
                      <MetricIcon className={`w-7 h-7 ${metric.iconColor} mx-auto mb-2`} />
                      <div className={`font-display font-bold text-2xl ${metric.textColor} tabular-nums`}>
                        {metric.value}
                      </div>
                      <p className="text-xs font-medium text-[#6C7890] mt-1">
                        {metric.caption}
                      </p>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#063B8F] text-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <IndonesiaFlagMark className="w-7 h-5 shrink-0" />
            <div>
              <div className="font-display font-bold text-base">
                EDU PANCASILA
              </div>
              <p className="text-xs text-[#EAF4FF]/85">
                Media pembelajaran Pendidikan Pancasila untuk Kelas V.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-sm">
            <button
              type="button"
              onClick={onStartStudent}
              className="text-[#F5B700] font-semibold hover:underline cursor-pointer"
            >
              Masuk Siswa
            </button>
            <span className="text-white/40">·</span>
            <button
              type="button"
              onClick={onOpenTeacherLogin}
              className="text-[#EAF4FF] font-semibold hover:underline cursor-pointer"
            >
              Login Guru
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
