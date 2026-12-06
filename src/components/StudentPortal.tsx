import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  FileText,
  Gamepad2,
  Heart,
  History,
  Home,
  KeyRound,
  LogOut,
  Menu,
  RefreshCw,
  Send,
  Star,
  Trophy,
  X,
} from 'lucide-react';
import type {
  Book,
  Material,
  Question,
  Quiz,
  QuizResult,
  ReadingProgress,
  Reflection,
  Student,
} from '../types/edu';
import {
  computeStudentAchievements,
  formatIndonesianDate,
  getPredicateFromScore,
  isPerfectQuizResult,
  rankLeaderboard,
  type ScoredAttempt,
} from '../utils/quizLogic';
import {
  OFFICIAL_TEXTBOOK_TOTAL_PAGES,
  parseMaterialContent,
  resolveMaterialBookPage,
  type MaterialBlock,
} from '../utils/materialParser';
import type { StudentSession } from '../services/eduService';
import { PancasilaCrestIcon } from './BrandEmblem';
import {
  AchievementBadgesRow,
  AchievementToast,
  type AchievementNoticePayload,
} from './AchievementNotice';
import { LeaderboardView } from './LeaderboardView';
import { PdfBookReader } from './PdfBookReader';
import { QuizRunner } from './QuizRunner';

export type StudentTab =
  | 'dashboard'
  | 'materials'
  | 'book'
  | 'quiz'
  | 'results'
  | 'leaderboard'
  | 'reflection';

interface StudentPortalProps {
  session: StudentSession;
  myProfile?: Student | null;
  students: Student[];
  materials: Material[];
  books: Book[];
  quizzes: Quiz[];
  questions: Question[];
  results: QuizResult[];
  reflections: Reflection[];
  readingProgress: ReadingProgress | null;
  onSubmitQuiz: (quiz: Quiz, scored: ScoredAttempt) => Promise<QuizResult>;
  onMarkMaterialRead: (materialId: string) => Promise<void>;
  onSaveBookPage: (bookId: string, page: number, totalPages: number) => void;
  onSubmitReflection: (topic: string, content: string) => Promise<void>;
  onRetrySync?: () => Promise<void>;
  onConnectGoogle?: () => Promise<void>;
  onLogout: () => void;
}

const MENU_ITEMS: { id: StudentTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'materials', label: 'Materi', icon: FileText },
  { id: 'book', label: 'Membaca Buku', icon: BookOpen },
  { id: 'quiz', label: 'Kuis', icon: Gamepad2 },
  { id: 'results', label: 'Hasil Saya', icon: History },
  { id: 'leaderboard', label: 'Papan Peringkat', icon: Trophy },
  { id: 'reflection', label: 'Refleksi', icon: Heart },
];

export const StudentPortal: React.FC<StudentPortalProps> = ({
  session,
  myProfile,
  students,
  materials,
  books,
  quizzes,
  questions,
  results,
  reflections,
  readingProgress,
  onSubmitQuiz,
  onMarkMaterialRead,
  onSaveBookPage,
  onSubmitReflection,
  onRetrySync,
  onConnectGoogle,
  onLogout,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [activeTab, setActiveTab] = useState<StudentTab>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null);
  const [bookJumpPage, setBookJumpPage] = useState<number | null>(null);
  const [reflectionTopic, setReflectionTopic] = useState('Nilai Pancasila & Pengamalan');
  const [reflectionText, setReflectionText] = useState('');
  const [savingReflection, setSavingReflection] = useState(false);
  const [reflectionError, setReflectionError] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [achievementNotice, setAchievementNotice] =
    useState<AchievementNoticePayload | null>(null);

  const publishedMaterials = useMemo(
    () => materials.filter((m) => m.status === 'published'),
    [materials]
  );

  const myResults = useMemo(
    () =>
      results
        .filter((r) => r.studentId === session.studentId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [results, session.studentId]
  );

  const myReflections = useMemo(
    () =>
      reflections
        .filter((r) => r.studentId === session.studentId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [reflections, session.studentId]
  );

  const leaderboard = useMemo(() => rankLeaderboard(students), [students]);

  const myStudentRecord = myProfile || students.find((s) => s.id === session.studentId);
  const myRankEntry = leaderboard.find((e) => e.studentId === session.studentId);
  const studentCode =
    myProfile?.studentCode || myStudentRecord?.studentCode || session.studentCode || '';

  const bestScore = Math.max(
    myStudentRecord?.bestScore || 0,
    ...(myResults.length > 0 ? myResults.map((r) => r.score) : [0])
  );
  const quizCount = Math.max(myResults.length, myStudentRecord?.quizCount || 0);
  const averageScore =
    myStudentRecord &&
    myStudentRecord.quizCount >= myResults.length &&
    myStudentRecord.quizCount > 0
      ? myStudentRecord.averageScore
      : myResults.length > 0
        ? Number(
            (
              myResults.reduce((acc, r) => acc + r.score, 0) / myResults.length
            ).toFixed(1)
          )
        : 0;

  const handleCopyStudentCode = () => {
    if (!studentCode) return;
    navigator.clipboard?.writeText(studentCode).catch(() => undefined);
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 2000);
  };

  const completedMaterialIds = readingProgress?.completedMaterialIds || [];
  const achievements = useMemo(
    () =>
      computeStudentAchievements(
        publishedMaterials,
        completedMaterialIds,
        myResults
      ),
    [publishedMaterials, completedMaterialIds, myResults]
  );

  const handleMarkMaterialReadWithNotice = async (materialId: string) => {
    const wasAllCompleted = achievements.allMaterialsCompleted;
    await onMarkMaterialRead(materialId);
    const updatedSet = new Set([...completedMaterialIds, materialId]);
    const nowAllCompleted =
      publishedMaterials.length > 0 &&
      publishedMaterials.every((m) => updatedSet.has(m.id));
    if (!wasAllCompleted && nowAllCompleted) {
      setAchievementNotice({
        id: `mat-${Date.now()}`,
        kind: 'all-materials',
        totalMaterials: publishedMaterials.length,
      });
    }
  };

  const handleSubmitQuizWithNotice = async (
    quiz: Quiz,
    scored: ScoredAttempt
  ): Promise<QuizResult> => {
    const saved = await onSubmitQuiz(quiz, scored);
    if (isPerfectQuizResult(scored)) {
      setAchievementNotice({
        id: `quiz-${Date.now()}`,
        kind: 'perfect-quiz',
        score: scored.score,
        maxScore: scored.maxScore,
      });
    }
    return saved;
  };

  const totalBookPages =
    readingProgress?.totalPages ||
    books[0]?.totalPages ||
    OFFICIAL_TEXTBOOK_TOTAL_PAGES;
  const bookProgressPct = readingProgress
    ? Math.min(100, Math.round((readingProgress.lastPage / Math.max(1, totalBookPages)) * 100))
    : 0;

  const lastResult = myResults[0] || null;
  const todayLabel = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const navigateTab = (tab: StudentTab) => {
    setActiveTab(tab);
    setSelectedMaterial(null);
    if (tab !== 'book') {
      setBookJumpPage(null);
    }
    setMobileMenuOpen(false);
  };

  const openBookAtPage = (page?: number) => {
    setBookJumpPage(page && page >= 1 ? page : null);
    setSelectedMaterial(null);
    setActiveTab('book');
    setMobileMenuOpen(false);
  };

  const handleReflectionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reflectionText.trim().length < 5) {
      setReflectionError('Tuliskan refleksi minimal 5 karakter.');
      return;
    }
    setReflectionError('');
    setSavingReflection(true);
    try {
      await onSubmitReflection(reflectionTopic, reflectionText.trim());
      setReflectionText('');
    } catch (err) {
      setReflectionError(
        err instanceof Error ? err.message : 'Gagal mengirim refleksi.'
      );
    } finally {
      setSavingReflection(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F9FD] flex flex-col lg:flex-row">
      {/* Desktop Sidebar (#063B8F) */}
      <aside className="hidden lg:flex lg:w-[260px] lg:flex-col lg:fixed lg:inset-y-0 bg-[#063B8F] text-white z-30">
        <div className="p-6 border-b border-white/10 flex items-center gap-3">
          <PancasilaCrestIcon className="w-10 h-10 shrink-0" />
          <div>
            <div className="font-display font-bold text-lg leading-tight">
              EDU PANCASILA
            </div>
            <p className="text-[11px] text-[#EAF4FF]/80">
              Belajar • Bermain • Berprestasi
            </p>
          </div>
        </div>

        <nav aria-label="Menu Siswa" className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          {MENU_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <motion.button
                key={item.id}
                type="button"
                whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                onClick={() => navigateTab(item.id)}
                className={`relative w-full flex items-center gap-3 px-4 py-3 rounded-[14px] text-sm font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'text-white'
                    : 'text-[#EAF4FF]/85 hover:bg-white/10 hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="student-sidebar-active"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-[14px] bg-[#0757C9] shadow-sm"
                    aria-hidden="true"
                  />
                )}
                <Icon className="w-5 h-5 shrink-0 relative z-10" />
                <span className="truncate relative z-10">{item.label}</span>
              </motion.button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10">
          <div className="rounded-[18px] bg-white/10 p-4 space-y-3">
            <div>
              <div className="text-sm font-bold text-white truncate">
                Halo, {session.name}
              </div>
              <div className="text-xs text-[#EAF4FF]/85">
                Kelas {session.className}
              </div>
            </div>

            {studentCode && (
              <div className="rounded-[12px] bg-[#042A6B]/80 border border-white/15 px-3 py-2 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[10px] font-semibold text-[#F5B700] uppercase tracking-wider">
                    Kode Siswa Unik
                  </div>
                  <div
                    data-testid="sidebar-student-code"
                    className="font-mono font-bold text-sm text-white tracking-wider tabular-nums"
                  >
                    {studentCode}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyStudentCode}
                  title="Salin Kode Siswa Unik"
                  aria-label="Salin Kode Siswa Unik"
                  className="p-1.5 rounded-[8px] bg-white/15 hover:bg-white/25 text-white shrink-0 cursor-pointer"
                >
                  {copiedCode ? (
                    <Check className="w-3.5 h-3.5 text-[#18A673]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onLogout}
              className="w-full py-2.5 px-3 rounded-[12px] bg-white/15 hover:bg-[#E52424] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Keluar
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 bg-black/45"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.aside
              initial={prefersReducedMotion ? false : { x: '-100%' }}
              animate={{ x: 0 }}
              exit={prefersReducedMotion ? undefined : { x: '-100%' }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-72 max-w-[85vw] bg-[#063B8F] text-white flex flex-col h-full z-10"
            >
              <div className="p-5 border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <PancasilaCrestIcon className="w-9 h-9" />
                  <span className="font-display font-bold text-base">
                    EDU PANCASILA
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Tutup menu"
                  className="p-2 rounded-lg hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
                {MENU_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigateTab(item.id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-[14px] text-sm font-semibold ${
                        active ? 'bg-[#0757C9] text-white' : 'text-[#EAF4FF]/90'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      {item.label}
                    </button>
                  );
                })}
              </nav>
              <div className="p-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={onLogout}
                  className="w-full py-3 rounded-[14px] bg-[#E52424] text-white text-sm font-bold flex items-center justify-center gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  Keluar ({session.name})
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-[260px] flex flex-col min-w-0 pb-20 lg:pb-8">
        {/* Top Blue Header */}
        <header className="sticky top-0 z-20 bg-[#0757C9] text-white shadow-sm">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Buka menu navigasi"
                className="lg:hidden p-2 rounded-[12px] bg-white/15 hover:bg-white/25"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <div className="font-display font-bold text-base sm:text-lg truncate">
                  EDU PANCASILA
                  <span className="hidden sm:inline"> · Portal Siswa</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs sm:text-sm shrink-0">
              <span className="hidden md:inline-flex items-center gap-1.5 text-[#EAF4FF]">
                <Calendar className="w-4 h-4" />
                {todayLabel}
              </span>
              <span className="font-bold whitespace-nowrap">
                {session.name} · Kelas {session.className}
              </span>
            </div>
          </div>
        </header>

        {/* Main Body */}
        <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
          {session.mode === 'local-fallback' && (
            <div
              role="alert"
              className="rounded-[18px] border border-[#F5B700]/60 bg-[#FFF8E1] p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs"
            >
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-[#B45309] shrink-0 mt-0.5" />
                <div className="text-xs sm:text-sm text-[#14213D] space-y-0.5">
                  <div className="font-bold text-[#92400E]">
                    Sinkronisasi Lintas Perangkat Belum Aktif (Mode Lokal)
                  </div>
                  <p className="text-[#78350F] leading-relaxed">
                    Skor dan refleksimu saat ini hanya tersimpan di perangkat ini karena
                    login <strong>Anonymous</strong> di Firebase Console belum aktif.
                    Aktifkan Anonymous Auth atau sambungkan lewat Google agar langsung masuk ke akun Guru di perangkat lain.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                {onRetrySync && (
                  <button
                    type="button"
                    onClick={onRetrySync}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[12px] bg-[#0757C9] hover:bg-[#063B8F] text-white text-xs font-bold whitespace-nowrap cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Coba Sinkronkan
                  </button>
                )}
                {onConnectGoogle && (
                  <button
                    type="button"
                    onClick={onConnectGoogle}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[12px] bg-white border border-[#D4E2F4] hover:bg-[#EAF4FF] text-[#14213D] text-xs font-bold whitespace-nowrap cursor-pointer"
                  >
                    Sinkronkan via Google
                  </button>
                )}
              </div>
            </div>
          )}

          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' && (
              <motion.div
                key="tab-dashboard"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-6"
              >
                {/* Hero Greeting Banner matching Dasbor_EduPancasila_Quiz_Siswa_d2dffb7b.png */}
                <motion.section
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className="rounded-[20px] overflow-hidden bg-gradient-to-r from-[#063B8F] via-[#0757C9] to-[#2684FF] text-white shadow-md border border-[#0757C9]/20"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-4">
                    <div className="lg:col-span-8 p-6 sm:p-8 space-y-2.5">
                      <p className="text-xs sm:text-sm font-semibold text-[#F5B700]">
                        Pendidikan Pancasila · Kelas {session.className}
                      </p>
                      <h1 className="font-display font-bold text-2xl sm:text-3xl lg:text-4xl">
                        Selamat Datang, {session.name}!
                      </h1>
                      <p className="text-sm sm:text-base text-[#EAF4FF]/95 max-w-xl">
                        Belajar Pendidikan Pancasila menjadi lebih menyenangkan!
                        Baca materi, buka buku digital, dan kerjakan kuis untuk
                        meraih skor maksimal 90.
                      </p>
                      <div className="flex flex-wrap items-center gap-3 pt-2">
                        <motion.button
                          type="button"
                          whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.02 }}
                          whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                          onClick={() => navigateTab('quiz')}
                          className="inline-flex items-center gap-2 px-5 py-3 rounded-[16px] bg-[#F5B700] text-[#14213D] font-bold text-sm hover:bg-[#ffd038] transition-colors cursor-pointer"
                        >
                          Kerjakan Kuis
                          <ArrowRight className="w-4 h-4" />
                        </motion.button>
                        <motion.button
                          type="button"
                          whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                          whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                          onClick={() => navigateTab('book')}
                          className="inline-flex items-center gap-2 px-5 py-3 rounded-[16px] bg-white/15 border border-white/25 text-white font-semibold text-sm hover:bg-white/25 transition-colors cursor-pointer"
                        >
                          Buka Buku PDF
                        </motion.button>
                        {studentCode && (
                          <motion.button
                            type="button"
                            whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                            whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                            onClick={handleCopyStudentCode}
                            title="Salin kode ini untuk masuk dari perangkat lain"
                            className="inline-flex items-center gap-2 px-4 py-3 rounded-[16px] bg-[#042A6B]/85 border border-white/25 text-white text-xs font-bold hover:bg-[#042A6B] transition-colors cursor-pointer"
                          >
                            <KeyRound className="w-4 h-4 text-[#F5B700]" />
                            <span>Kode Unik:</span>
                            <span
                              data-testid="dashboard-student-code"
                              className="font-mono tracking-wider tabular-nums text-[#F5B700]"
                            >
                              {studentCode}
                            </span>
                            {copiedCode ? (
                              <Check className="w-3.5 h-3.5 text-[#18A673]" />
                            ) : (
                              <Copy className="w-3.5 h-3.5 text-white/80" />
                            )}
                          </motion.button>
                        )}
                      </div>
                    </div>

                    <div className="lg:col-span-4 px-6 pb-6 lg:py-4 lg:pl-0 lg:pr-5 flex justify-center lg:justify-end">
                      <motion.div
                        whileHover={prefersReducedMotion ? undefined : { y: -4, rotate: -1 }}
                        transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                        className="w-full max-w-[235px] aspect-[9/10] rounded-[16px] overflow-hidden shadow-lg border-2 border-white/30 bg-[#EAF4FF]"
                      >
                        <img
                          src="/assets/aistudio/Portal_EduPancasila_Ceria_f1838172.png"
                          alt="Siswa SD belajar Pendidikan Pancasila"
                          className="w-[165%] max-w-none h-full object-cover object-left"
                        />
                      </motion.div>
                    </div>
                  </div>
                </motion.section>

                {/* 5 Pastel Quick Feature Cards matching Dasbor_EduPancasila_Quiz_Siswa_d2dffb7b.png */}
                <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                  {[
                    {
                      tab: 'materials' as StudentTab,
                      title: 'Materi',
                      desc: 'Pelajari Materi Pancasila',
                      icon: FileText,
                      cardBg: 'bg-[#DCEEFF] border-[#BBD9FF]',
                      iconBg: 'bg-[#0757C9] text-white',
                    },
                    {
                      tab: 'book' as StudentTab,
                      title: 'Membaca Buku',
                      desc: 'Baca Buku Digital PDF',
                      icon: BookOpen,
                      cardBg: 'bg-[#D7F7DF] border-[#A6EBB8]',
                      iconBg: 'bg-[#18A673] text-white',
                    },
                    {
                      tab: 'quiz' as StudentTab,
                      title: 'Kuis',
                      desc: 'Uji Pemahamanmu Disini',
                      icon: Gamepad2,
                      cardBg: 'bg-[#FFE7BF] border-[#FAD089]',
                      iconBg: 'bg-[#F59E0B] text-white',
                    },
                    {
                      tab: 'results' as StudentTab,
                      title: 'Hasil Saya',
                      desc: 'Lihat Skor & Prestasi',
                      icon: Trophy,
                      cardBg: 'bg-[#EDE2FF] border-[#D3BEFF]',
                      iconBg: 'bg-[#7C3AED] text-white',
                    },
                    {
                      tab: 'reflection' as StudentTab,
                      title: 'Refleksi',
                      desc: 'Tuliskan Refleksimu',
                      icon: Heart,
                      cardBg: 'bg-[#CEF5FB] border-[#9EE8F5]',
                      iconBg: 'bg-[#0891B2] text-white',
                    },
                  ].map((card, cIdx) => {
                    const Icon = card.icon;
                    return (
                      <motion.button
                        key={card.tab}
                        type="button"
                        initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.24, delay: cIdx * 0.04, ease: [0.16, 1, 0.3, 1] }}
                        whileHover={prefersReducedMotion ? undefined : { y: -5, scale: 1.03 }}
                        whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                        onClick={() => navigateTab(card.tab)}
                        className={`rounded-[20px] border p-5 text-center shadow-sm transition-shadow hover:shadow-md cursor-pointer flex flex-col items-center ${card.cardBg}`}
                      >
                        <div
                          className={`w-12 h-12 rounded-[14px] flex items-center justify-center mb-3 shadow-xs ${card.iconBg}`}
                        >
                          <Icon className="w-6 h-6" />
                        </div>
                        <div className="font-display font-bold text-base text-[#14213D]">
                          {card.title}
                        </div>
                        <div className="text-xs text-[#14213D]/75 mt-0.5">
                          {card.desc}
                        </div>
                      </motion.button>
                    );
                  })}
                </section>

                {/* Progress Belajarmu + Papan Skor Peringkat + Hasil Terakhir */}
                <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  {/* Left Column: Progress Belajarmu & 4 KPI Stats */}
                  <div className="lg:col-span-7 edu-card overflow-hidden">
                    <div className="bg-gradient-to-r from-[#063B8F] to-[#0757C9] text-white px-6 py-3.5 flex items-center justify-between">
                      <h2 className="font-display font-bold text-lg">
                        Progress Belajarmu
                      </h2>
                      <span className="text-xs font-semibold text-[#EAF4FF] tabular-nums">
                        Peringkat {myRankEntry ? `#${myRankEntry.rank}` : '-'} dari{' '}
                        {leaderboard.length} Siswa
                      </span>
                    </div>

                    <div className="p-6 space-y-6">
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-5 items-center">
                        {/* Circular Progress Ring */}
                        <div className="flex flex-col items-center justify-center">
                          <div className="relative w-28 h-28 flex items-center justify-center">
                            <svg
                              className="w-28 h-28 -rotate-90"
                              viewBox="0 0 100 100"
                            >
                              <circle
                                cx="50"
                                cy="50"
                                r="40"
                                stroke="#EAF4FF"
                                strokeWidth="10"
                                fill="none"
                              />
                              <motion.circle
                                cx="50"
                                cy="50"
                                r="40"
                                stroke="#18A673"
                                strokeWidth="10"
                                strokeLinecap="round"
                                fill="none"
                                strokeDasharray={251.2}
                                initial={
                                  prefersReducedMotion
                                    ? false
                                    : { strokeDashoffset: 251.2 }
                                }
                                animate={{
                                  strokeDashoffset:
                                    251.2 - (251.2 * bookProgressPct) / 100,
                                }}
                                transition={{
                                  duration: 0.7,
                                  ease: [0.16, 1, 0.3, 1],
                                }}
                              />
                            </svg>
                          <div className="absolute text-center">
                            <div className="font-mono font-bold text-xl text-[#14213D] tabular-nums">
                              {bookProgressPct}%
                            </div>
                            <div className="text-[10px] font-semibold text-[#6C7890]">
                              Membaca
                            </div>
                          </div>
                        </div>
                        <div className="text-[11px] text-[#6C7890] mt-1 tabular-nums">
                          Hal. {readingProgress?.lastPage || 1}/{totalBookPages}
                        </div>
                      </div>

                      {/* 3 KPI Stat Columns matching reference */}
                      <div className="text-center sm:border-l border-[#E2ECF8] sm:pl-4 space-y-1">
                        <Star className="w-7 h-7 text-[#F5B700] mx-auto" />
                        <div className="text-xs font-semibold text-[#6C7890]">
                          Skor Tertinggi
                        </div>
                        <div className="font-mono font-bold text-3xl text-[#14213D] tabular-nums">
                          {bestScore}
                        </div>
                        <div className="text-[11px] text-[#6C7890]">
                          Maksimal 90
                        </div>
                      </div>

                      <div className="text-center sm:border-l border-[#E2ECF8] sm:pl-4 space-y-1">
                        <Trophy className="w-7 h-7 text-[#0757C9] mx-auto" />
                        <div className="text-xs font-semibold text-[#6C7890]">
                          Rata-rata Skor
                        </div>
                        <div className="font-mono font-bold text-3xl text-[#14213D] tabular-nums">
                          {averageScore}
                        </div>
                        <div className="text-[11px] text-[#6C7890]">
                          {quizCount > 0
                            ? getPredicateFromScore(averageScore)
                            : 'Belum ada kuis'}
                        </div>
                      </div>

                      <div className="text-center sm:border-l border-[#E2ECF8] sm:pl-4 space-y-1">
                        <ClipboardCheck className="w-7 h-7 text-[#18A673] mx-auto" />
                        <div className="text-xs font-semibold text-[#6C7890]">
                          Jumlah Kuis
                        </div>
                        <div className="font-mono font-bold text-3xl text-[#14213D] tabular-nums">
                          {quizCount}
                        </div>
                        <div className="text-[11px] text-[#6C7890] tabular-nums">
                          {completedMaterialIds.length}/
                          {publishedMaterials.length} Materi
                        </div>
                      </div>
                    </div>

                    <AchievementBadgesRow achievements={achievements} />

                    <div className="rounded-[14px] bg-[#EAF4FF] px-4 py-3 text-center text-xs sm:text-sm font-semibold text-[#063B8F]">
                      {achievements.allMaterialsCompleted &&
                      achievements.perfectQuizAchieved
                        ? 'Luar biasa! Kedua lencana pencapaian utama sudah berhasil kamu raih!'
                        : 'Selesaikan semua materi atau raih nilai 100% pada kuis untuk membuka lencana pencapaian!'}
                    </div>
                  </div>
                </div>

                {/* Right Column: Papan Skor Peringkat + Hasil Terakhir */}
                <div className="lg:col-span-5 space-y-6">
                  {/* Papan Skor Peringkat */}
                  <div className="edu-card overflow-hidden">
                    <div className="bg-gradient-to-r from-[#063B8F] to-[#0757C9] text-white px-5 py-3 flex items-center justify-between">
                      <div className="flex items-center gap-2 font-display font-bold text-base">
                        <Trophy className="w-4 h-4 text-[#F5B700]" />
                        Papan Skor Peringkat
                      </div>
                      <button
                        type="button"
                        onClick={() => navigateTab('leaderboard')}
                        className="px-3 py-1 rounded-[10px] bg-white/15 hover:bg-white/25 text-xs font-bold cursor-pointer"
                      >
                        Lihat Semua →
                      </button>
                    </div>

                    <div className="p-4">
                      {leaderboard.length === 0 ? (
                        <p className="text-sm text-[#6C7890] py-6 text-center">
                          Belum ada data peringkat.
                        </p>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full text-left border-collapse text-xs sm:text-sm">
                            <thead>
                              <tr className="text-xs font-bold text-[#6C7890] border-b border-[#E2ECF8]">
                                <th className="py-2 pr-2">No</th>
                                <th className="py-2 pr-2">Nama Siswa</th>
                                <th className="py-2 pr-2">Kelas</th>
                                <th className="py-2 pr-2 text-right">Skor</th>
                                <th className="py-2 pl-3">Predikat</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#EEF3FA]">
                              {leaderboard.slice(0, 5).map((entry) => (
                                <tr
                                  key={entry.studentId}
                                  className={
                                    entry.rank === 1
                                      ? 'bg-[#FFF9E6]'
                                      : entry.studentId === session.studentId
                                        ? 'bg-[#EAF4FF]/65 font-semibold'
                                        : ''
                                  }
                                >
                                  <td className="py-2.5 pr-2 font-bold tabular-nums">
                                    {entry.rank === 1
                                      ? '🥇 1'
                                      : entry.rank === 2
                                        ? '🥈 2'
                                        : entry.rank === 3
                                          ? '🥉 3'
                                          : entry.rank}
                                  </td>
                                  <td className="py-2.5 pr-2 text-[#14213D] font-medium">
                                    {entry.name}
                                  </td>
                                  <td className="py-2.5 pr-2 text-[#6C7890]">
                                    {entry.className}
                                  </td>
                                  <td className="py-2.5 pr-2 text-right font-mono font-bold text-[#0757C9] tabular-nums">
                                    {entry.bestScore}
                                  </td>
                                  <td className="py-2.5 pl-3 text-xs font-semibold text-[#18A673]">
                                    {entry.predicate}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Hasil Terakhir */}
                  <div className="edu-card overflow-hidden">
                    <div className="bg-gradient-to-r from-[#063B8F] to-[#0757C9] text-white px-5 py-3 flex items-center justify-between">
                      <h3 className="font-display font-bold text-base">
                        Hasil Terakhir
                      </h3>
                      <button
                        type="button"
                        onClick={() => navigateTab('results')}
                        className="px-3 py-1 rounded-[10px] bg-white/15 hover:bg-white/25 text-xs font-bold cursor-pointer"
                      >
                        Lihat Detail →
                      </button>
                    </div>

                    <div className="p-5">
                      {lastResult ? (
                        <div className="space-y-4">
                          <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                              <div className="w-16 h-16 rounded-[18px] bg-[#FFF5D6] text-[#F5B700] flex flex-col items-center justify-center shrink-0">
                                <Trophy className="w-7 h-7" />
                                <span className="font-mono font-bold text-sm text-[#14213D] tabular-nums">
                                  {lastResult.score}
                                </span>
                              </div>
                              <div>
                                <div className="font-bold text-sm text-[#14213D]">
                                  {lastResult.quizTitle}
                                </div>
                                <div className="text-xs font-semibold text-[#18A673] mt-0.5">
                                  {getPredicateFromScore(
                                    lastResult.score,
                                    lastResult.totalQuestions * 18
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="space-y-1 text-xs font-semibold tabular-nums">
                              <div className="text-[#18A673]">
                                Benar : {lastResult.correctCount}
                              </div>
                              <div className="text-[#E52424]">
                                Salah : {lastResult.wrongCount}
                              </div>
                              <div className="text-[#0757C9]">
                                Maks : {lastResult.totalQuestions * 18}
                              </div>
                            </div>
                          </div>

                          <div className="rounded-[12px] bg-[#F6F9FD] px-3.5 py-2 text-xs text-[#6C7890] text-center">
                            Tanggal: {formatIndonesianDate(lastResult.createdAt)}
                          </div>
                        </div>
                      ) : (
                        <p className="text-sm text-[#6C7890] text-center py-3">
                          Belum ada hasil kuis. Yuk coba kerjakan kuis pertama!
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </section>
            </motion.div>
          )}

          {/* MATERI PENDIDIKAN PANCASILA (§13) */}
          {activeTab === 'materials' && (
            <motion.div
              key="tab-materials"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-6"
            >
              <AnimatePresence mode="wait">
                {selectedMaterial ? (
                (() => {
                  const parsed = parseMaterialContent(selectedMaterial.content);
                  const bookPage = resolveMaterialBookPage(selectedMaterial);
                  const currentIdx = publishedMaterials.findIndex(
                    (m) => m.id === selectedMaterial.id
                  );
                  const prevMat =
                    currentIdx > 0 ? publishedMaterials[currentIdx - 1] : null;
                  const nextMat =
                    currentIdx >= 0 && currentIdx < publishedMaterials.length - 1
                      ? publishedMaterials[currentIdx + 1]
                      : null;

                  const renderBlock = (block: MaterialBlock, bIdx: number) => {
                    if (block.type === 'subheading') {
                      return (
                        <h4
                          key={bIdx}
                          className="font-display font-bold text-base sm:text-lg text-[#063B8F] pt-2"
                        >
                          {block.text}
                        </h4>
                      );
                    }
                    if (block.type === 'paragraph') {
                      return (
                        <p
                          key={bIdx}
                          className="text-sm sm:text-[15px] text-[#14213D] leading-relaxed"
                        >
                          {block.text}
                        </p>
                      );
                    }
                    if (block.type === 'bullets') {
                      return (
                        <ul key={bIdx} className="space-y-2">
                          {block.items.map((item, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2.5 text-sm sm:text-[15px] text-[#14213D] leading-relaxed"
                            >
                              <span
                                aria-hidden="true"
                                className="w-1.5 h-1.5 rounded-full bg-[#0757C9] mt-2 shrink-0"
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      );
                    }
                    if (block.type === 'numbered') {
                      return (
                        <ol key={bIdx} className="space-y-2.5">
                          {block.items.map((item, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-3 text-sm sm:text-[15px] text-[#14213D] leading-relaxed"
                            >
                              <span className="w-6 h-6 rounded-[8px] bg-[#EAF4FF] text-[#063B8F] font-mono font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                                {item.num}
                              </span>
                              <span>{item.text}</span>
                            </li>
                          ))}
                        </ol>
                      );
                    }
                    return (
                      <blockquote
                        key={bIdx}
                        className="rounded-[14px] bg-[#FFF8E1] border border-[#F5B700]/45 px-4 py-3.5 text-sm sm:text-[15px] font-medium text-[#14213D] italic leading-relaxed"
                      >
                        {block.text}
                      </blockquote>
                    );
                  };

                  return (
                    <motion.div
                      key={`mat-detail-${selectedMaterial.id}`}
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                      transition={{ duration: 0.18 }}
                      className="space-y-6 max-w-4xl"
                    >
                      {/* Header Card */}
                      <div className="edu-card p-6 sm:p-8 space-y-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <button
                            type="button"
                            onClick={() => setSelectedMaterial(null)}
                            className="text-sm font-bold text-[#0757C9] hover:underline cursor-pointer whitespace-nowrap"
                          >
                            ← Kembali ke Daftar Materi
                          </button>
                          <div className="flex flex-wrap items-center gap-3">
                            <span className="text-xs font-semibold text-[#6C7890]">
                              {selectedMaterial.chapter}
                              <span aria-hidden="true"> · </span>
                              Hal. {bookPage} Buku PDF
                            </span>
                            <motion.button
                              type="button"
                              whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                              onClick={() => openBookAtPage(bookPage)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[12px] bg-[#EAF4FF] hover:bg-[#0757C9] text-[#063B8F] hover:text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                            >
                              <BookOpen className="w-3.5 h-3.5" />
                              Buka di Buku PDF (Hal. {bookPage})
                            </motion.button>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#14213D]">
                            {selectedMaterial.title}
                          </h2>
                          <p className="text-sm sm:text-base text-[#6C7890] leading-relaxed">
                            {selectedMaterial.description}
                          </p>
                        </div>

                        {selectedMaterial.imageUrl && (
                          <img
                            src={selectedMaterial.imageUrl}
                            alt={selectedMaterial.title}
                            referrerPolicy="no-referrer"
                            className="w-full max-h-80 object-cover rounded-[18px]"
                          />
                        )}

                        {parsed.introBlocks.length > 0 && (
                          <div className="rounded-[16px] bg-[#EAF4FF]/70 border border-[#0757C9]/15 p-5 space-y-2.5">
                            {parsed.introBlocks.map((b, i) => renderBlock(b, i))}
                          </div>
                        )}
                      </div>

                      {/* Structured Learning Sections */}
                      {parsed.sections.length > 0 ? (
                        <div className="space-y-4">
                          {parsed.sections.map((section, sIdx) => (
                            <motion.section
                              key={`${section.title}-${sIdx}`}
                              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.22, delay: Math.min(sIdx * 0.04, 0.2) }}
                              className="edu-card p-6 sm:p-7 space-y-4"
                            >
                              <div className="flex items-center gap-3 border-b border-[#EEF3FA] pb-3.5">
                                <span className="w-8 h-8 rounded-[10px] bg-[#0757C9] text-white font-mono font-bold text-sm flex items-center justify-center shrink-0 tabular-nums">
                                  {String(sIdx + 1).padStart(2, '0')}
                                </span>
                                <h3 className="font-display font-bold text-lg sm:text-xl text-[#14213D]">
                                  {section.title}
                                </h3>
                              </div>
                              <div className="space-y-3">
                                {section.blocks.map((block, bIdx) =>
                                  renderBlock(block, bIdx)
                                )}
                              </div>
                            </motion.section>
                          ))}
                        </div>
                      ) : (
                        <div className="edu-card p-6 whitespace-pre-line text-sm sm:text-base leading-relaxed text-[#14213D]">
                          {selectedMaterial.content}
                        </div>
                      )}

                      {/* Completion & Chapter Navigation Footer */}
                      <div className="edu-card p-5 sm:p-6 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2.5">
                          {completedMaterialIds.includes(selectedMaterial.id) ? (
                            <div className="inline-flex items-center gap-2 text-sm font-bold text-[#18A673]">
                              <CheckCircle2 className="w-5 h-5" />
                              Materi ini sudah kamu baca
                            </div>
                          ) : (
                            <motion.button
                              type="button"
                              whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                              onClick={() =>
                                handleMarkMaterialReadWithNotice(selectedMaterial.id)
                              }
                              className="inline-flex items-center gap-2 px-5 py-3 rounded-[16px] bg-[#18A673] text-white font-bold text-sm hover:bg-[#13875d] cursor-pointer whitespace-nowrap"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                              Tandai Sudah Dibaca
                            </motion.button>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                          {prevMat && (
                            <button
                              type="button"
                              onClick={() => setSelectedMaterial(prevMat)}
                              className="px-4 py-2.5 rounded-[14px] border border-[#D4E2F4] bg-white hover:bg-[#F6F9FD] text-[#14213D] font-semibold text-xs sm:text-sm cursor-pointer whitespace-nowrap"
                            >
                              ← Materi Sebelumnya
                            </button>
                          )}
                          {nextMat && (
                            <button
                              type="button"
                              onClick={() => setSelectedMaterial(nextMat)}
                              className="px-4 py-2.5 rounded-[14px] bg-[#EAF4FF] hover:bg-[#d8eaff] text-[#063B8F] font-bold text-xs sm:text-sm cursor-pointer whitespace-nowrap"
                            >
                              Materi Berikutnya →
                            </button>
                          )}
                          <motion.button
                            type="button"
                            whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                            onClick={() => navigateTab('quiz')}
                            className="inline-flex items-center gap-2 px-5 py-3 rounded-[16px] bg-[#0757C9] text-white font-bold text-sm hover:bg-[#063B8F] cursor-pointer whitespace-nowrap"
                          >
                            Lanjut Kerjakan Kuis
                            <ArrowRight className="w-4 h-4" />
                          </motion.button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })()
              ) : (
                <motion.div
                  key="mat-list"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.16 }}
                  className="space-y-6"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#14213D]">
                        Materi Pendidikan Pancasila
                      </h1>
                      <p className="text-sm text-[#6C7890] mt-1">
                        Ringkasan materi lengkap per bab dari Buku Siswa Pendidikan Pancasila Kelas V SD serta akses langsung ke buku PDF resmi.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openBookAtPage(1)}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-[16px] bg-[#0757C9] hover:bg-[#063B8F] text-white font-bold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <BookOpen className="w-4 h-4" />
                      Buka Buku Pancasila (192 Hal.)
                    </button>
                  </div>

                  {/* Direct Access Banner to Official Kemendikbud Textbook */}
                  <div className="rounded-[20px] bg-gradient-to-r from-[#063B8F] via-[#0757C9] to-[#217AE8] text-white p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-sm">
                    <div className="space-y-1">
                      <div className="text-xs font-bold text-[#F5B700]">
                        Sumber Belajar Resmi Kemendikbudristek RI
                      </div>
                      <h2 className="font-display font-bold text-lg sm:text-xl">
                        Buku Siswa Pendidikan Pancasila Kelas V (192 Halaman)
                      </h2>
                      <p className="text-xs sm:text-sm text-[#EAF4FF]/90">
                        Baca buku digital lengkap dengan komik pembelajaran, profil budaya 38 provinsi, kisah inspiratif, dan glosarium.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => openBookAtPage(1)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[14px] bg-[#F5B700] hover:bg-[#ffd247] text-[#14213D] font-bold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <BookOpen className="w-4 h-4" />
                        Baca Buku PDF Sekarang
                      </button>
                    </div>
                  </div>

                  {achievements.allMaterialsCompleted && (
                    <div className="rounded-[18px] bg-[#EAF9F3] border border-[#18A673]/35 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-[12px] bg-[#18A673] text-white flex items-center justify-center shrink-0">
                          <Award className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="font-display font-bold text-sm sm:text-base text-[#14213D]">
                            Lencana Penjelajah Materi Terbuka!
                          </div>
                          <p className="text-xs text-[#117A54]">
                            Selamat! Seluruh {achievements.totalPublishedCount} materi Pendidikan Pancasila telah kamu baca tuntas.
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigateTab('quiz')}
                        className="px-4 py-2 rounded-[12px] bg-[#18A673] hover:bg-[#13875d] text-white text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
                      >
                        Uji Pemahaman di Kuis →
                      </button>
                    </div>
                  )}

                  {publishedMaterials.length === 0 ? (
                    <div className="edu-card p-10 text-center">
                      <FileText className="w-12 h-12 text-[#6C7890]/50 mx-auto mb-3" />
                      <h2 className="font-display font-bold text-lg text-[#14213D]">
                        Belum ada materi tersedia.
                      </h2>
                      <p className="text-sm text-[#6C7890] mt-1">
                        Materi yang dipublikasikan guru akan muncul di sini.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {publishedMaterials.map((mat, mIdx) => {
                        const isRead = completedMaterialIds.includes(mat.id);
                        const parsed = parseMaterialContent(mat.content);
                        const bookPage = resolveMaterialBookPage(mat);
                        return (
                          <motion.div
                            key={mat.id}
                            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.22, delay: Math.min(mIdx * 0.05, 0.2) }}
                            whileHover={prefersReducedMotion ? undefined : { y: -4 }}
                            className="edu-card p-6 flex flex-col justify-between space-y-5 transition-shadow hover:shadow-md"
                          >
                            <div className="space-y-2.5">
                              <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                                <span className="text-[#0757C9] truncate">
                                  {mat.chapter}
                                  <span aria-hidden="true"> · </span>
                                  <span className="text-[#6C7890] tabular-nums">
                                    Hal. {bookPage} PDF
                                  </span>
                                  {parsed.sections.length > 0 && (
                                    <>
                                      <span aria-hidden="true"> · </span>
                                      <span className="text-[#6C7890] tabular-nums">
                                        {parsed.sections.length} Bagian
                                      </span>
                                    </>
                                  )}
                                </span>
                                <span
                                  className={
                                    isRead
                                      ? 'text-[#18A673] inline-flex items-center gap-1 shrink-0 whitespace-nowrap'
                                      : 'text-[#6C7890] shrink-0 whitespace-nowrap'
                                  }
                                >
                                  {isRead && (
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                  )}
                                  {isRead ? 'Sudah Dibaca' : 'Belum Dibaca'}
                                </span>
                              </div>
                              <h2 className="font-display font-bold text-xl text-[#14213D]">
                                {mat.title}
                              </h2>
                              <p className="text-sm text-[#6C7890] leading-relaxed">
                                {mat.description}
                              </p>
                            </div>

                            <div className="flex items-center gap-2.5 pt-1">
                              <motion.button
                                type="button"
                                whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                                onClick={() => setSelectedMaterial(mat)}
                                className="flex-1 py-3 px-4 rounded-[14px] bg-[#EAF4FF] hover:bg-[#0757C9] text-[#063B8F] hover:text-white font-bold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                              >
                                Pelajari Materi
                                <ArrowRight className="w-4 h-4" />
                              </motion.button>
                              <motion.button
                                type="button"
                                whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                                onClick={() => openBookAtPage(bookPage)}
                                className="py-3 px-3.5 rounded-[14px] border border-[#D4E2F4] bg-white hover:bg-[#F6F9FD] text-[#063B8F] font-bold text-xs sm:text-sm transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                                title={`Buka Buku PDF di Halaman ${bookPage}`}
                              >
                                <BookOpen className="w-4 h-4" />
                                Hal. {bookPage}
                              </motion.button>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  )}
                </motion.div>
              )}
              </AnimatePresence>
            </motion.div>
          )}

          {/* MEMBACA BUKU (§14) */}
          {activeTab === 'book' && (
            <motion.div
              key="tab-book"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              <PdfBookReader
                books={books}
                progress={readingProgress}
                onSavePage={onSaveBookPage}
                initialPage={bookJumpPage}
              />
            </motion.div>
          )}

          {/* KUIS INTERAKTIF (§9, §10, §11) */}
          {activeTab === 'quiz' && (
            <motion.div
              key="tab-quiz"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              <QuizRunner
                quizzes={quizzes}
                questions={questions}
                studentName={session.name}
                onSubmitAttempt={handleSubmitQuizWithNotice}
                onNavigate={(t) => navigateTab(t)}
              />
            </motion.div>
          )}

          {/* HASIL SAYA (§12) */}
          {activeTab === 'results' && (
            <motion.div
              key="tab-results"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-6"
            >
              <div>
                <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#14213D]">
                  Hasil Saya
                </h1>
                <p className="text-sm text-[#6C7890] mt-1">
                  Seluruh riwayat pengerjaan kuis milik {session.name}, diurutkan
                  dari yang terbaru.
                </p>
              </div>

              {achievements.perfectQuizAchieved && (
                <div className="rounded-[18px] bg-gradient-to-r from-[#FFF9E6] to-[#FFF2C2] border border-[#F5B700]/50 px-5 py-4 flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-[12px] bg-[#F59E0B] text-white flex items-center justify-center shrink-0">
                    <Trophy className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-display font-bold text-sm sm:text-base text-[#14213D]">
                      Lencana Juara Nilai Sempurna ({achievements.perfectQuizCount}x Skor 100%)
                    </div>
                    <p className="text-xs text-[#9A5B00]">
                      Keren! Kamu pernah menjawab benar seluruh soal pada pengerjaan kuis.
                    </p>
                  </div>
                </div>
              )}

              {myResults.length === 0 ? (
                <div className="edu-card p-10 text-center space-y-4">
                  <History className="w-12 h-12 text-[#6C7890]/50 mx-auto" />
                  <div>
                    <h2 className="font-display font-bold text-lg text-[#14213D]">
                      Belum ada hasil kuis.
                    </h2>
                    <p className="text-sm text-[#6C7890] mt-1">
                      Kerjakan Kuis Pendidikan Pancasila Kelas V untuk melihat
                      skormu di sini.
                    </p>
                  </div>
                  <motion.button
                    type="button"
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                    onClick={() => navigateTab('quiz')}
                    className="px-5 py-3 rounded-[16px] bg-[#0757C9] text-white font-bold text-sm hover:bg-[#063B8F] cursor-pointer"
                  >
                    Mulai Kuis Sekarang
                  </motion.button>
                </div>
              ) : (
                <div className="edu-card overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-[#F6F9FD] text-xs font-bold text-[#6C7890] border-b border-[#E2ECF8]">
                          <th className="py-3.5 px-5">Tanggal</th>
                          <th className="py-3.5 px-5">Kuis</th>
                          <th className="py-3.5 px-5 text-right">Benar</th>
                          <th className="py-3.5 px-5 text-right">Salah</th>
                          <th className="py-3.5 px-5 text-right">Skor</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EEF3FA] text-sm">
                        {myResults.map((res, rIdx) => (
                          <motion.tr
                            key={res.id}
                            initial={prefersReducedMotion ? false : { opacity: 0, x: -6 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.18, delay: Math.min(rIdx * 0.03, 0.18) }}
                            className="hover:bg-[#F6F9FD]"
                          >
                            <td className="py-3.5 px-5 text-[#6C7890] whitespace-nowrap">
                              {formatIndonesianDate(res.createdAt)}
                            </td>
                            <td className="py-3.5 px-5 font-semibold text-[#14213D]">
                              {res.quizTitle}
                            </td>
                            <td className="py-3.5 px-5 text-right font-bold text-[#18A673] tabular-nums">
                              {res.correctCount}
                            </td>
                            <td className="py-3.5 px-5 text-right font-bold text-[#E52424] tabular-nums">
                              {res.wrongCount}
                            </td>
                            <td className="py-3.5 px-5 text-right font-mono font-bold text-[#0757C9] tabular-nums">
                              {res.score} / {res.totalQuestions * 18}
                            </td>
                          </motion.tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* PAPAN PERINGKAT (§8) */}
          {activeTab === 'leaderboard' && (
            <motion.div
              key="tab-leaderboard"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              <LeaderboardView
                entries={leaderboard}
                currentStudentId={session.studentId}
              />
            </motion.div>
          )}

          {/* REFLEKSI SISWA (§22) */}
          {activeTab === 'reflection' && (
            <motion.div
              key="tab-reflection"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
            >
              <div className="lg:col-span-5 edu-card p-6 sm:p-7 space-y-5">
                <div>
                  <h1 className="font-display font-bold text-2xl text-[#14213D]">
                    Refleksi Belajar
                  </h1>
                  <p className="text-sm text-[#6C7890] mt-1">
                    Apa yang kamu pelajari hari ini? Bagikan pemahaman dan
                    kesanmu kepada guru.
                  </p>
                </div>

                {reflectionError && (
                  <div className="rounded-[14px] bg-[#FEECEC] px-4 py-3 text-xs text-[#A81818]">
                    {reflectionError}
                  </div>
                )}

                <form onSubmit={handleReflectionSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="ref-topic"
                      className="block text-sm font-semibold text-[#14213D] mb-1.5"
                    >
                      Topik Pembelajaran
                    </label>
                    <select
                      id="ref-topic"
                      value={reflectionTopic}
                      onChange={(e) => setReflectionTopic(e.target.value)}
                      className="w-full px-4 py-3 rounded-[14px] border border-[#D4E2F4] bg-[#F6F9FD] text-sm font-medium text-[#14213D]"
                    >
                      <option value="Nilai Pancasila & Pengamalan">
                        Bab 1: Nilai Pancasila & Pengamalan
                      </option>
                      <option value="Norma, Hak, dan Kewajiban">
                        Bab 2: Norma, Hak, dan Kewajiban
                      </option>
                      <option value="Keragaman & Bhinneka Tunggal Ika">
                        Bab 3: Keragaman & Bhinneka Tunggal Ika
                      </option>
                      <option value="Menjaga Keutuhan NKRI">
                        Bab 4: Menjaga Keutuhan NKRI
                      </option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="ref-content"
                      className="block text-sm font-semibold text-[#14213D] mb-1.5"
                    >
                      Apa yang kamu pelajari hari ini?
                    </label>
                    <textarea
                      id="ref-content"
                      rows={5}
                      required
                      maxLength={2000}
                      value={reflectionText}
                      onChange={(e) => setReflectionText(e.target.value)}
                      placeholder="Contoh: Hari ini saya belajar pentingnya menghargai pendapat teman saat bermusyawarah memilih ketua kelas..."
                      className="w-full px-4 py-3 rounded-[14px] border border-[#D4E2F4] bg-[#F6F9FD] text-sm text-[#14213D] focus:outline-none focus:ring-2 focus:ring-[#0757C9]"
                    />
                  </div>

                  <motion.button
                    type="submit"
                    disabled={savingReflection}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                    className="w-full py-3.5 px-5 rounded-[16px] bg-[#0757C9] hover:bg-[#063B8F] text-white font-bold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    {savingReflection ? 'Mengirim...' : 'Kirim Refleksi'}
                  </motion.button>
                </form>
              </div>

              <div className="lg:col-span-7 edu-card p-6 sm:p-7 space-y-4">
                <h2 className="font-display font-bold text-lg text-[#14213D]">
                  Catatan Refleksi Kamu ({myReflections.length})
                </h2>

                {myReflections.length === 0 ? (
                  <div className="py-10 text-center text-sm text-[#6C7890]">
                    Kamu belum mengirim refleksi belajar. Yuk tulis catatan
                    refleksi pertamamu!
                  </div>
                ) : (
                  <div className="space-y-3">
                    {myReflections.map((refItem, refIdx) => (
                      <motion.div
                        key={refItem.id}
                        initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2, delay: Math.min(refIdx * 0.04, 0.2) }}
                        className="rounded-[16px] bg-[#F6F9FD] border border-[#E2ECF8] p-4 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-bold text-[#0757C9]">
                            {refItem.topic}
                          </span>
                          <span className="text-[#6C7890]">
                            {formatIndonesianDate(refItem.createdAt)}
                          </span>
                        </div>
                        <p className="text-sm text-[#14213D] leading-relaxed">
                          {refItem.content}
                        </p>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
          </AnimatePresence>
        </main>
      </div>

      {/* Mobile Bottom Navigation (5 Core Tabs, <= 15% viewport height) */}
      <nav
        aria-label="Navigasi Cepat HP"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-[#E2ECF8] flex items-center justify-around h-16 px-1"
      >
        {[
          { id: 'dashboard' as StudentTab, label: 'Beranda', icon: Home },
          { id: 'materials' as StudentTab, label: 'Materi', icon: FileText },
          { id: 'book' as StudentTab, label: 'Buku', icon: BookOpen },
          { id: 'quiz' as StudentTab, label: 'Kuis', icon: Gamepad2 },
          { id: 'leaderboard' as StudentTab, label: 'Ranking', icon: Trophy },
        ].map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigateTab(item.id)}
              className={`flex flex-col items-center justify-center min-w-[56px] min-h-[44px] rounded-[12px] text-[11px] font-semibold ${
                active ? 'text-[#0757C9]' : 'text-[#6C7890]'
              }`}
            >
              <Icon className="w-5 h-5 mb-0.5" />
              {item.label}
            </button>
          );
        })}
      </nav>

      <AchievementToast
        notice={achievementNotice}
        onDismiss={() => setAchievementNotice(null)}
      />
    </div>
  );
};
