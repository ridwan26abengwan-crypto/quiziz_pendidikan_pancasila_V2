import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { User as FirebaseUser } from 'firebase/auth';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  Eye,
  EyeOff,
  Gamepad2,
  Home,
  KeyRound,
  Lock,
  LogIn,
  LogOut,
  Mail,
  ShieldCheck,
  Star,
  Trophy,
  User,
} from 'lucide-react';
import {
  activateTeacherWithInviteCode,
  DuplicateStudentError,
  loginStudentByCode,
  loginStudentByName,
  loginTeacherWithEmail,
  loginTeacherWithGoogle,
  registerTeacherWithEmail,
  submitTeacherAccessRequest,
  subscribeMyTeacherRequest,
  type StudentSession,
} from '../services/eduService';
import type { TeacherRequest } from '../types/edu';
import { FIREBASE_CONFIG_SUMMARY } from '../lib/firebase';
import { IndonesiaFlagMark, PancasilaCrestIcon } from './BrandEmblem';
import { LoginGuideBanner } from './LoginGuideBanner';

interface StudentLoginProps {
  onSuccess: (session: StudentSession) => void;
  onBack: () => void;
}

export const StudentLoginPage: React.FC<StudentLoginProps> = ({
  onSuccess,
  onBack,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [loginTab, setLoginTab] = useState<'name' | 'code'>('name');
  const [name, setName] = useState('');
  const [className, setClassName] = useState('V');
  const [studentCodeInput, setStudentCodeInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [duplicatePrompt, setDuplicatePrompt] = useState(false);

  const handleSubmitName = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = name.trim();
    if (cleaned.length < 2) {
      setError('Masukkan nama lengkap minimal 2 huruf.');
      setDuplicatePrompt(false);
      return;
    }
    setError('');
    setDuplicatePrompt(false);
    setLoading(true);
    try {
      const session = await loginStudentByName(cleaned, className);
      onSuccess(session);
    } catch (err) {
      if (err instanceof DuplicateStudentError) {
        setDuplicatePrompt(true);
        setError(err.message);
      } else {
        setError(
          err instanceof Error ? err.message : 'Gagal masuk ke pembelajaran.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const raw = studentCodeInput.trim();
    if (!raw) {
      setError('Masukkan Kode Siswa Unik Anda (contoh: EP-7M4K2P).');
      return;
    }
    setError('');
    setDuplicatePrompt(false);
    setLoading(true);
    try {
      const session = await loginStudentByCode(raw);
      onSuccess(session);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Gagal menghubungkan Kode Siswa Unik.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-gradient-to-br from-[#063B8F] via-[#0757C9] to-[#1D7CF2] relative overflow-x-hidden">
      <LoginGuideBanner audience="student" />
      {/* Main Centered 2-Column Portal Layout */}
      <div className="relative z-10 flex-1 flex items-center justify-center max-w-[1180px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 lg:py-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center w-full">
          {/* Desktop Framed Illustration Card (exact 9:10 aspect for left 60.5% artwork, zero clipping) */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
            className="hidden lg:flex lg:col-span-7 justify-center"
          >
            <motion.div
              whileHover={prefersReducedMotion ? undefined : { y: -4 }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              className="w-full max-w-[530px] rounded-[26px] bg-white/95 p-2.5 shadow-2xl"
            >
              <div className="aspect-[9/10] w-full overflow-hidden rounded-[18px] bg-[#EAF4FF]">
                <img
                  src="/assets/aistudio/Portal_EduPancasila_Ceria_f1838172.png"
                  alt="Ilustrasi Portal EduPancasila Quiz Siswa Kelas V"
                  className="w-[165%] max-w-none h-full object-cover object-left"
                />
              </div>
            </motion.div>
          </motion.div>

          {/* Mobile Banner + Right Interactive Portal Siswa Card */}
          <div className="lg:col-span-5 flex flex-col items-center">
            {/* Mobile Scenic Illustration Header */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28 }}
              className="lg:hidden w-full max-w-[430px] mb-5 rounded-[22px] overflow-hidden shadow-xl bg-white p-2"
            >
              <div className="aspect-[9/10] w-full overflow-hidden rounded-[16px] bg-[#EAF4FF]">
                <img
                  src="/assets/aistudio/Portal_EduPancasila_Ceria_f1838172.png"
                  alt="EduPancasila Quiz Portal Siswa Ceria"
                  className="w-[165%] max-w-none h-full object-cover object-left"
                />
              </div>
            </motion.div>

            {/* White Portal Siswa Card */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-[430px] rounded-[24px] bg-white shadow-2xl border border-[#DCE8FA] p-6 sm:p-7"
            >
              {/* Circular Emblem Inside Card Top */}
              <div className="flex flex-col items-center text-center mb-4">
                <motion.div
                  whileHover={prefersReducedMotion ? undefined : { scale: 1.07, rotate: [-2, 2, 0] }}
                  transition={{ duration: 0.28 }}
                  className="w-16 h-16 rounded-full bg-gradient-to-b from-[#EAF4FF] to-white border border-[#DCE8FA] shadow-xs flex items-center justify-center"
                >
                  <PancasilaCrestIcon className="w-10 h-10" />
                </motion.div>
                <h1 className="font-display font-bold text-3xl text-[#063B8F] mt-2.5">
                  Portal Siswa
                </h1>
                <p className="text-sm font-semibold text-[#6C7890] mt-0.5">
                  {loginTab === 'name'
                    ? 'Masuk dengan nama lengkapmu'
                    : 'Hubungkan profil dari perangkat lain'}
                </p>
              </div>

              {/* Segmented Tab Switch with Sliding Spring Pill */}
              <div
                role="tablist"
                aria-label="Metode Masuk Siswa"
                className="grid grid-cols-2 gap-1.5 p-1 rounded-[14px] bg-[#EAF2FE] mb-4"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={loginTab === 'name'}
                  onClick={() => {
                    setLoginTab('name');
                    setError('');
                    setDuplicatePrompt(false);
                  }}
                  className={`relative py-2 px-3 rounded-[10px] text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    loginTab === 'name'
                      ? 'text-white'
                      : 'text-[#063B8F] hover:bg-white/60'
                  }`}
                >
                  {loginTab === 'name' && (
                    <motion.span
                      layoutId="student-login-tab-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                      className="absolute inset-0 rounded-[10px] bg-[#0757C9] shadow-xs"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5" />
                    Siswa Baru
                  </span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={loginTab === 'code'}
                  onClick={() => {
                    setLoginTab('code');
                    setError('');
                    setDuplicatePrompt(false);
                  }}
                  className={`relative py-2 px-3 rounded-[10px] text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    loginTab === 'code'
                      ? 'text-white'
                      : 'text-[#063B8F] hover:bg-white/60'
                  }`}
                >
                  {loginTab === 'code' && (
                    <motion.span
                      layoutId="student-login-tab-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                      className="absolute inset-0 rounded-[10px] bg-[#0757C9] shadow-xs"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5" />
                    Masuk Pakai Kode
                  </span>
                </button>
              </div>

            {/* Info Box */}
            <div className="rounded-[16px] bg-[#E5F0FF] p-3.5 mb-4 flex items-center gap-3 text-xs sm:text-sm text-[#063B8F] font-medium">
              <div className="w-9 h-9 rounded-full bg-[#0757C9]/10 text-[#0757C9] flex items-center justify-center shrink-0">
                {loginTab === 'name' ? (
                  <User className="w-5 h-5" />
                ) : (
                  <KeyRound className="w-5 h-5" />
                )}
              </div>
              <span>
                {loginTab === 'name'
                  ? 'Masukkan nama lengkap untuk membuat profil dan Kode Siswa Unik otomatis.'
                  : 'Masukkan Kode Siswa Unik (misal EP-7M4K2P) untuk melanjutkan profil yang sama di perangkat ini.'}
              </span>
            </div>

            <AnimatePresence>
              {error && (
                <motion.div
                  key={error}
                  role="alert"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: -6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4, scale: 0.98 }}
                  transition={{ duration: 0.18 }}
                  className="rounded-[14px] bg-[#FEECEC] border border-[#E52424]/25 px-4 py-2.5 text-xs sm:text-sm text-[#A81818] mb-3 space-y-2"
                >
                  <p>{error}</p>
                  {duplicatePrompt && (
                    <motion.button
                      type="button"
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                      onClick={() => {
                        setLoginTab('code');
                        setDuplicatePrompt(false);
                        setError('');
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] bg-[#0757C9] text-white text-xs font-bold hover:bg-[#063B8F] cursor-pointer"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      Buka Tab Masuk Pakai Kode →
                    </motion.button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence mode="wait">
              {loginTab === 'name' ? (
                <motion.form
                  key="name-form"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.16 }}
                  onSubmit={handleSubmitName}
                  className="space-y-3.5"
                >
                  <div>
                    <label htmlFor="student-name" className="sr-only">
                      Nama Lengkap
                    </label>
                    <div className="relative">
                      <User className="w-5 h-5 text-[#063B8F] absolute left-4 top-1/2 -translate-y-1/2" />
                      <input
                        id="student-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Nama Lengkap (Contoh: Ahmad Fadli)"
                        maxLength={100}
                        className="w-full pl-12 pr-4 py-3.5 rounded-[14px] border border-[#D4E2F4] bg-[#F8FBFF] text-[#14213D] placeholder:text-[#6C7890] text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#0757C9]"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="student-class" className="sr-only">
                      Kelas
                    </label>
                    <select
                      id="student-class"
                      value={className}
                      onChange={(e) => setClassName(e.target.value)}
                      className="w-full px-4 py-3 rounded-[14px] border border-[#D4E2F4] bg-[#F8FBFF] text-[#14213D] text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#0757C9]"
                    >
                      <option value="V">Kelas V</option>
                    </select>
                  </div>

                  <motion.button
                    type="submit"
                    disabled={loading}
                    whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                    className="w-full py-3.5 px-5 rounded-[14px] bg-gradient-to-r from-[#0757C9] to-[#0E74FF] hover:from-[#063B8F] hover:to-[#0757C9] disabled:opacity-60 text-white font-bold text-sm sm:text-base shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <LogIn className="w-5 h-5" />
                    {loading ? 'Sedang Masuk...' : 'MASUK KE PEMBELAJARAN'}
                  </motion.button>
                </motion.form>
              ) : (
                <motion.form
                  key="code-form"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.16 }}
                  onSubmit={handleSubmitCode}
                  className="space-y-3.5"
                >
                  <div>
                    <label htmlFor="student-code-input" className="sr-only">
                      Kode Siswa Unik
                    </label>
                    <div className="relative">
                      <KeyRound className="w-5 h-5 text-[#063B8F] absolute left-4 top-1/2 -translate-y-1/2" />
                      <input
                        id="student-code-input"
                        type="text"
                        required
                        value={studentCodeInput}
                        onChange={(e) =>
                          setStudentCodeInput(e.target.value.toUpperCase())
                        }
                        placeholder="Kode Siswa (Contoh: EP-7M4K2P)"
                        maxLength={16}
                        className="w-full pl-12 pr-4 py-3.5 rounded-[14px] border border-[#D4E2F4] bg-[#F8FBFF] text-[#14213D] placeholder:text-[#6C7890] font-mono text-sm font-bold tracking-wider focus:outline-none focus:ring-2 focus:ring-[#0757C9]"
                      />
                    </div>
                  </div>

                  <motion.button
                    type="submit"
                    disabled={loading}
                    whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                    className="w-full py-3.5 px-5 rounded-[14px] bg-gradient-to-r from-[#0757C9] to-[#0E74FF] hover:from-[#063B8F] hover:to-[#0757C9] disabled:opacity-60 text-white font-bold text-sm sm:text-base shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <KeyRound className="w-5 h-5" />
                    {loading ? 'Menghubungkan...' : 'MASUK PAKAI KODE'}
                  </motion.button>
                </motion.form>
              )}
            </AnimatePresence>

            <div className="my-3.5 flex items-center gap-3">
              <div className="h-px flex-1 bg-[#DCE8FA]" />
              <span className="text-xs font-semibold text-[#6C7890]">atau</span>
              <div className="h-px flex-1 bg-[#DCE8FA]" />
            </div>

            <motion.button
              type="button"
              onClick={onBack}
              whileHover={prefersReducedMotion ? undefined : { y: -1 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
              className="w-full py-3 px-4 rounded-[14px] bg-[#E8F1FE] hover:bg-[#D5E6FC] text-[#063B8F] font-bold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Home className="w-4 h-4" />
              Kembali ke Beranda
            </motion.button>

            {/* Bottom 4 Mini Feature Icons matching image */}
            <div className="mt-5 rounded-[16px] bg-[#EAF2FE] p-3 grid grid-cols-4 divide-x divide-[#D0E1FA] text-center">
              {[
                { icon: BookOpen, label: 'Baca Buku', color: 'text-[#0757C9]' },
                { icon: Gamepad2, label: 'Kerjakan Kuis', color: 'text-[#0757C9]' },
                { icon: Trophy, label: 'Lihat Hasil', color: 'text-[#F59E0B]' },
                { icon: Star, label: 'Refleksi', color: 'text-[#F5B700]' },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.label}
                    whileHover={prefersReducedMotion ? undefined : { y: -3 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                    className="px-1 flex flex-col items-center gap-1"
                  >
                    <Icon className={`w-5 h-5 ${item.color}`} />
                    <span className="text-[11px] font-bold text-[#063B8F] leading-tight">
                      {item.label}
                    </span>
                  </motion.div>
                );
              })}
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Bottom Patriotic Footer Strip */}
      <footer className="relative z-10 bg-[#052968] text-white border-t border-white/15">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-medium">
          <div className="flex items-center gap-2">
            <Home className="w-4 h-4 text-[#F5B700]" />
            <span>EDU PANCASILA · Pendidikan Pancasila Kelas V</span>
          </div>
          <div className="flex items-center gap-2 text-[#EAF4FF]">
            <span>“Belajar Pancasila, Raih Masa Depan Bangsa”</span>
            <IndonesiaFlagMark className="w-5 h-3.5" />
          </div>
        </div>
      </footer>
    </div>
  );
};

interface TeacherLoginProps {
  pendingUser?: FirebaseUser | null;
  onSuccess: () => void;
  onPendingSignOut?: () => Promise<void>;
  onBack: () => void;
}

export const TeacherLoginPage: React.FC<TeacherLoginProps> = ({
  pendingUser,
  onSuccess,
  onPendingSignOut,
  onBack,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [teacherName, setTeacherName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [activationCode, setActivationCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [emailInUsePrompt, setEmailInUsePrompt] = useState(false);
  const [providerDisabledPrompt, setProviderDisabledPrompt] = useState(false);
  const [myRequest, setMyRequest] = useState<TeacherRequest | null>(null);

  useEffect(() => {
    if (!pendingUser) {
      setMyRequest(null);
      return;
    }
    return subscribeMyTeacherRequest(pendingUser.uid, setMyRequest);
  }, [pendingUser?.uid]);

  const mapAuthError = (
    err: unknown
  ): { message: string; emailInUse?: boolean; providerDisabled?: boolean } => {
    const code = (err as { code?: string })?.code || '';
    const msg = err instanceof Error ? err.message : String(err);
    if (
      code === 'auth/email-already-in-use' ||
      msg.includes('auth/email-already-in-use')
    ) {
      return {
        message:
          'Email ini sudah terdaftar di Firebase Auth. Silakan login lewat form Login atau klik "Masuk dengan Google (Guru)" untuk melanjutkan aktivasi akses guru.',
        emailInUse: true,
      };
    }
    if (
      code === 'auth/operation-not-allowed' ||
      code === 'auth/admin-restricted-operation'
    ) {
      return {
        message: `Pendaftaran Email & Password belum aktif di Firebase Console proyek "${FIREBASE_CONFIG_SUMMARY.projectId}". Admin proyek harus mengaktifkan Email/Password di Sign-in method terlebih dahulu, atau gunakan tombol "Daftar dengan Google (Guru)" di bawah.`,
        providerDisabled: true,
      };
    }
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password') {
      return {
        message:
          'Email atau password guru tidak sesuai. Jika akun ini dibuat lewat Google, gunakan tombol "Masuk dengan Google (Guru)".',
      };
    }
    if (code === 'auth/user-not-found') {
      return {
        message:
          'Akun guru belum ditemukan. Silakan daftar akun guru atau masuk dengan Google.',
      };
    }
    if (code === 'auth/invalid-email') {
      return {
        message: 'Format alamat email tidak valid. Silakan periksa kembali.',
      };
    }
    if (code === 'auth/weak-password') {
      return {
        message: 'Password minimal terdiri dari 6 karakter.',
      };
    }
    if (code === 'auth/too-many-requests') {
      return {
        message:
          'Terlalu banyak percobaan login. Silakan tunggu sebentar atau masuk dengan Google.',
      };
    }
    if (code === 'auth/account-exists-with-different-credential') {
      return {
        message:
          'Email ini sudah terhubung dengan metode login lain. Silakan masuk menggunakan Google atau email dan password.',
      };
    }
    if (code === 'auth/network-request-failed') {
      return {
        message:
          'Koneksi internet terganggu. Pastikan jaringan stabil lalu coba lagi.',
      };
    }
    if (code === 'auth/popup-closed-by-user') {
      return {
        message: 'Jendela login Google ditutup sebelum selesai.',
      };
    }
    return { message: msg || 'Gagal masuk ke panel guru.' };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Email dan password wajib diisi.');
      setEmailInUsePrompt(false);
      return;
    }
    if (mode === 'register') {
      if (teacherName.trim().length < 2) {
        setError('Masukkan nama lengkap guru minimal 2 huruf.');
        setEmailInUsePrompt(false);
        return;
      }
      if (password.length < 6) {
        setError('Kata sandi minimal harus terdiri dari 6 karakter.');
        setEmailInUsePrompt(false);
        return;
      }
    }
    setError('');
    setInfoMsg('');
    setEmailInUsePrompt(false);
    setProviderDisabledPrompt(false);
    setLoading(true);
    try {
      if (mode === 'register') {
        const res = await registerTeacherWithEmail(
          teacherName.trim() || 'Guru Pendidikan Pancasila',
          email,
          password,
          inviteCode
        );
        if (res.status === 'approved') {
          onSuccess();
          return;
        }
        if (res.inviteError) {
          setError(res.inviteError);
          setInfoMsg(
            'Akun Email & Kata Sandi Anda sudah berhasil dibuat dan permintaan akses telah dikirim ke Admin. Anda juga dapat memasukkan ulang Kode Undangan Guru di bawah.'
          );
        } else {
          setInfoMsg(
            'Akun Email & Kata Sandi berhasil didaftarkan! Permintaan akses guru telah dikirim ke Admin, atau masukkan Kode Undangan Guru untuk aktif langsung.'
          );
        }
      } else {
        const res = await loginTeacherWithEmail(email, password);
        if (res.status === 'approved') {
          onSuccess();
          return;
        }
        setInfoMsg(
          'Akun Anda sudah masuk, namun belum aktif sebagai Guru. Masukkan Kode Undangan Guru atau ajukan persetujuan Admin di bawah.'
        );
      }
    } catch (err) {
      const mapped = mapAuthError(err);
      setError(mapped.message);
      setEmailInUsePrompt(Boolean(mapped.emailInUse));
      setProviderDisabledPrompt(Boolean(mapped.providerDisabled));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    setInfoMsg('');
    setEmailInUsePrompt(false);
    setProviderDisabledPrompt(false);
    setLoading(true);
    try {
      const res = await loginTeacherWithGoogle(
        mode === 'register' ? inviteCode : undefined,
        mode === 'register' ? teacherName : undefined
      );
      if (res.status === 'approved') {
        onSuccess();
        return;
      }
      if (res.inviteError) {
        setError(res.inviteError);
      }
      setInfoMsg(
        'Akun Google terhubung dan permintaan akses guru telah dicatat. Tunggu persetujuan Admin atau masukkan Kode Undangan Guru di bawah.'
      );
    } catch (err) {
      const mapped = mapAuthError(err);
      setError(mapped.message);
      setEmailInUsePrompt(false);
      setProviderDisabledPrompt(false);
    } finally {
      setLoading(false);
    }
  };

  const handleActivateWithCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingUser) return;
    if (!activationCode.trim()) {
      setError('Masukkan Kode Undangan Guru terlebih dahulu.');
      return;
    }
    setError('');
    setInfoMsg('');
    setLoading(true);
    try {
      await activateTeacherWithInviteCode(
        pendingUser,
        activationCode,
        teacherName.trim() || pendingUser.displayName || undefined
      );
      onSuccess();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Gagal mengaktifkan akun dengan kode undangan.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitAccessRequest = async () => {
    if (!pendingUser) return;
    setError('');
    setInfoMsg('');
    setLoading(true);
    try {
      await submitTeacherAccessRequest(
        pendingUser,
        teacherName.trim() || pendingUser.displayName || undefined
      );
      setInfoMsg(
        'Permintaan akses guru berhasil dikirim! Mohon tunggu persetujuan Admin di Dashboard Guru → Pengaturan.'
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Gagal mengirim permintaan akses guru.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSignOutPending = async () => {
    setError('');
    setInfoMsg('');
    if (onPendingSignOut) {
      await onPendingSignOut();
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-gradient-to-br from-[#063B8F] via-[#0757C9] to-[#1D7CF2] relative overflow-x-hidden">
      <LoginGuideBanner audience="teacher" />
      <div className="relative z-10 flex-1 flex items-center justify-center max-w-[1180px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 lg:py-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center w-full">
          {/* Desktop Framed Illustration Card (exact 9:10 aspect for left 60.5% artwork) */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
            className="hidden lg:flex lg:col-span-7 justify-center"
          >
            <motion.div
              whileHover={prefersReducedMotion ? undefined : { y: -4 }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              className="w-full max-w-[530px] rounded-[26px] bg-white/95 p-2.5 shadow-2xl"
            >
              <div className="aspect-[9/10] w-full overflow-hidden rounded-[18px] bg-[#EAF4FF]">
                <img
                  src="/assets/aistudio/Login_Guru_EduPancasila_Quiz_73d915f4.png"
                  alt="Ilustrasi Login Guru EDU PANCASILA"
                  className="w-[165%] max-w-none h-full object-cover object-left"
                />
              </div>
            </motion.div>
          </motion.div>

          <div className="lg:col-span-5 flex flex-col items-center">
            {/* Mobile Scenic Illustration Header */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28 }}
              className="lg:hidden w-full max-w-[430px] mb-5 rounded-[22px] overflow-hidden shadow-xl bg-white p-2"
            >
              <div className="aspect-[9/10] w-full overflow-hidden rounded-[16px] bg-[#EAF4FF]">
                <img
                  src="/assets/aistudio/Login_Guru_EduPancasila_Quiz_73d915f4.png"
                  alt="Login Guru EDU PANCASILA"
                  className="w-[165%] max-w-none h-full object-cover object-left"
                />
              </div>
            </motion.div>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-[430px] rounded-[24px] bg-white shadow-2xl border border-[#DCE8FA] p-6 sm:p-7"
            >
              <div className="flex flex-col items-center text-center mb-4">
                <motion.div
                  whileHover={prefersReducedMotion ? undefined : { scale: 1.07, rotate: [-2, 2, 0] }}
                  transition={{ duration: 0.28 }}
                  className="w-16 h-16 rounded-full bg-gradient-to-b from-[#EAF4FF] to-white border border-[#DCE8FA] shadow-xs flex items-center justify-center text-[#0757C9]"
                >
                  <ShieldCheck className="w-9 h-9" />
                </motion.div>
                <h1 className="font-display font-bold text-3xl text-[#063B8F] mt-2.5">
                  {pendingUser
                    ? 'Aktivasi Akses Guru'
                    : mode === 'login'
                      ? 'LOGIN GURU'
                      : 'Daftar Akun Guru'}
                </h1>
                <p className="text-sm font-semibold text-[#6C7890] mt-0.5">
                  Panel Admin EDU PANCASILA
                </p>
              </div>

            <AnimatePresence>
              {infoMsg && (
                <motion.div
                  key={infoMsg}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: -6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4, scale: 0.98 }}
                  transition={{ duration: 0.18 }}
                  className="rounded-[14px] bg-[#EAF4FF] border border-[#0757C9]/25 px-4 py-2.5 text-xs sm:text-sm text-[#063B8F] mb-3 leading-relaxed"
                >
                  {infoMsg}
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {error && (
                <motion.div
                  key={error}
                  role="alert"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: -6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4, scale: 0.98 }}
                  transition={{ duration: 0.18 }}
                  className="rounded-[14px] bg-[#FEECEC] border border-[#E52424]/25 px-4 py-2.5 text-xs sm:text-sm text-[#A81818] mb-3 leading-relaxed space-y-2"
                >
                  <p>{error}</p>
                  {emailInUsePrompt && (
                    <motion.button
                      type="button"
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                      onClick={() => {
                        setMode('login');
                        setEmailInUsePrompt(false);
                        setError('');
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] bg-[#0757C9] text-white text-xs font-bold hover:bg-[#063B8F] cursor-pointer"
                    >
                      Beralih ke Login Guru →
                    </motion.button>
                  )}
                  {providerDisabledPrompt && (
                    <a
                      href={`https://console.firebase.google.com/project/${FIREBASE_CONFIG_SUMMARY.projectId}/authentication/providers`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] bg-[#0757C9] text-white text-xs font-bold hover:bg-[#063B8F]"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Aktifkan Email/Password di Firebase Console
                    </a>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {pendingUser ? (
              <div className="space-y-4">
                <div className="rounded-[16px] bg-[#F6F9FD] border border-[#D4E2F4] p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#6C7890]">
                        Akun Terautentikasi
                      </div>
                      <div className="text-sm font-bold text-[#14213D] truncate">
                        {myRequest?.name ||
                          pendingUser.displayName ||
                          teacherName ||
                          'Calon Guru'}
                      </div>
                      <div className="text-xs text-[#063B8F] truncate">
                        {pendingUser.email}
                      </div>
                    </div>
                    {myRequest?.status === 'pending' && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FFF6DF] text-[#9A5B00] text-[11px] font-bold shrink-0">
                        <Clock className="w-3.5 h-3.5" />
                        Menunggu
                      </span>
                    )}
                    {myRequest?.status === 'rejected' && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FEECEC] text-[#A81818] text-[11px] font-bold shrink-0">
                        Ditolak
                      </span>
                    )}
                  </div>

                  {myRequest?.status === 'pending' ? (
                    <p className="text-xs text-[#6C7890] leading-relaxed">
                      Permintaan akses Anda sudah tercatat. Halaman ini akan
                      otomatis membuka Dashboard Guru begitu Admin menyetujui,
                      atau aktifkan langsung memakai Kode Undangan Guru.
                    </p>
                  ) : (
                    <motion.button
                      type="button"
                      disabled={loading}
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                      onClick={handleSubmitAccessRequest}
                      className="w-full py-2.5 px-4 rounded-[12px] bg-[#18A673] hover:bg-[#13875d] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {myRequest?.status === 'rejected'
                        ? 'Ajukan Ulang Persetujuan Admin'
                        : 'Kirim Permintaan Persetujuan ke Admin'}
                    </motion.button>
                  )}
                </div>

                <form onSubmit={handleActivateWithCode} className="space-y-2.5">
                  <label
                    htmlFor="teacher-activation-code"
                    className="block text-xs font-bold text-[#14213D]"
                  >
                    Punya Kode Undangan Guru dari Admin?
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-[#063B8F] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="teacher-activation-code"
                      type="text"
                      value={activationCode}
                      onChange={(e) => setActivationCode(e.target.value.toUpperCase())}
                      placeholder="Contoh: GURU-7M4K2P"
                      className="w-full pl-10 pr-4 py-3 rounded-[14px] border border-[#D4E2F4] bg-[#F8FBFF] font-mono font-bold text-sm text-[#14213D] uppercase placeholder:normal-case placeholder:font-sans placeholder:font-normal focus:outline-none focus:ring-2 focus:ring-[#0757C9]"
                    />
                  </div>
                  <motion.button
                    type="submit"
                    disabled={loading}
                    whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                    className="w-full py-3 px-4 rounded-[14px] bg-gradient-to-r from-[#0757C9] to-[#0E74FF] text-white font-bold text-sm shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    {loading ? 'Mengaktifkan...' : 'Aktifkan dengan Kode Undangan'}
                  </motion.button>
                </form>

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={onBack}
                    className="py-2.5 px-3 rounded-[12px] bg-[#E8F1FE] hover:bg-[#D5E6FC] text-[#063B8F] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Home className="w-3.5 h-3.5" />
                    Beranda
                  </button>
                  <button
                    type="button"
                    onClick={handleSignOutPending}
                    className="py-2.5 px-3 rounded-[12px] border border-[#D4E2F4] hover:bg-[#FEECEC] text-[#A81818] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Ganti Akun
                  </button>
                </div>
              </div>
            ) : (
              <>
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <AnimatePresence>
                {mode === 'register' && (
                  <motion.div
                    initial={prefersReducedMotion ? false : { opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.16 }}
                    className="space-y-3"
                  >
                    <div>
                      <label
                        htmlFor="teacher-name"
                        className="block text-xs font-semibold text-[#14213D] mb-1"
                      >
                        Nama Guru
                      </label>
                      <input
                        id="teacher-name"
                        type="text"
                        required
                        value={teacherName}
                        onChange={(e) => setTeacherName(e.target.value)}
                        placeholder="Contoh: Ibu Siti Rahmawati, S.Pd."
                        className="w-full px-4 py-3 rounded-[14px] border border-[#D4E2F4] bg-[#F8FBFF] text-sm text-[#14213D] focus:outline-none focus:ring-2 focus:ring-[#0757C9]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="teacher-invite-code"
                        className="block text-xs font-semibold text-[#14213D] mb-1"
                      >
                        Kode Undangan Guru (Opsional)
                      </label>
                      <div className="relative">
                        <KeyRound className="w-4 h-4 text-[#063B8F] absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          id="teacher-invite-code"
                          type="text"
                          value={inviteCode}
                          onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                          placeholder="Contoh: GURU-7M4K2P"
                          className="w-full pl-10 pr-4 py-2.5 rounded-[14px] border border-[#D4E2F4] bg-[#F8FBFF] font-mono font-bold text-xs sm:text-sm text-[#14213D] uppercase placeholder:normal-case placeholder:font-sans placeholder:font-normal focus:outline-none focus:ring-2 focus:ring-[#0757C9]"
                        />
                      </div>
                      <p className="text-[11px] text-[#6C7890] mt-1">
                        Opsional — kosongkan bila ingin menunggu persetujuan Admin.
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div>
                <label htmlFor="teacher-email" className="sr-only">
                  Email
                </label>
                <div className="relative">
                  <Mail className="w-5 h-5 text-[#063B8F] absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    id="teacher-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email Guru"
                    className="w-full pl-12 pr-4 py-3.5 rounded-[14px] border border-[#D4E2F4] bg-[#F8FBFF] text-sm text-[#14213D] placeholder:text-[#6C7890] focus:outline-none focus:ring-2 focus:ring-[#0757C9]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="teacher-password" className="sr-only">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-5 h-5 text-[#063B8F] absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    id="teacher-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    className="w-full pl-12 pr-12 py-3.5 rounded-[14px] border border-[#D4E2F4] bg-[#F8FBFF] text-sm text-[#14213D] placeholder:text-[#6C7890] focus:outline-none focus:ring-2 focus:ring-[#0757C9]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={
                      showPassword ? 'Sembunyikan password' : 'Tampilkan password'
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-[#6C7890] hover:text-[#14213D] cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <motion.button
                type="submit"
                disabled={loading}
                whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                className="w-full py-3.5 px-5 rounded-[14px] bg-gradient-to-r from-[#0757C9] to-[#0E74FF] hover:from-[#063B8F] hover:to-[#0757C9] disabled:opacity-60 text-white font-bold text-sm sm:text-base shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogIn className="w-5 h-5" />
                {loading
                  ? 'Memproses...'
                  : mode === 'login'
                    ? 'LOGIN'
                    : 'DAFTAR AKUN GURU'}
              </motion.button>
            </form>

            <div className="my-3.5 flex items-center gap-3">
              <div className="h-px flex-1 bg-[#DCE8FA]" />
              <span className="text-xs font-semibold text-[#6C7890]">atau</span>
              <div className="h-px flex-1 bg-[#DCE8FA]" />
            </div>

            <motion.button
              type="button"
              onClick={handleGoogleLogin}
              disabled={loading}
              whileHover={prefersReducedMotion ? undefined : { y: -1 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
              className="w-full py-3 px-4 rounded-[14px] border border-[#D4E2F4] bg-white hover:bg-[#EAF4FF] text-[#14213D] font-bold text-sm transition-colors flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              {mode === 'register'
                ? 'Daftar dengan Google (Guru)'
                : 'Masuk dengan Google (Guru)'}
            </motion.button>

            <motion.button
              type="button"
              onClick={onBack}
              whileHover={prefersReducedMotion ? undefined : { y: -1 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
              className="w-full mt-2.5 py-2.5 px-4 rounded-[14px] bg-[#E8F1FE] hover:bg-[#D5E6FC] text-[#063B8F] font-bold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Home className="w-4 h-4" />
              Kembali ke Beranda
            </motion.button>

            <div className="mt-3.5 rounded-[14px] bg-[#EAF2FE] px-3.5 py-2.5 flex items-center justify-between text-xs text-[#063B8F]">
              <button
                type="button"
                onClick={() => {
                  setMode(mode === 'login' ? 'register' : 'login');
                  setError('');
                  setInfoMsg('');
                  setEmailInUsePrompt(false);
                  setProviderDisabledPrompt(false);
                }}
                className="font-bold hover:underline cursor-pointer"
              >
                {mode === 'login'
                  ? 'Daftar akun guru baru'
                  : 'Sudah punya akun? Login'}
              </button>
              <span className="text-[#6C7890] flex items-center gap-1">
                <ArrowLeft className="w-3 h-3" />
                Khusus Guru
              </span>
              </div>
              </>
            )}
            </motion.div>
          </div>
        </div>
      </div>

      <footer className="relative z-10 bg-[#052968] text-white border-t border-white/15">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-medium">
          <div className="flex items-center gap-2">
            <Home className="w-4 h-4 text-[#F5B700]" />
            <span>EDU PANCASILA · Pendidikan Pancasila Kelas V</span>
          </div>
          <span className="text-[#EAF4FF]">
            Hanya guru yang berwenang mengakses panel admin
          </span>
        </div>
      </footer>
    </div>
  );
};
