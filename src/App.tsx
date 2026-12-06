import { useEffect, useState } from 'react';
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from 'motion/react';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured, testConnection } from './lib/firebase';
import {
  connectStudentWithGoogle,
  ensureStudentFirebaseAuth,
  fetchTeacherProfile,
  getStoredStudentSession,
  logoutStudent,
  logoutTeacher,
  saveQuizAttempt,
  saveReadingProgressState,
  saveStudentReflection,
  seedInitialCurriculumIfEmpty,
  subscribeBooks,
  subscribeMaterials,
  subscribeMyStudentProfile,
  subscribeQuestions,
  subscribeQuizzes,
  subscribeReadingProgress,
  subscribeReflections,
  subscribeResults,
  subscribeStudents,
  upgradeStudentSessionToFirebase,
  type StudentSession,
} from './services/eduService';
import type {
  Book,
  Material,
  Question,
  Quiz,
  QuizResult,
  ReadingProgress,
  Reflection,
  Student,
} from './types/edu';
import type { ScoredAttempt } from './utils/quizLogic';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LandingPage } from './components/LandingPage';
import { StudentLoginPage, TeacherLoginPage } from './components/AuthPages';
import { StudentPortal } from './components/StudentPortal';
import { TeacherPortal } from './components/TeacherPortal';
import { ToastBanner, type ToastMessage } from './components/ToastBanner';
import { SEED_BOOK, SEED_MATERIALS, SEED_QUESTIONS, SEED_QUIZ } from './data/seedData';

type AppRoute =
  | 'landing'
  | 'student-login'
  | 'student-portal'
  | 'teacher-login'
  | 'teacher-portal';

function MainApp() {
  const prefersReducedMotion = useReducedMotion();
  const [route, setRoute] = useState<AppRoute>(() => {
    const stored = getStoredStudentSession();
    return stored ? 'student-portal' : 'landing';
  });
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUid, setFirebaseUid] = useState<string | null>(null);
  const [teacherUser, setTeacherUser] = useState<FirebaseUser | null>(null);
  const [pendingTeacherUser, setPendingTeacherUser] = useState<FirebaseUser | null>(null);
  const [teacherDisplayName, setTeacherDisplayName] = useState('Guru Kelas V');
  const [studentSession, setStudentSession] = useState<StudentSession | null>(
    () => getStoredStudentSession()
  );
  const [myStudentProfile, setMyStudentProfile] = useState<Student | null>(null);

  const [students, setStudents] = useState<Student[]>([]);
  const [materials, setMaterials] = useState<Material[]>(SEED_MATERIALS);
  const [books, setBooks] = useState<Book[]>([SEED_BOOK]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([SEED_QUIZ]);
  const [questions, setQuestions] = useState<Question[]>(SEED_QUESTIONS);
  const [results, setResults] = useState<QuizResult[]>([]);
  const [reflections, setReflections] = useState<Reflection[]>([]);
  const [readingProgress, setReadingProgress] = useState<ReadingProgress | null>(
    null
  );
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = (type: ToastMessage['type'], text: string) => {
    setToast({ type, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  };

  // Scroll ke atas saat berpindah halaman utama
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [route]);

  // Uji koneksi awal ke Firestore
  useEffect(() => {
    testConnection();
  }, []);

  // Pantau status Firebase Auth untuk guru/admin dan siswa
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUid(user?.uid || null);
      if (user && !user.isAnonymous) {
        try {
          const isBootstrapAdmin =
            user.email?.toLowerCase() === 'rdwanwannn@gmail.com' &&
            user.emailVerified;
          const profile = await fetchTeacherProfile(user.uid).catch(() => null);
          if (isBootstrapAdmin || profile?.role === 'teacher') {
            setTeacherUser(user);
            setPendingTeacherUser(null);
            setTeacherDisplayName(
              profile?.name ||
                user.displayName ||
                user.email?.split('@')[0] ||
                'Guru Pendidikan Pancasila'
            );
            await seedInitialCurriculumIfEmpty(user.uid).catch(() => undefined);
          } else {
            setTeacherUser(null);
            setPendingTeacherUser(user);
          }
        } catch {
          setTeacherUser(null);
          setPendingTeacherUser(user);
        }
      } else {
        setTeacherUser(null);
        setPendingTeacherUser(null);
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  // Pantau aktivasi realtime untuk guru baru yang menunggu persetujuan Admin atau klaim kode
  useEffect(() => {
    if (!pendingTeacherUser) return;
    return onSnapshot(
      doc(db, 'users', pendingTeacherUser.uid),
      async (snap) => {
        if (!snap.exists()) return;
        const d = snap.data();
        if (d.role === 'teacher') {
          setTeacherUser(pendingTeacherUser);
          setTeacherDisplayName(
            String(
              d.name ||
                pendingTeacherUser.displayName ||
                pendingTeacherUser.email?.split('@')[0] ||
                'Guru Pendidikan Pancasila'
            )
          );
          setPendingTeacherUser(null);
          await seedInitialCurriculumIfEmpty(pendingTeacherUser.uid).catch(() => undefined);
          setRoute((prev) =>
            prev === 'teacher-login' || prev === 'teacher-portal'
              ? 'teacher-portal'
              : prev
          );
          showToast('success', 'Akses guru Anda sudah aktif!');
        }
      },
      () => undefined
    );
  }, [pendingTeacherUser?.uid]);

  // Pastikan sesi siswa otomatis tersinkronisasi ke Firestore bila Anonymous Auth aktif
  useEffect(() => {
    if (!authReady || !studentSession) return;
    if (studentSession.mode === 'local-fallback') {
      upgradeStudentSessionToFirebase(studentSession)
        .then((upgraded) => {
          setStudentSession(upgraded);
          showToast('success', 'Akun siswa berhasil tersinkronisasi ke database online!');
        })
        .catch(() => undefined);
    } else if (!auth.currentUser || !studentSession.studentCode) {
      ensureStudentFirebaseAuth(studentSession)
        .then((refreshed) => {
          setStudentSession(refreshed);
        })
        .catch(() => undefined);
    }
  }, [authReady, studentSession?.studentId, studentSession?.mode, studentSession?.studentCode]);

  const isTeacherActive = route === 'teacher-portal' && Boolean(teacherUser);

  // Langganan data realtime Firestore (hanya setelah pengguna terautentikasi)
  useEffect(() => {
    if (!isFirebaseConfigured || !authReady) return;
    if (!firebaseUid && !teacherUser) return;

    const activeStudentUid = studentSession?.authUid || firebaseUid || null;
    const unsubs = [
      subscribeMaterials(isTeacherActive, setMaterials),
      subscribeBooks(isTeacherActive, setBooks),
      subscribeQuizzes(isTeacherActive, setQuizzes),
      subscribeQuestions(isTeacherActive, setQuestions),
      subscribeStudents(isTeacherActive, setStudents),
      subscribeResults(isTeacherActive, activeStudentUid, setResults),
      subscribeReflections(isTeacherActive, activeStudentUid, setReflections),
    ];

    return () => {
      unsubs.forEach((u) => u());
    };
  }, [authReady, firebaseUid, teacherUser, isTeacherActive, studentSession?.authUid]);

  // Langganan profil siswa aktif (untuk kode siswa unik & statistik lintas perangkat)
  useEffect(() => {
    if (!authReady || !studentSession || !firebaseUid) {
      setMyStudentProfile(null);
      return;
    }
    return subscribeMyStudentProfile(
      studentSession.studentId,
      studentSession.mode,
      (profile) => {
        setMyStudentProfile(profile);
        if (profile?.studentCode && profile.studentCode !== studentSession.studentCode) {
          setStudentSession((prev) =>
            prev ? { ...prev, studentCode: profile.studentCode } : prev
          );
        }
      }
    );
  }, [authReady, firebaseUid, studentSession?.studentId, studentSession?.mode]);

  // Langganan progres membaca siswa aktif
  useEffect(() => {
    if (!studentSession) {
      setReadingProgress(null);
      return;
    }
    return subscribeReadingProgress(
      studentSession.studentId,
      studentSession.mode,
      setReadingProgress
    );
  }, [studentSession?.studentId, studentSession?.mode, firebaseUid]);

  if (!isFirebaseConfigured) {
    return (
      <div className="min-h-screen bg-[#F6F9FD] flex items-center justify-center p-6">
        <div className="edu-card max-w-lg w-full p-8 space-y-4">
          <h1 className="font-display font-bold text-2xl text-[#063B8F]">
            Konfigurasi Firebase Diperlukan
          </h1>
          <p className="text-sm text-[#6C7890] leading-relaxed">
            File <code className="font-mono text-[#14213D]">firebase-applet-config.json</code>{' '}
            belum berisi konfigurasi proyek Firebase yang aktif. Silakan lengkapi
            konfigurasi Firebase Anda untuk mengaktifkan Firestore dan
            Authentication.
          </p>
        </div>
      </div>
    );
  }

  const handleStudentLoginSuccess = (session: StudentSession) => {
    setStudentSession(session);
    setRoute('student-portal');
    if (session.mode === 'local-fallback') {
      showToast(
        'info',
        `Selamat datang, ${session.name}! Saat ini berjalan di mode lokal perangkat ini.`
      );
    } else {
      showToast('success', `Selamat datang, ${session.name}!`);
    }
  };

  const handleRetryStudentSync = async () => {
    if (!studentSession) return;
    try {
      const upgraded = await upgradeStudentSessionToFirebase(studentSession);
      setStudentSession(upgraded);
      showToast('success', 'Berhasil tersinkronisasi ke database online!');
    } catch {
      showToast(
        'error',
        'Login Anonymous belum aktif di Firebase Console. Aktifkan Anonymous Auth atau gunakan Sinkronkan via Google.'
      );
    }
  };

  const handleConnectStudentGoogle = async () => {
    if (!studentSession) return;
    try {
      const upgraded = await connectStudentWithGoogle(studentSession);
      setStudentSession(upgraded);
      showToast(
        'success',
        'Sinkronisasi via Google berhasil! Datamu kini tersimpan di server dan terlihat oleh guru.'
      );
    } catch (err) {
      showToast(
        'error',
        err instanceof Error
          ? err.message
          : 'Gagal menghubungkan akun Google siswa.'
      );
    }
  };

  const handleStudentLogout = async () => {
    await logoutStudent();
    setStudentSession(null);
    setMyStudentProfile(null);
    setStudents([]);
    setResults([]);
    setReflections([]);
    setRoute('landing');
    showToast('info', 'Kamu telah keluar dari sesi siswa.');
  };

  const handleTeacherLoginSuccess = async () => {
    const active = auth.currentUser;
    if (active && !active.isAnonymous) {
      const profile = await fetchTeacherProfile(active.uid).catch(() => null);
      const isBootstrapAdmin =
        active.email?.toLowerCase() === 'rdwanwannn@gmail.com' &&
        active.emailVerified;
      if (isBootstrapAdmin || profile?.role === 'teacher') {
        setTeacherUser(active);
        setPendingTeacherUser(null);
        setTeacherDisplayName(
          profile?.name ||
            active.displayName ||
            active.email?.split('@')[0] ||
            'Guru Pendidikan Pancasila'
        );
      }
    }
    setRoute('teacher-portal');
    showToast('success', 'Berhasil masuk ke Dashboard Guru.');
  };

  const handleTeacherLogout = async () => {
    await logoutTeacher();
    setTeacherUser(null);
    setPendingTeacherUser(null);
    setRoute('landing');
    showToast('info', 'Anda telah keluar dari Panel Guru.');
  };

  const handleSubmitQuiz = async (quiz: Quiz, scored: ScoredAttempt) => {
    if (!studentSession) throw new Error('Sesi siswa tidak ditemukan.');
    const currentStudent = students.find((s) => s.id === studentSession.studentId);
    try {
      const saved = await saveQuizAttempt(studentSession, currentStudent, quiz, {
        score: scored.score,
        correctCount: scored.correctCount,
        wrongCount: scored.wrongCount,
        totalQuestions: scored.totalQuestions,
        percentage: scored.percentage,
        answers: scored.answers,
      });
      setResults((prev) => [saved, ...prev.filter((p) => p.id !== saved.id)]);
      showToast('success', `Hasil kuis tersimpan! Skor kamu: ${scored.score} / ${scored.maxScore}`);
      return saved;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal menyimpan hasil kuis.';
      showToast('error', msg);
      throw err;
    }
  };

  const handleMarkMaterialRead = async (materialId: string) => {
    if (!studentSession) return;
    const prevIds = readingProgress?.completedMaterialIds || [];
    if (prevIds.includes(materialId)) return;
    const nextIds = [...prevIds, materialId];
    const activeBook = books.find((b) => b.isActive) || books[0] || SEED_BOOK;
    const updated = await saveReadingProgressState(studentSession, {
      bookId: readingProgress?.bookId || activeBook.id,
      lastPage: readingProgress?.lastPage || 1,
      totalPages: readingProgress?.totalPages || activeBook.totalPages,
      completedMaterialIds: nextIds,
    });
    setReadingProgress(updated);
    showToast('success', 'Materi ditandai sudah dibaca.');
  };

  const handleSaveBookPage = (
    bookId: string,
    page: number,
    totalPages: number
  ) => {
    if (!studentSession) return;
    saveReadingProgressState(studentSession, {
      bookId,
      lastPage: page,
      totalPages,
      completedMaterialIds: readingProgress?.completedMaterialIds || [],
    })
      .then(setReadingProgress)
      .catch(() => undefined);
  };

  const handleSubmitReflection = async (topic: string, content: string) => {
    if (!studentSession) return;
    const saved = await saveStudentReflection(studentSession, topic, content);
    setReflections((prev) => [saved, ...prev.filter((r) => r.id !== saved.id)]);
    showToast('success', 'Refleksi belajarmu berhasil dikirim ke guru.');
  };

  const routeTransition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.18, ease: [0.16, 1, 0.3, 1] as const };

  return (
    <>
      <AnimatePresence mode="wait">
        {route === 'landing' && (
          <motion.div
            key="route-landing"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
            transition={routeTransition}
          >
            <LandingPage
              onStartStudent={() => setRoute('student-login')}
              onOpenTeacherLogin={() =>
                setRoute(teacherUser ? 'teacher-portal' : 'teacher-login')
              }
            />
          </motion.div>
        )}

        {route === 'student-login' && (
          <motion.div
            key="route-student-login"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
            transition={routeTransition}
          >
            <StudentLoginPage
              onSuccess={handleStudentLoginSuccess}
              onBack={() => setRoute('landing')}
            />
          </motion.div>
        )}

        {route === 'student-portal' && studentSession && (
          <motion.div
            key="route-student-portal"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
            transition={routeTransition}
          >
            <StudentPortal
              session={studentSession}
              myProfile={myStudentProfile}
              students={
                myStudentProfile
                  ? [
                      myStudentProfile,
                      ...students.filter((s) => s.id !== myStudentProfile.id),
                    ]
                  : students
              }
              materials={materials}
              books={books}
              quizzes={quizzes}
              questions={questions}
              results={results}
              reflections={reflections}
              readingProgress={readingProgress}
              onSubmitQuiz={handleSubmitQuiz}
              onMarkMaterialRead={handleMarkMaterialRead}
              onSaveBookPage={handleSaveBookPage}
              onSubmitReflection={handleSubmitReflection}
              onRetrySync={handleRetryStudentSync}
              onConnectGoogle={handleConnectStudentGoogle}
              onLogout={handleStudentLogout}
            />
          </motion.div>
        )}

        {route === 'teacher-login' && (
          <motion.div
            key="route-teacher-login"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
            transition={routeTransition}
          >
            <TeacherLoginPage
              pendingUser={pendingTeacherUser}
              onSuccess={handleTeacherLoginSuccess}
              onPendingSignOut={handleTeacherLogout}
              onBack={() => setRoute('landing')}
            />
          </motion.div>
        )}

        {route === 'teacher-portal' && teacherUser && (
          <motion.div
            key="route-teacher-portal"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
            transition={routeTransition}
          >
            <TeacherPortal
              teacherName={teacherDisplayName}
              teacherEmail={teacherUser.email || ''}
              teacherUid={teacherUser.uid}
              students={students}
              materials={materials}
              books={books}
              quizzes={quizzes}
              questions={questions}
              results={results}
              reflections={reflections}
              onNotify={showToast}
              onLogout={handleTeacherLogout}
            />
          </motion.div>
        )}

        {route === 'teacher-portal' && !teacherUser && (
          <motion.div
            key="route-teacher-portal-login"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
            transition={routeTransition}
          >
            <TeacherLoginPage
              pendingUser={pendingTeacherUser}
              onSuccess={handleTeacherLoginSuccess}
              onPendingSignOut={handleTeacherLogout}
              onBack={() => setRoute('landing')}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <MainApp />
      </MotionConfig>
    </ErrorBoundary>
  );
}
