import {
  createUserWithEmailAndPassword,
  signInAnonymously,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  arrayUnion,
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  storage,
} from '../lib/firebase';
import { SEED_BOOK, SEED_MATERIALS, SEED_QUESTIONS, SEED_QUIZ } from '../data/seedData';
import type {
  Book,
  Material,
  MaterialStatus,
  Question,
  QuestionDifficulty,
  Quiz,
  QuizDifficultyFilter,
  QuizResult,
  ReadingProgress,
  Reflection,
  Student,
  TeacherInvite,
  TeacherRequest,
  UserProfile,
} from '../types/edu';
import type { GeneratedQuestionDraft } from '../utils/textbookQuestionGenerator';
import {
  buildStudentId,
  chunkArray,
  computeUpdatedStudentSummary,
  generateDocId,
  generateStudentCode,
  generateTeacherInviteCode,
  isValidStudentCodeFormat,
  isValidTeacherInviteCodeFormat,
  normalizeStudentCode,
  normalizeStudentName,
  normalizeTeacherInviteCode,
  truncateForSchema,
} from '../utils/quizLogic';

const LOCAL_SESSION_KEY = 'edu_pancasila_student_session_v1';
const LOCAL_STUDENTS_KEY = 'edu_pancasila_local_students_v1';
const LOCAL_RESULTS_KEY = 'edu_pancasila_local_results_v1';
const LOCAL_REFLECTIONS_KEY = 'edu_pancasila_local_reflections_v1';
const LOCAL_PROGRESS_KEY = 'edu_pancasila_local_progress_v1';

export interface StudentSession {
  studentId: string;
  studentCode: string;
  name: string;
  className: string;
  authUid: string;
  mode: 'firebase' | 'local-fallback';
  authWarning?: string;
}

export class DuplicateStudentError extends Error {
  code = 'STUDENT_EXISTS_USE_CODE';
  constructor(message: string) {
    super(message);
    this.name = 'DuplicateStudentError';
  }
}

function toIsoString(value: unknown): string {
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (typeof value === 'string') return value;
  if (value && typeof value === 'object' && 'toDate' in value && typeof (value as { toDate: () => Date }).toDate === 'function') {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  return new Date().toISOString();
}

function readLocalJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocalJson<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function getStoredStudentSession(): StudentSession | null {
  return readLocalJson<StudentSession | null>(LOCAL_SESSION_KEY, null);
}

export function clearStoredStudentSession(): void {
  try {
    localStorage.removeItem(LOCAL_SESSION_KEY);
  } catch {
    // ignore
  }
}

export function getLocalFallbackStudents(): Student[] {
  return readLocalJson<Student[]>(LOCAL_STUDENTS_KEY, []);
}

export function getLocalFallbackResults(): QuizResult[] {
  return readLocalJson<QuizResult[]>(LOCAL_RESULTS_KEY, []);
}

export function getLocalFallbackReflections(): Reflection[] {
  return readLocalJson<Reflection[]>(LOCAL_REFLECTIONS_KEY, []);
}

export function getLocalFallbackProgress(studentId: string): ReadingProgress | null {
  const all = readLocalJson<Record<string, ReadingProgress>>(LOCAL_PROGRESS_KEY, {});
  return all[studentId] || null;
}

// =========================================================
// Authentication & Cross-Device Sync Helpers
// =========================================================
const ANON_DISABLED_WARNING =
  'Sinkronisasi lintas perangkat belum aktif karena login Anonymous belum diaktifkan di Firebase Console. Aktifkan Anonymous Auth di Firebase Console atau hubungkan lewat Google agar progresmu masuk ke akun Guru di perangkat lain.';

function clearLocalStudentRecords(studentId: string): void {
  const results = getLocalFallbackResults().filter((r) => r.studentId !== studentId);
  writeLocalJson(LOCAL_RESULTS_KEY, results);

  const reflections = getLocalFallbackReflections().filter((r) => r.studentId !== studentId);
  writeLocalJson(LOCAL_REFLECTIONS_KEY, reflections);

  const students = getLocalFallbackStudents().filter((s) => s.id !== studentId);
  writeLocalJson(LOCAL_STUDENTS_KEY, students);

  const allProgress = readLocalJson<Record<string, ReadingProgress>>(LOCAL_PROGRESS_KEY, {});
  if (allProgress[studentId]) {
    delete allProgress[studentId];
    writeLocalJson(LOCAL_PROGRESS_KEY, allProgress);
  }
}

async function generateUniqueStudentCode(): Promise<string> {
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const candidate = generateStudentCode(6);
    const snap = await getDoc(doc(db, 'student_codes', candidate));
    if (!snap.exists()) {
      return candidate;
    }
  }
  return generateStudentCode(8);
}

async function ensureStudentDocInFirestore(
  cleanName: string,
  cleanClass: string,
  authUid: string,
  preferredStudentId?: string
): Promise<{ studentId: string; studentCode: string; name: string; className: string }> {
  const normalizedName = normalizeStudentName(cleanName);
  const candidateId = preferredStudentId || buildStudentId(cleanName, cleanClass);

  // 1. Cek apakah UID autentikasi saat ini sudah memiliki profil yang cocok
  const myOwnedSnap = await getDocs(
    query(collection(db, 'students'), where('authUid', '==', authUid))
  ).catch(() => null);
  if (myOwnedSnap && !myOwnedSnap.empty) {
    const matchedDoc = myOwnedSnap.docs.find((d) => {
      const data = d.data();
      return (
        d.id === candidateId ||
        (data.normalizedName === normalizedName && data.className === cleanClass)
      );
    });
    if (matchedDoc) {
      const data = matchedDoc.data();
      const studentCode = String(data.studentCode || '');
      if (studentCode) {
        return {
          studentId: matchedDoc.id,
          studentCode,
          name: String(data.name || cleanName),
          className: String(data.className || cleanClass),
        };
      }
    }
  }

  // 2. Cek apakah UID ada di daftar authorizedUids pada dokumen miliknya sendiri
  const myAuthorizedSnap = await getDocs(
    query(collection(db, 'students'), where('authorizedUids', 'array-contains', authUid))
  ).catch(() => null);
  if (myAuthorizedSnap && !myAuthorizedSnap.empty) {
    const matchedDoc = myAuthorizedSnap.docs.find((d) => {
      const data = d.data();
      return (
        d.id === candidateId ||
        (data.normalizedName === normalizedName && data.className === cleanClass)
      );
    });
    if (matchedDoc) {
      const data = matchedDoc.data();
      if (data.authUid !== authUid) {
        await updateDoc(doc(db, 'students', matchedDoc.id), {
          authUid,
          updatedAt: serverTimestamp(),
        }).catch(() => undefined);
      }
      return {
        studentId: matchedDoc.id,
        studentCode: String(data.studentCode || ''),
        name: String(data.name || cleanName),
        className: String(data.className || cleanClass),
      };
    }
  }

  // 3. Cegah duplikasi: periksa apakah nama+kelas ini sudah terdaftar di perangkat lain
  const lbSnap = await getDoc(doc(db, 'leaderboard', candidateId));
  if (lbSnap.exists()) {
    throw new DuplicateStudentError(
      `Nama "${cleanName}" (Kelas ${cleanClass}) sudah terdaftar. Gunakan tab "Masuk Pakai Kode" dan masukkan Kode Siswa Unik agar terhubung ke profil yang sama.`
    );
  }

  // 4. Buat profil siswa + kode siswa unik + entri papan peringkat secara atomik (writeBatch)
  const studentCode = await generateUniqueStudentCode();
  const batch = writeBatch(db);

  batch.set(doc(db, 'students', candidateId), {
    id: candidateId,
    authUid,
    authorizedUids: [authUid],
    studentCode,
    name: cleanName,
    normalizedName,
    className: cleanClass,
    bestScore: 0,
    averageScore: 0,
    totalScore: 0,
    quizCount: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.set(doc(db, 'student_codes', studentCode), {
    code: studentCode,
    studentId: candidateId,
    authUid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.set(doc(db, 'leaderboard', candidateId), {
    id: candidateId,
    name: cleanName,
    className: cleanClass,
    bestScore: 0,
    averageScore: 0,
    totalScore: 0,
    quizCount: 0,
    updatedAt: serverTimestamp(),
  });

  await batch.commit();

  return { studentId: candidateId, studentCode, name: cleanName, className: cleanClass };
}

async function pushLocalStudentDataToFirestore(
  studentId: string,
  authUid: string
): Promise<void> {
  const localResults = getLocalFallbackResults().filter((r) => r.studentId === studentId);
  const localReflections = getLocalFallbackReflections().filter((r) => r.studentId === studentId);
  const localProgress = getLocalFallbackProgress(studentId);

  if (localResults.length > 0) {
    const studentSnap = await getDoc(doc(db, 'students', studentId));
    const currentData = studentSnap.exists() ? studentSnap.data() : null;
    let runningStats = {
      bestScore: Number(currentData?.bestScore || 0),
      averageScore: Number(currentData?.averageScore || 0),
      totalScore: Number(currentData?.totalScore || 0),
      quizCount: Number(currentData?.quizCount || 0),
    };

    let uploadedAny = false;
    for (const res of localResults) {
      const quizSnap = await getDoc(doc(db, 'quizzes', res.quizId));
      if (!quizSnap.exists()) continue;

      const existingRes = await getDoc(doc(db, 'results', res.id));
      if (!existingRes.exists()) {
        await setDoc(doc(db, 'results', res.id), {
          id: res.id,
          studentId,
          authUid,
          studentName: truncateForSchema(res.studentName, 100),
          className: truncateForSchema(res.className, 20),
          quizId: res.quizId,
          quizTitle: truncateForSchema(res.quizTitle, 180),
          score: res.score,
          correctCount: res.correctCount,
          wrongCount: res.wrongCount,
          totalQuestions: res.totalQuestions,
          percentage: res.percentage,
          answers: res.answers,
          createdAt: serverTimestamp(),
        });
        runningStats = computeUpdatedStudentSummary(runningStats, res.score);
        uploadedAny = true;
      }
    }

    if (uploadedAny) {
      await updateDoc(doc(db, 'students', studentId), {
        authUid,
        bestScore: runningStats.bestScore,
        averageScore: runningStats.averageScore,
        totalScore: runningStats.totalScore,
        quizCount: runningStats.quizCount,
        updatedAt: serverTimestamp(),
      });
      await updateDoc(doc(db, 'leaderboard', studentId), {
        bestScore: runningStats.bestScore,
        averageScore: runningStats.averageScore,
        totalScore: runningStats.totalScore,
        quizCount: runningStats.quizCount,
        updatedAt: serverTimestamp(),
      }).catch(() => undefined);
    }
  }

  for (const refItem of localReflections) {
    const existingRef = await getDoc(doc(db, 'reflections', refItem.id));
    if (!existingRef.exists()) {
      await setDoc(doc(db, 'reflections', refItem.id), {
        id: refItem.id,
        studentId,
        authUid,
        studentName: truncateForSchema(refItem.studentName, 100),
        className: truncateForSchema(refItem.className, 20),
        topic: truncateForSchema(refItem.topic, 150),
        content: truncateForSchema(refItem.content, 2000),
        createdAt: serverTimestamp(),
      });
    }
  }

  if (localProgress) {
    const progRef = doc(db, 'reading_progress', studentId);
    const existingProg = await getDoc(progRef);
    if (existingProg.exists()) {
      await updateDoc(progRef, {
        authUid,
        bookId: localProgress.bookId,
        lastPage: localProgress.lastPage,
        totalPages: localProgress.totalPages,
        completedMaterialIds: localProgress.completedMaterialIds.slice(0, 100),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(progRef, {
        id: studentId,
        studentId,
        authUid,
        bookId: localProgress.bookId,
        lastPage: localProgress.lastPage,
        totalPages: localProgress.totalPages,
        completedMaterialIds: localProgress.completedMaterialIds.slice(0, 100),
        updatedAt: serverTimestamp(),
      });
    }
  }

  clearLocalStudentRecords(studentId);
}

async function ensureAnonymousStudentUid(): Promise<{
  authUid: string;
  fallbackWarning?: string;
}> {
  if (auth.currentUser) {
    // Bila akun guru masih aktif di tab yang sama, tetap gunakan anonymous auth khusus sesi siswa
    if (!auth.currentUser.isAnonymous) {
      await signOut(auth).catch(() => undefined);
    } else {
      return { authUid: auth.currentUser.uid };
    }
  }

  try {
    const cred = await signInAnonymously(auth);
    return { authUid: cred.user.uid };
  } catch (err) {
    const code = (err as { code?: string })?.code || '';
    if (
      code === 'auth/admin-restricted-operation' ||
      code === 'auth/operation-not-allowed' ||
      code === 'auth/network-request-failed'
    ) {
      return { authUid: '', fallbackWarning: ANON_DISABLED_WARNING };
    }
    throw err;
  }
}

export async function loginStudentByName(
  fullName: string,
  className: string
): Promise<StudentSession> {
  const cleanName = truncateForSchema(fullName.replace(/\s+/g, ' '), 100);
  const cleanClass = truncateForSchema(className || 'V', 20);
  const normalizedName = normalizeStudentName(cleanName);
  const candidateId = buildStudentId(cleanName, cleanClass);

  const authResult = await ensureAnonymousStudentUid();
  if (authResult.authUid) {
    try {
      const ensured = await ensureStudentDocInFirestore(
        cleanName,
        cleanClass,
        authResult.authUid,
        candidateId
      );
      await pushLocalStudentDataToFirestore(ensured.studentId, authResult.authUid).catch(
        () => undefined
      );
      const session: StudentSession = {
        studentId: ensured.studentId,
        studentCode: ensured.studentCode,
        name: ensured.name,
        className: ensured.className,
        authUid: authResult.authUid,
        mode: 'firebase',
      };
      writeLocalJson(LOCAL_SESSION_KEY, session);
      return session;
    } catch (err) {
      if (err instanceof DuplicateStudentError) {
        throw err;
      }
      handleFirestoreError(err, OperationType.WRITE, 'students');
    }
  }

  // Fallback lokal bila offline atau Anonymous Auth belum aktif
  const localStudents = getLocalFallbackStudents();
  let matched = localStudents.find(
    (s) => s.normalizedName === normalizedName && s.className === cleanClass
  );
  const fallbackUid = `local-${candidateId}`;
  if (!matched) {
    const nowIso = new Date().toISOString();
    matched = {
      id: candidateId,
      authUid: fallbackUid,
      authorizedUids: [fallbackUid],
      studentCode: generateStudentCode(6),
      name: cleanName,
      normalizedName,
      className: cleanClass,
      bestScore: 0,
      averageScore: 0,
      totalScore: 0,
      quizCount: 0,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    writeLocalJson(LOCAL_STUDENTS_KEY, [matched, ...localStudents]);
  }

  const session: StudentSession = {
    studentId: matched.id,
    studentCode: matched.studentCode,
    name: matched.name,
    className: matched.className,
    authUid: fallbackUid,
    mode: 'local-fallback',
    authWarning: authResult.fallbackWarning,
  };
  writeLocalJson(LOCAL_SESSION_KEY, session);
  return session;
}

export async function loginStudentByCode(rawCode: string): Promise<StudentSession> {
  const code = normalizeStudentCode(rawCode);
  if (!isValidStudentCodeFormat(code)) {
    throw new Error('Format Kode Siswa Unik tidak valid. Contoh kode: EP-7M4K2P.');
  }

  const authResult = await ensureAnonymousStudentUid();
  if (!authResult.authUid) {
    throw new Error(
      'Tidak dapat menghubungkan kode siswa karena autentikasi Anonymous atau koneksi Firebase belum tersedia.'
    );
  }

  try {
    const codeRef = doc(db, 'student_codes', code);
    const codeSnap = await getDoc(codeRef);
    if (!codeSnap.exists()) {
      throw new Error(
        `Kode Siswa "${code}" tidak ditemukan. Periksa kembali huruf/angka atau tanyakan ke Guru.`
      );
    }

    const codeData = codeSnap.data();
    const studentId = String(codeData.studentId || '');
    if (!studentId) {
      throw new Error('Data kode siswa belum terhubung ke profil siswa.');
    }

    // 1. Klaim kepemilikan kode untuk authUid perangkat ini
    await updateDoc(codeRef, {
      authUid: authResult.authUid,
      updatedAt: serverTimestamp(),
    });

    // 2. Tambahkan authUid perangkat ini ke profil siswa yang sama (zero duplication!)
    const studentRef = doc(db, 'students', studentId);
    await updateDoc(studentRef, {
      authUid: authResult.authUid,
      authorizedUids: arrayUnion(authResult.authUid),
      updatedAt: serverTimestamp(),
    });

    // 3. Baca profil siswa yang sudah terhubung
    const studentSnap = await getDoc(studentRef);
    if (!studentSnap.exists()) {
      throw new Error('Profil siswa tidak ditemukan di database.');
    }

    const sData = studentSnap.data();
    await pushLocalStudentDataToFirestore(studentId, authResult.authUid).catch(
      () => undefined
    );

    const session: StudentSession = {
      studentId,
      studentCode: String(sData.studentCode || code),
      name: String(sData.name || 'Siswa Kelas V'),
      className: String(sData.className || 'V'),
      authUid: authResult.authUid,
      mode: 'firebase',
    };
    writeLocalJson(LOCAL_SESSION_KEY, session);
    return session;
  } catch (err) {
    if (
      err instanceof Error &&
      (err.message.includes('tidak ditemukan') ||
        err.message.includes('Format Kode') ||
        err.message.includes('tidak tersedia'))
    ) {
      throw err;
    }
    handleFirestoreError(err, OperationType.WRITE, `student_codes/${code}`);
  }
}

export async function upgradeStudentSessionToFirebase(
  session: StudentSession
): Promise<StudentSession> {
  if (session.studentCode && session.mode === 'local-fallback') {
    // Coba masuk dengan nama+kelas jika profil belum ada di server, atau via kode bila sudah ada
    const authResult = await ensureAnonymousStudentUid();
    if (!authResult.authUid) {
      throw new Error(ANON_DISABLED_WARNING);
    }
    try {
      const ensured = await ensureStudentDocInFirestore(
        session.name,
        session.className,
        authResult.authUid,
        session.studentId
      );
      await pushLocalStudentDataToFirestore(ensured.studentId, authResult.authUid);
      const upgraded: StudentSession = {
        studentId: ensured.studentId,
        studentCode: ensured.studentCode,
        name: ensured.name,
        className: ensured.className,
        authUid: authResult.authUid,
        mode: 'firebase',
      };
      writeLocalJson(LOCAL_SESSION_KEY, upgraded);
      return upgraded;
    } catch (err) {
      if (err instanceof DuplicateStudentError && session.studentCode) {
        return loginStudentByCode(session.studentCode);
      }
      throw err;
    }
  }

  let uid = auth.currentUser?.uid || '';
  if (!uid) {
    const cred = await signInAnonymously(auth);
    uid = cred.user.uid;
  }

  const ensured = await ensureStudentDocInFirestore(
    session.name,
    session.className,
    uid,
    session.studentId
  );
  await pushLocalStudentDataToFirestore(ensured.studentId, uid);

  const upgraded: StudentSession = {
    studentId: ensured.studentId,
    studentCode: ensured.studentCode,
    name: ensured.name,
    className: ensured.className,
    authUid: uid,
    mode: 'firebase',
  };
  writeLocalJson(LOCAL_SESSION_KEY, upgraded);
  return upgraded;
}

export async function connectStudentWithGoogle(
  session: StudentSession
): Promise<StudentSession> {
  const cred = await signInWithPopup(auth, googleProvider);
  const uid = cred.user.uid;

  const ensured = await ensureStudentDocInFirestore(
    session.name,
    session.className,
    uid,
    session.studentId
  );
  await pushLocalStudentDataToFirestore(ensured.studentId, uid);

  const upgraded: StudentSession = {
    studentId: ensured.studentId,
    studentCode: ensured.studentCode,
    name: ensured.name,
    className: ensured.className,
    authUid: uid,
    mode: 'firebase',
  };
  writeLocalJson(LOCAL_SESSION_KEY, upgraded);
  return upgraded;
}

export async function ensureStudentFirebaseAuth(
  session: StudentSession
): Promise<StudentSession> {
  if (
    auth.currentUser &&
    (auth.currentUser.isAnonymous || auth.currentUser.uid === session.authUid)
  ) {
    const uid = auth.currentUser.uid;
    let resolvedCode = session.studentCode;
    if (session.authUid !== uid) {
      if (resolvedCode) {
        await updateDoc(doc(db, 'student_codes', resolvedCode), {
          authUid: uid,
          updatedAt: serverTimestamp(),
        }).catch(() => undefined);
      }
      await updateDoc(doc(db, 'students', session.studentId), {
        authUid: uid,
        authorizedUids: arrayUnion(uid),
        updatedAt: serverTimestamp(),
      }).catch(() => undefined);
    }
    if (!resolvedCode) {
      const stSnap = await getDoc(doc(db, 'students', session.studentId)).catch(() => null);
      if (stSnap?.exists()) {
        resolvedCode = String(stSnap.data().studentCode || '');
      }
    }
    if (session.authUid !== uid || resolvedCode !== session.studentCode || session.mode !== 'firebase') {
      const updated: StudentSession = {
        ...session,
        studentCode: resolvedCode,
        authUid: uid,
        mode: 'firebase',
      };
      writeLocalJson(LOCAL_SESSION_KEY, updated);
      return updated;
    }
    return session;
  }
  if (session.studentCode) {
    return loginStudentByCode(session.studentCode).catch(() =>
      upgradeStudentSessionToFirebase(session)
    );
  }
  return upgradeStudentSessionToFirebase(session);
}

export async function logoutStudent(): Promise<void> {
  clearStoredStudentSession();
  if (auth.currentUser?.isAnonymous) {
    await signOut(auth).catch(() => undefined);
  }
}

export interface TeacherAuthResult {
  user: FirebaseUser;
  status: 'approved' | 'pending';
  inviteApplied?: boolean;
  inviteError?: string;
}

const BOOTSTRAP_ADMIN_EMAIL = 'rdwanwannn@gmail.com';

async function checkTeacherAccessStatus(user: FirebaseUser): Promise<boolean> {
  if (
    user.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL &&
    user.emailVerified
  ) {
    await ensureBootstrapAdminRecord(user).catch(() => undefined);
    return true;
  }
  const profile = await fetchTeacherProfile(user.uid).catch(() => null);
  return profile?.role === 'teacher';
}

async function ensureBootstrapAdminRecord(user: FirebaseUser): Promise<void> {
  const userRef = doc(db, 'users', user.uid);
  const snap = await getDoc(userRef);
  if (!snap.exists()) {
    await setDoc(userRef, {
      uid: user.uid,
      name: truncateForSchema(
        user.displayName || user.email?.split('@')[0] || 'Admin Pendidikan Pancasila',
        120
      ),
      email: truncateForSchema(user.email || '', 160),
      role: 'teacher',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
}

export async function loginTeacherWithEmail(
  email: string,
  password: string
): Promise<TeacherAuthResult> {
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  const approved = await checkTeacherAccessStatus(cred.user);
  return {
    user: cred.user,
    status: approved ? 'approved' : 'pending',
  };
}

export async function registerTeacherWithEmail(
  name: string,
  email: string,
  password: string,
  inviteCode?: string
): Promise<TeacherAuthResult> {
  const rawName = name.trim();
  const cleanName = truncateForSchema(
    rawName.length >= 2 ? rawName : 'Guru Pendidikan Pancasila',
    120
  );
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
  await updateProfile(cred.user, { displayName: cleanName }).catch(() => undefined);

  // Jika bootstrap admin mendaftar pertama kali
  if (
    cred.user.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL &&
    cred.user.emailVerified
  ) {
    await ensureBootstrapAdminRecord(cred.user);
    return { user: cred.user, status: 'approved' };
  }

  const normalizedInvite = inviteCode ? normalizeTeacherInviteCode(inviteCode) : '';
  if (normalizedInvite) {
    try {
      await activateTeacherWithInviteCode(cred.user, normalizedInvite, cleanName);
      return { user: cred.user, status: 'approved', inviteApplied: true };
    } catch (err) {
      await submitTeacherAccessRequest(cred.user, cleanName).catch(() => undefined);
      return {
        user: cred.user,
        status: 'pending',
        inviteError:
          err instanceof Error
            ? err.message
            : 'Kode undangan guru tidak valid.',
      };
    }
  }

  await submitTeacherAccessRequest(cred.user, cleanName);
  return { user: cred.user, status: 'pending' };
}

export async function loginTeacherWithGoogle(
  inviteCode?: string,
  customName?: string
): Promise<TeacherAuthResult> {
  const cred = await signInWithPopup(auth, googleProvider);
  const approved = await checkTeacherAccessStatus(cred.user);
  if (approved) {
    return { user: cred.user, status: 'approved' };
  }

  const rawName =
    customName?.trim() ||
    cred.user.displayName ||
    cred.user.email?.split('@')[0] ||
    '';
  const cleanName = truncateForSchema(
    rawName.length >= 2 ? rawName : 'Calon Guru Pendidikan Pancasila',
    120
  );
  const normalizedInvite = inviteCode ? normalizeTeacherInviteCode(inviteCode) : '';
  if (normalizedInvite) {
    try {
      await activateTeacherWithInviteCode(cred.user, normalizedInvite, cleanName);
      return { user: cred.user, status: 'approved', inviteApplied: true };
    } catch (err) {
      await submitTeacherAccessRequest(cred.user, cleanName).catch(() => undefined);
      return {
        user: cred.user,
        status: 'pending',
        inviteError:
          err instanceof Error
            ? err.message
            : 'Kode undangan guru tidak valid.',
      };
    }
  }

  await submitTeacherAccessRequest(cred.user, cleanName).catch(() => undefined);
  return {
    user: cred.user,
    status: 'pending',
  };
}

export async function activateTeacherWithInviteCode(
  user: FirebaseUser,
  rawInviteCode: string,
  customName?: string
): Promise<void> {
  const code = normalizeTeacherInviteCode(rawInviteCode);
  if (!isValidTeacherInviteCodeFormat(code)) {
    throw new Error(
      'Format kode undangan guru tidak valid. Gunakan format GURU-XXXXXX dari Admin.'
    );
  }

  const inviteRef = doc(db, 'teacher_invites', code);
  const inviteSnap = await getDoc(inviteRef);
  if (!inviteSnap.exists()) {
    throw new Error(
      'Kode undangan guru tidak ditemukan. Periksa kembali kode atau ajukan persetujuan Admin.'
    );
  }

  const invData = inviteSnap.data();
  if (!invData.isActive) {
    throw new Error('Kode undangan guru ini sudah dinonaktifkan oleh Admin.');
  }
  const usedCount = Number(invData.usedCount || 0);
  const maxUses = Number(invData.maxUses || 1);
  if (usedCount >= maxUses) {
    throw new Error('Kuota pemakaian kode undangan guru ini sudah habis.');
  }

  const userRef = doc(db, 'users', user.uid);
  const userSnap = await getDoc(userRef);
  const displayName = truncateForSchema(
    customName?.trim() ||
      user.displayName ||
      user.email?.split('@')[0] ||
      'Guru Pendidikan Pancasila',
    120
  );
  const emailVal = truncateForSchema(user.email || 'guru@edupancasila.sch.id', 160);

  const batch = writeBatch(db);
  if (!userSnap.exists()) {
    batch.set(userRef, {
      uid: user.uid,
      name: displayName,
      email: emailVal,
      role: 'teacher',
      inviteCode: code,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.update(userRef, {
      name: displayName,
      email: emailVal,
      role: 'teacher',
      inviteCode: code,
      updatedAt: serverTimestamp(),
    });
  }

  batch.update(inviteRef, {
    usedCount: usedCount + 1,
    lastUsedByUid: user.uid,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `teacher_invites/${code}`);
  }
}

export async function submitTeacherAccessRequest(
  user: FirebaseUser,
  customName?: string
): Promise<TeacherRequest> {
  const reqRef = doc(db, 'teacher_requests', user.uid);
  const existing = await getDoc(reqRef).catch(() => null);
  const displayName = truncateForSchema(
    customName?.trim() ||
      user.displayName ||
      user.email?.split('@')[0] ||
      'Calon Guru Pendidikan Pancasila',
    120
  );
  const emailVal = truncateForSchema(user.email || 'guru@edupancasila.sch.id', 160);
  const nowIso = new Date().toISOString();

  try {
    if (!existing || !existing.exists()) {
      await setDoc(reqRef, {
        uid: user.uid,
        name: displayName,
        email: emailVal,
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else if (existing.data().status !== 'approved') {
      await updateDoc(reqRef, {
        name: displayName,
        email: emailVal,
        status: 'pending',
        reviewedByUid: deleteField(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `teacher_requests/${user.uid}`);
  }

  return {
    uid: user.uid,
    name: displayName,
    email: emailVal,
    status: 'pending',
    createdAt: existing?.exists() ? toIsoString(existing.data().createdAt) : nowIso,
    updatedAt: nowIso,
  };
}

export async function logoutTeacher(): Promise<void> {
  await signOut(auth);
}

export async function fetchTeacherProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(db, 'users', uid));
  if (!snap.exists()) return null;
  const d = snap.data();
  return {
    uid: d.uid,
    name: d.name,
    email: d.email,
    role: d.role,
    inviteCode: d.inviteCode,
    createdAt: toIsoString(d.createdAt),
    updatedAt: toIsoString(d.updatedAt),
  };
}

export function subscribeMyTeacherRequest(
  uid: string,
  callback: (req: TeacherRequest | null) => void
): Unsubscribe {
  return onSnapshot(
    doc(db, 'teacher_requests', uid),
    (snap) => {
      if (!snap.exists()) {
        callback(null);
        return;
      }
      const d = snap.data();
      callback({
        uid: String(d.uid || snap.id),
        name: String(d.name || ''),
        email: String(d.email || ''),
        status: (d.status as TeacherRequest['status']) || 'pending',
        reviewedByUid: d.reviewedByUid ? String(d.reviewedByUid) : undefined,
        createdAt: toIsoString(d.createdAt),
        updatedAt: toIsoString(d.updatedAt),
      });
    },
    () => callback(null)
  );
}

export function subscribeTeacherInvites(
  callback: (invites: TeacherInvite[]) => void
): Unsubscribe {
  return onSnapshot(
    query(collection(db, 'teacher_invites'), orderBy('createdAt', 'desc')),
    (snap) => {
      const list: TeacherInvite[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          code: String(d.code || docSnap.id),
          label: String(d.label || 'Undangan Guru'),
          createdByUid: String(d.createdByUid || ''),
          isActive: Boolean(d.isActive),
          maxUses: Number(d.maxUses || 1),
          usedCount: Number(d.usedCount || 0),
          lastUsedByUid: d.lastUsedByUid ? String(d.lastUsedByUid) : undefined,
          createdAt: toIsoString(d.createdAt),
          updatedAt: toIsoString(d.updatedAt),
        };
      });
      callback(list);
    },
    (err) => {
      console.warn('[Firestore] subscribeTeacherInvites:', err.message);
      callback([]);
    }
  );
}

export function subscribeTeacherRequests(
  callback: (requests: TeacherRequest[]) => void
): Unsubscribe {
  return onSnapshot(
    query(collection(db, 'teacher_requests'), orderBy('updatedAt', 'desc')),
    (snap) => {
      const list: TeacherRequest[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          uid: String(d.uid || docSnap.id),
          name: String(d.name || ''),
          email: String(d.email || ''),
          status: (d.status as TeacherRequest['status']) || 'pending',
          reviewedByUid: d.reviewedByUid ? String(d.reviewedByUid) : undefined,
          createdAt: toIsoString(d.createdAt),
          updatedAt: toIsoString(d.updatedAt),
        };
      });
      callback(list);
    },
    (err) => {
      console.warn('[Firestore] subscribeTeacherRequests:', err.message);
      callback([]);
    }
  );
}

export function subscribeTeacherAccounts(
  callback: (accounts: UserProfile[]) => void
): Unsubscribe {
  return onSnapshot(
    query(collection(db, 'users'), where('role', '==', 'teacher')),
    (snap) => {
      const list: UserProfile[] = snap.docs
        .map((docSnap) => {
          const d = docSnap.data();
          return {
            uid: String(d.uid || docSnap.id),
            name: String(d.name || 'Guru'),
            email: d.email ? String(d.email) : undefined,
            role: (d.role as UserProfile['role']) || 'teacher',
            inviteCode: d.inviteCode ? String(d.inviteCode) : undefined,
            createdAt: toIsoString(d.createdAt),
            updatedAt: toIsoString(d.updatedAt),
          };
        })
        .sort((a, b) => a.name.localeCompare(b.name, 'id'));
      callback(list);
    },
    (err) => {
      console.warn('[Firestore] subscribeTeacherAccounts:', err.message);
      callback([]);
    }
  );
}

export async function createTeacherInvite(
  adminUid: string,
  label: string,
  maxUses = 5
): Promise<TeacherInvite> {
  const safeMax = Math.max(1, Math.min(100, Math.floor(Number(maxUses) || 1)));
  const cleanLabel = truncateForSchema(label.trim() || 'Guru Kelas V', 100);
  let code = generateTeacherInviteCode(6);

  for (let i = 0; i < 4; i += 1) {
    const existing = await getDoc(doc(db, 'teacher_invites', code)).catch(() => null);
    if (!existing || !existing.exists()) break;
    code = generateTeacherInviteCode(6);
  }

  try {
    await setDoc(doc(db, 'teacher_invites', code), {
      code,
      label: cleanLabel,
      createdByUid: adminUid,
      isActive: true,
      maxUses: safeMax,
      usedCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `teacher_invites/${code}`);
  }

  const nowIso = new Date().toISOString();
  return {
    code,
    label: cleanLabel,
    createdByUid: adminUid,
    isActive: true,
    maxUses: safeMax,
    usedCount: 0,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

export async function toggleTeacherInviteActive(
  code: string,
  isActive: boolean
): Promise<void> {
  try {
    await updateDoc(doc(db, 'teacher_invites', code), {
      isActive,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `teacher_invites/${code}`);
  }
}

export async function deleteTeacherInvite(code: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'teacher_invites', code));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `teacher_invites/${code}`);
  }
}

export async function approveTeacherRequest(
  adminUid: string,
  request: TeacherRequest
): Promise<void> {
  const userRef = doc(db, 'users', request.uid);
  const reqRef = doc(db, 'teacher_requests', request.uid);
  const existingUser = await getDoc(userRef).catch(() => null);

  const batch = writeBatch(db);
  if (!existingUser || !existingUser.exists()) {
    batch.set(userRef, {
      uid: request.uid,
      name: truncateForSchema(request.name || 'Guru Pendidikan Pancasila', 120),
      email: truncateForSchema(request.email || '', 160),
      role: 'teacher',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.update(userRef, {
      name: truncateForSchema(request.name || 'Guru Pendidikan Pancasila', 120),
      email: truncateForSchema(request.email || '', 160),
      role: 'teacher',
      updatedAt: serverTimestamp(),
    });
  }

  batch.update(reqRef, {
    status: 'approved',
    reviewedByUid: adminUid,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `teacher_requests/${request.uid}`);
  }
}

export async function rejectTeacherRequest(
  adminUid: string,
  requestUid: string
): Promise<void> {
  try {
    await updateDoc(doc(db, 'teacher_requests', requestUid), {
      status: 'rejected',
      reviewedByUid: adminUid,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `teacher_requests/${requestUid}`);
  }
}

// =========================================================
// Initial Seed Helper (Called by Teacher when logged in)
// =========================================================
export async function seedInitialCurriculumIfEmpty(adminUid: string): Promise<void> {
  try {
    const matSnap = await getDocs(collection(db, 'materials'));
    if (matSnap.empty) {
      for (const mat of SEED_MATERIALS) {
        await setDoc(doc(db, 'materials', mat.id), {
          id: mat.id,
          title: mat.title,
          description: mat.description,
          content: mat.content,
          chapter: mat.chapter,
          ...(mat.bookPage ? { bookPage: mat.bookPage } : {}),
          status: mat.status,
          order: mat.order,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } else {
      // Tingkatkan otomatis materi bawaan lama jika masih versi singkat sebelumnya
      for (const mat of SEED_MATERIALS) {
        const existingDoc = matSnap.docs.find((d) => d.id === mat.id);
        if (!existingDoc) {
          if (mat.id === 'materi-glosarium-pancasila') {
            await setDoc(doc(db, 'materials', mat.id), {
              id: mat.id,
              title: mat.title,
              description: mat.description,
              content: mat.content,
              chapter: mat.chapter,
              ...(mat.bookPage ? { bookPage: mat.bookPage } : {}),
              status: mat.status,
              order: mat.order,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } else {
          const d = existingDoc.data();
          if (typeof d.content === 'string' && !d.content.includes('## Tujuan Pembelajaran')) {
            await updateDoc(doc(db, 'materials', mat.id), {
              title: mat.title,
              description: mat.description,
              content: mat.content,
              chapter: mat.chapter,
              ...(mat.bookPage ? { bookPage: mat.bookPage } : {}),
              status: d.status || mat.status,
              order: mat.order,
              updatedAt: serverTimestamp(),
            });
          }
        }
      }
    }

    const bookSnap = await getDocs(collection(db, 'books'));
    if (bookSnap.empty) {
      await setDoc(doc(db, 'books', SEED_BOOK.id), {
        id: SEED_BOOK.id,
        title: SEED_BOOK.title,
        description: SEED_BOOK.description || '',
        fileName: SEED_BOOK.fileName,
        fileUrl: SEED_BOOK.fileUrl,
        totalPages: SEED_BOOK.totalPages,
        isActive: SEED_BOOK.isActive,
        uploadedBy: adminUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const legacyDefaultBook = bookSnap.docs.find(
        (d) => d.id === SEED_BOOK.id && d.data().fileUrl === '/books/pendidikan-pancasila-kelas-5.pdf'
      );
      if (legacyDefaultBook) {
        await updateDoc(doc(db, 'books', SEED_BOOK.id), {
          title: SEED_BOOK.title,
          description: SEED_BOOK.description || '',
          fileName: SEED_BOOK.fileName,
          fileUrl: SEED_BOOK.fileUrl,
          totalPages: SEED_BOOK.totalPages,
          isActive: true,
          updatedAt: serverTimestamp(),
        });
      }
    }

    const quizSnap = await getDocs(collection(db, 'quizzes'));
    if (quizSnap.empty) {
      await setDoc(doc(db, 'quizzes', SEED_QUIZ.id), {
        id: SEED_QUIZ.id,
        title: SEED_QUIZ.title,
        description: SEED_QUIZ.description,
        questionIds: SEED_QUIZ.questionIds,
        questionCount: SEED_QUIZ.questionCount,
        pointsPerQuestion: SEED_QUIZ.pointsPerQuestion,
        maxScore: SEED_QUIZ.maxScore,
        difficulty: SEED_QUIZ.difficulty || 'semua',
        isActive: SEED_QUIZ.isActive,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    const qSnap = await getDocs(collection(db, 'questions'));
    if (qSnap.empty) {
      for (const q of SEED_QUESTIONS) {
        await setDoc(doc(db, 'questions', q.id), {
          id: q.id,
          quizId: q.quizId,
          question: q.question,
          optionA: q.optionA,
          optionB: q.optionB,
          optionC: q.optionC,
          optionD: q.optionD,
          correctOption: q.correctOption,
          points: q.points,
          order: q.order,
          isPublished: q.isPublished,
          difficulty: q.difficulty || 'sedang',
          chapter: q.chapter || '',
          explanation: q.explanation || '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    }

    // Backfill kode siswa unik, authorizedUids, student_codes, & leaderboard bagi siswa lama
    const stSnap = await getDocs(collection(db, 'students'));
    for (const stDoc of stSnap.docs) {
      const d = stDoc.data();
      const existingCode = typeof d.studentCode === 'string' && isValidStudentCodeFormat(d.studentCode)
        ? d.studentCode
        : '';
      const code = existingCode || (await generateUniqueStudentCode());
      const existingAuthUid = String(d.authUid || stDoc.id);
      const existingAuthorized = Array.isArray(d.authorizedUids) && d.authorizedUids.length > 0
        ? (d.authorizedUids as string[])
        : [existingAuthUid];

      if (!existingCode || !Array.isArray(d.authorizedUids) || d.authorizedUids.length === 0) {
        await updateDoc(doc(db, 'students', stDoc.id), {
          studentCode: code,
          authorizedUids: existingAuthorized,
          updatedAt: serverTimestamp(),
        });
      }

      const codeRef = doc(db, 'student_codes', code);
      const codeSnap = await getDoc(codeRef);
      if (!codeSnap.exists()) {
        await setDoc(codeRef, {
          code,
          studentId: stDoc.id,
          authUid: existingAuthUid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      const lbRef = doc(db, 'leaderboard', stDoc.id);
      const lbSnap = await getDoc(lbRef);
      if (!lbSnap.exists()) {
        await setDoc(lbRef, {
          id: stDoc.id,
          name: truncateForSchema(String(d.name || 'Siswa'), 100),
          className: truncateForSchema(String(d.className || 'V'), 20),
          bestScore: Number(d.bestScore || 0),
          averageScore: Number(d.averageScore || 0),
          totalScore: Number(d.totalScore || 0),
          quizCount: Number(d.quizCount || 0),
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'seed_curriculum');
  }
}

export async function syncOfficialTextbookCurriculumByTeacher(adminUid: string): Promise<void> {
  try {
    for (const mat of SEED_MATERIALS) {
      const refDoc = doc(db, 'materials', mat.id);
      const snap = await getDoc(refDoc);
      if (snap.exists()) {
        await updateDoc(refDoc, {
          title: mat.title,
          description: mat.description,
          content: mat.content,
          chapter: mat.chapter,
          ...(mat.bookPage ? { bookPage: mat.bookPage } : {}),
          status: 'published',
          order: mat.order,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(refDoc, {
          id: mat.id,
          title: mat.title,
          description: mat.description,
          content: mat.content,
          chapter: mat.chapter,
          ...(mat.bookPage ? { bookPage: mat.bookPage } : {}),
          status: 'published',
          order: mat.order,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    }

    const bookRef = doc(db, 'books', SEED_BOOK.id);
    const bookSnap = await getDoc(bookRef);
    if (bookSnap.exists()) {
      await updateDoc(bookRef, {
        title: SEED_BOOK.title,
        description: SEED_BOOK.description || '',
        fileName: SEED_BOOK.fileName,
        fileUrl: SEED_BOOK.fileUrl,
        totalPages: SEED_BOOK.totalPages,
        isActive: true,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(bookRef, {
        id: SEED_BOOK.id,
        title: SEED_BOOK.title,
        description: SEED_BOOK.description || '',
        fileName: SEED_BOOK.fileName,
        fileUrl: SEED_BOOK.fileUrl,
        totalPages: SEED_BOOK.totalPages,
        isActive: true,
        uploadedBy: adminUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'sync_official_curriculum');
  }
}

// =========================================================
// Realtime Subscriptions
// =========================================================
export function subscribeMaterials(
  includeDrafts: boolean,
  onData: (materials: Material[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = includeDrafts
    ? query(collection(db, 'materials'), orderBy('order', 'asc'))
    : query(collection(db, 'materials'), where('status', '==', 'published'));

  return onSnapshot(
    q,
    (snap) => {
      const items: Material[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          title: d.title,
          description: d.description,
          content: d.content,
          chapter: d.chapter,
          imageUrl: d.imageUrl,
          bookPage: typeof d.bookPage === 'number' ? d.bookPage : undefined,
          status: d.status,
          order: Number(d.order || 0),
          createdAt: toIsoString(d.createdAt),
          updatedAt: toIsoString(d.updatedAt),
        };
      });
      items.sort((a, b) => a.order - b.order);
      onData(items.length > 0 || includeDrafts ? items : SEED_MATERIALS);
    },
    (err) => {
      if (onError) onError(err);
      onData(SEED_MATERIALS);
    }
  );
}

export function subscribeBooks(
  includeInactive: boolean,
  onData: (books: Book[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = includeInactive
    ? query(collection(db, 'books'))
    : query(collection(db, 'books'), where('isActive', '==', true));

  return onSnapshot(
    q,
    (snap) => {
      const items: Book[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          title: d.title,
          description: d.description,
          fileName: d.fileName,
          fileUrl: d.fileUrl,
          totalPages: Number(d.totalPages || 1),
          isActive: Boolean(d.isActive),
          uploadedBy: d.uploadedBy,
          createdAt: toIsoString(d.createdAt),
          updatedAt: toIsoString(d.updatedAt),
        };
      });
      items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      onData(items.length > 0 || includeInactive ? items : [SEED_BOOK]);
    },
    (err) => {
      if (onError) onError(err);
      onData([SEED_BOOK]);
    }
  );
}

export function subscribeQuizzes(
  includeInactive: boolean,
  onData: (quizzes: Quiz[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = includeInactive
    ? query(collection(db, 'quizzes'))
    : query(collection(db, 'quizzes'), where('isActive', '==', true));

  return onSnapshot(
    q,
    (snap) => {
      const items: Quiz[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          title: d.title,
          description: d.description || '',
          questionIds: Array.isArray(d.questionIds) ? d.questionIds : [],
          questionCount: Number(d.questionCount || 5),
          pointsPerQuestion: Number(d.pointsPerQuestion || 18),
          maxScore: Number(d.maxScore || 90),
          difficulty: (d.difficulty as QuizDifficultyFilter) || 'semua',
          isActive: Boolean(d.isActive),
          createdAt: toIsoString(d.createdAt),
          updatedAt: toIsoString(d.updatedAt),
        };
      });
      onData(items.length > 0 || includeInactive ? items : [SEED_QUIZ]);
    },
    (err) => {
      if (onError) onError(err);
      onData([SEED_QUIZ]);
    }
  );
}

export function subscribeQuestions(
  includeUnpublished: boolean,
  onData: (questions: Question[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = includeUnpublished
    ? query(collection(db, 'questions'))
    : query(collection(db, 'questions'), where('isPublished', '==', true));

  return onSnapshot(
    q,
    (snap) => {
      const items: Question[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          quizId: d.quizId,
          question: d.question,
          optionA: d.optionA,
          optionB: d.optionB,
          optionC: d.optionC,
          optionD: d.optionD,
          correctOption: d.correctOption,
          points: Number(d.points || 18),
          order: Number(d.order || 0),
          isPublished: Boolean(d.isPublished),
          difficulty: (d.difficulty as QuestionDifficulty) || 'sedang',
          chapter: d.chapter || '',
          explanation: d.explanation || '',
          createdAt: toIsoString(d.createdAt),
          updatedAt: toIsoString(d.updatedAt),
        };
      });
      items.sort((a, b) => a.order - b.order);
      onData(items.length > 0 || includeUnpublished ? items : SEED_QUESTIONS);
    },
    (err) => {
      if (onError) onError(err);
      onData(SEED_QUESTIONS);
    }
  );
}

export function subscribeStudents(
  isTeacher: boolean,
  onData: (students: Student[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  if (!auth.currentUser) {
    onData(isTeacher ? [] : getLocalFallbackStudents());
    return () => undefined;
  }

  const q = isTeacher
    ? query(collection(db, 'students'))
    : query(collection(db, 'leaderboard'), where('className', '==', 'V'));

  return onSnapshot(
    q,
    (snap) => {
      const remote: Student[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        const name = String(d.name || 'Siswa');
        return {
          id: docSnap.id,
          authUid: isTeacher ? String(d.authUid || '') : '',
          authorizedUids: isTeacher && Array.isArray(d.authorizedUids)
            ? (d.authorizedUids as string[])
            : undefined,
          studentCode: isTeacher ? String(d.studentCode || '') : '',
          name,
          normalizedName: isTeacher
            ? String(d.normalizedName || normalizeStudentName(name))
            : normalizeStudentName(name),
          className: String(d.className || 'V'),
          bestScore: Number(d.bestScore || 0),
          averageScore: Number(d.averageScore || 0),
          totalScore: Number(d.totalScore || 0),
          quizCount: Number(d.quizCount || 0),
          createdAt: toIsoString(d.createdAt || d.updatedAt),
          updatedAt: toIsoString(d.updatedAt),
        };
      });
      const local = isTeacher ? [] : getLocalFallbackStudents();
      const mergedMap = new Map<string, Student>();
      for (const s of remote) mergedMap.set(s.id, s);
      for (const s of local) {
        if (!mergedMap.has(s.id)) mergedMap.set(s.id, s);
      }
      const list = Array.from(mergedMap.values()).sort((a, b) =>
        b.updatedAt.localeCompare(a.updatedAt)
      );
      onData(list);
    },
    (err) => {
      if (onError) onError(err);
      onData(isTeacher ? [] : getLocalFallbackStudents());
    }
  );
}

export function subscribeMyStudentProfile(
  studentId: string,
  mode: 'firebase' | 'local-fallback',
  onData: (student: Student | null) => void
): Unsubscribe {
  if (!studentId || mode === 'local-fallback' || !auth.currentUser) {
    onData(null);
    return () => undefined;
  }
  return onSnapshot(
    doc(db, 'students', studentId),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      const d = snap.data();
      onData({
        id: snap.id,
        authUid: String(d.authUid || ''),
        authorizedUids: Array.isArray(d.authorizedUids)
          ? (d.authorizedUids as string[])
          : undefined,
        studentCode: String(d.studentCode || ''),
        name: String(d.name || ''),
        normalizedName: String(d.normalizedName || ''),
        className: String(d.className || 'V'),
        bestScore: Number(d.bestScore || 0),
        averageScore: Number(d.averageScore || 0),
        totalScore: Number(d.totalScore || 0),
        quizCount: Number(d.quizCount || 0),
        createdAt: toIsoString(d.createdAt),
        updatedAt: toIsoString(d.updatedAt),
      });
    },
    () => {
      onData(null);
    }
  );
}

export function subscribeResults(
  isTeacher: boolean,
  authUid: string | null,
  onData: (results: QuizResult[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  if (!isTeacher && !authUid) {
    onData(getLocalFallbackResults());
    return () => undefined;
  }
  const q = isTeacher
    ? query(collection(db, 'results'))
    : query(collection(db, 'results'), where('authUid', '==', authUid));
  return onSnapshot(
    q,
    (snap) => {
      const remote: QuizResult[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          studentId: d.studentId,
          authUid: d.authUid,
          studentName: d.studentName,
          className: d.className,
          quizId: d.quizId,
          quizTitle: d.quizTitle,
          score: Number(d.score || 0),
          correctCount: Number(d.correctCount || 0),
          wrongCount: Number(d.wrongCount || 0),
          totalQuestions: Number(d.totalQuestions || 0),
          percentage: Number(d.percentage || 0),
          answers: Array.isArray(d.answers) ? d.answers : [],
          createdAt: toIsoString(d.createdAt),
        };
      });
      const local = isTeacher ? [] : getLocalFallbackResults();
      const mergedMap = new Map<string, QuizResult>();
      for (const r of remote) mergedMap.set(r.id, r);
      for (const r of local) {
        if (!mergedMap.has(r.id)) mergedMap.set(r.id, r);
      }
      const list = Array.from(mergedMap.values()).sort((a, b) =>
        b.createdAt.localeCompare(a.createdAt)
      );
      onData(list);
    },
    (err) => {
      if (onError) onError(err);
      onData(isTeacher ? [] : getLocalFallbackResults());
    }
  );
}

export function subscribeReflections(
  isTeacher: boolean,
  authUid: string | null,
  onData: (reflections: Reflection[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  if (!isTeacher && !authUid) {
    onData(getLocalFallbackReflections());
    return () => undefined;
  }
  const q = isTeacher
    ? query(collection(db, 'reflections'))
    : query(collection(db, 'reflections'), where('authUid', '==', authUid));

  return onSnapshot(
    q,
    (snap) => {
      const remote: Reflection[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          studentId: d.studentId,
          authUid: d.authUid,
          studentName: d.studentName,
          className: d.className,
          topic: d.topic,
          content: d.content,
          createdAt: toIsoString(d.createdAt),
        };
      });
      const local = isTeacher ? [] : getLocalFallbackReflections();
      const mergedMap = new Map<string, Reflection>();
      for (const r of remote) mergedMap.set(r.id, r);
      for (const r of local) {
        if (!mergedMap.has(r.id)) mergedMap.set(r.id, r);
      }
      const sorted = Array.from(mergedMap.values()).sort((a, b) =>
        b.createdAt.localeCompare(a.createdAt)
      );
      onData(sorted);
    },
    (err) => {
      if (onError) onError(err);
      onData(isTeacher ? [] : getLocalFallbackReflections());
    }
  );
}

export function subscribeReadingProgress(
  studentId: string,
  mode: 'firebase' | 'local-fallback',
  onData: (progress: ReadingProgress | null) => void
): Unsubscribe {
  if (!studentId) {
    onData(null);
    return () => undefined;
  }
  if (mode === 'local-fallback' || !auth.currentUser) {
    onData(getLocalFallbackProgress(studentId));
    return () => undefined;
  }
  return onSnapshot(
    doc(db, 'reading_progress', studentId),
    (snap) => {
      if (!snap.exists()) {
        onData(getLocalFallbackProgress(studentId));
        return;
      }
      const d = snap.data();
      onData({
        id: snap.id,
        studentId: d.studentId,
        authUid: d.authUid,
        bookId: d.bookId,
        lastPage: Number(d.lastPage || 1),
        totalPages: Number(d.totalPages || 1),
        completedMaterialIds: Array.isArray(d.completedMaterialIds)
          ? d.completedMaterialIds
          : [],
        updatedAt: toIsoString(d.updatedAt),
      });
    },
    () => {
      onData(getLocalFallbackProgress(studentId));
    }
  );
}

// =========================================================
// Student Actions
// =========================================================
export async function saveQuizAttempt(
  session: StudentSession,
  currentStudent: Student | undefined,
  quiz: Quiz,
  resultPayload: Omit<QuizResult, 'id' | 'studentId' | 'authUid' | 'studentName' | 'className' | 'quizId' | 'quizTitle' | 'createdAt'>
): Promise<QuizResult> {
  const resultId = generateDocId('res');
  const nowIso = new Date().toISOString();
  const baseStudent: Pick<Student, 'bestScore' | 'totalScore' | 'quizCount'> = currentStudent || {
    bestScore: 0,
    totalScore: 0,
    quizCount: 0,
  };
  const updatedStats = computeUpdatedStudentSummary(baseStudent, resultPayload.score);

  const savedRecord: QuizResult = {
    id: resultId,
    studentId: session.studentId,
    authUid: session.authUid,
    studentName: session.name,
    className: session.className,
    quizId: quiz.id,
    quizTitle: truncateForSchema(quiz.title, 180),
    score: resultPayload.score,
    correctCount: resultPayload.correctCount,
    wrongCount: resultPayload.wrongCount,
    totalQuestions: resultPayload.totalQuestions,
    percentage: resultPayload.percentage,
    answers: resultPayload.answers,
    createdAt: nowIso,
  };

  if (session.mode === 'firebase' && auth.currentUser) {
    let quizMissing = false;
    try {
      const quizSnap = await getDoc(doc(db, 'quizzes', quiz.id));
      if (!quizSnap.exists()) {
        quizMissing = true;
      } else {
        const studentSnap = await getDoc(doc(db, 'students', session.studentId));
        if (!studentSnap.exists()) {
          await ensureStudentDocInFirestore(
            session.name,
            session.className,
            auth.currentUser.uid,
            session.studentId
          );
        }

        await setDoc(doc(db, 'results', resultId), {
          id: resultId,
          studentId: session.studentId,
          authUid: auth.currentUser.uid,
          studentName: truncateForSchema(session.name, 100),
          className: truncateForSchema(session.className, 20),
          quizId: quiz.id,
          quizTitle: truncateForSchema(quiz.title, 180),
          score: resultPayload.score,
          correctCount: resultPayload.correctCount,
          wrongCount: resultPayload.wrongCount,
          totalQuestions: resultPayload.totalQuestions,
          percentage: resultPayload.percentage,
          answers: resultPayload.answers,
          createdAt: serverTimestamp(),
        });

        await updateDoc(doc(db, 'students', session.studentId), {
          authUid: auth.currentUser.uid,
          bestScore: updatedStats.bestScore,
          averageScore: updatedStats.averageScore,
          totalScore: updatedStats.totalScore,
          quizCount: updatedStats.quizCount,
          updatedAt: serverTimestamp(),
        });

        const lbRef = doc(db, 'leaderboard', session.studentId);
        const lbSnap = await getDoc(lbRef);
        if (lbSnap.exists()) {
          await updateDoc(lbRef, {
            bestScore: updatedStats.bestScore,
            averageScore: updatedStats.averageScore,
            totalScore: updatedStats.totalScore,
            quizCount: updatedStats.quizCount,
            updatedAt: serverTimestamp(),
          });
        }
        return savedRecord;
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'results');
    }
    if (quizMissing) {
      throw new Error(
        'Kuis belum disinkronkan di Firestore. Minta guru masuk ke Panel Guru minimal sekali untuk menginisialisasi data kuis online.'
      );
    }
  }

  // Fallback lokal bila mode lokal
  const existingResults = getLocalFallbackResults();
  writeLocalJson(LOCAL_RESULTS_KEY, [savedRecord, ...existingResults]);

  const localStudents = getLocalFallbackStudents();
  const idx = localStudents.findIndex((s) => s.id === session.studentId);
  if (idx >= 0) {
    localStudents[idx] = {
      ...localStudents[idx],
      ...updatedStats,
      updatedAt: nowIso,
    };
  } else {
    localStudents.unshift({
      id: session.studentId,
      authUid: session.authUid,
      authorizedUids: [session.authUid],
      studentCode: session.studentCode || generateStudentCode(6),
      name: session.name,
      normalizedName: normalizeStudentName(session.name),
      className: session.className,
      ...updatedStats,
      createdAt: nowIso,
      updatedAt: nowIso,
    });
  }
  writeLocalJson(LOCAL_STUDENTS_KEY, localStudents);
  return savedRecord;
}

export async function saveStudentReflection(
  session: StudentSession,
  topic: string,
  content: string
): Promise<Reflection> {
  const reflectionId = generateDocId('ref');
  const nowIso = new Date().toISOString();
  const cleanTopic = truncateForSchema(topic, 150);
  const cleanContent = truncateForSchema(content, 2000);

  const record: Reflection = {
    id: reflectionId,
    studentId: session.studentId,
    authUid: session.authUid,
    studentName: session.name,
    className: session.className,
    topic: cleanTopic,
    content: cleanContent,
    createdAt: nowIso,
  };

  if (session.mode === 'firebase' && auth.currentUser) {
    try {
      const studentSnap = await getDoc(doc(db, 'students', session.studentId));
      if (!studentSnap.exists()) {
        await ensureStudentDocInFirestore(
          session.name,
          session.className,
          auth.currentUser.uid,
          session.studentId
        );
      }
      await setDoc(doc(db, 'reflections', reflectionId), {
        id: reflectionId,
        studentId: session.studentId,
        authUid: auth.currentUser.uid,
        studentName: truncateForSchema(session.name, 100),
        className: truncateForSchema(session.className, 20),
        topic: cleanTopic,
        content: cleanContent,
        createdAt: serverTimestamp(),
      });
      return record;
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'reflections');
    }
  }

  const local = getLocalFallbackReflections();
  writeLocalJson(LOCAL_REFLECTIONS_KEY, [record, ...local]);
  return record;
}

export async function saveReadingProgressState(
  session: StudentSession,
  payload: {
    bookId: string;
    lastPage: number;
    totalPages: number;
    completedMaterialIds: string[];
  }
): Promise<ReadingProgress> {
  const nowIso = new Date().toISOString();
  const clampedPage = Math.max(1, Math.min(payload.lastPage, Math.max(1, payload.totalPages)));
  const boundedMaterials = payload.completedMaterialIds.slice(0, 100);

  const record: ReadingProgress = {
    id: session.studentId,
    studentId: session.studentId,
    authUid: session.authUid,
    bookId: payload.bookId,
    lastPage: clampedPage,
    totalPages: Math.max(1, payload.totalPages),
    completedMaterialIds: boundedMaterials,
    updatedAt: nowIso,
  };

  if (session.mode === 'firebase' && auth.currentUser) {
    try {
      const studentSnap = await getDoc(doc(db, 'students', session.studentId));
      if (!studentSnap.exists()) {
        await ensureStudentDocInFirestore(
          session.name,
          session.className,
          auth.currentUser.uid,
          session.studentId
        );
      }
      const refDoc = doc(db, 'reading_progress', session.studentId);
      const existingSnap = await getDoc(refDoc);
      if (existingSnap.exists()) {
        await updateDoc(refDoc, {
          authUid: auth.currentUser.uid,
          bookId: payload.bookId,
          lastPage: clampedPage,
          totalPages: Math.max(1, payload.totalPages),
          completedMaterialIds: boundedMaterials,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(refDoc, {
          id: session.studentId,
          studentId: session.studentId,
          authUid: auth.currentUser.uid,
          bookId: payload.bookId,
          lastPage: clampedPage,
          totalPages: Math.max(1, payload.totalPages),
          completedMaterialIds: boundedMaterials,
          updatedAt: serverTimestamp(),
        });
      }
      return record;
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'reading_progress');
    }
  }

  const all = readLocalJson<Record<string, ReadingProgress>>(LOCAL_PROGRESS_KEY, {});
  all[session.studentId] = record;
  writeLocalJson(LOCAL_PROGRESS_KEY, all);
  return record;
}

// =========================================================
// Teacher / Admin CRUD Actions
// =========================================================
export async function upsertStudentByTeacher(input: {
  id?: string;
  name: string;
  className: string;
}): Promise<{ studentCode: string }> {
  const cleanName = truncateForSchema(input.name.replace(/\s+/g, ' '), 100);
  const cleanClass = truncateForSchema(input.className || 'V', 20);
  const normalizedName = normalizeStudentName(cleanName);
  const id = input.id || buildStudentId(cleanName, cleanClass);

  try {
    const refDoc = doc(db, 'students', id);
    const snap = await getDoc(refDoc);

    if (snap.exists()) {
      if (!input.id) {
        throw new Error(
          `Siswa "${cleanName}" (Kelas ${cleanClass}) sudah terdaftar. Gunakan data yang sudah ada untuk mencegah duplikasi.`
        );
      }
      const existingData = snap.data();
      const existingCode = String(existingData.studentCode || '') || (await generateUniqueStudentCode());
      const existingUids =
        Array.isArray(existingData.authorizedUids) && existingData.authorizedUids.length > 0
          ? (existingData.authorizedUids as string[])
          : [String(existingData.authUid || id)];

      await updateDoc(refDoc, {
        name: cleanName,
        normalizedName,
        className: cleanClass,
        studentCode: existingCode,
        authorizedUids: existingUids,
        updatedAt: serverTimestamp(),
      });

      const lbRef = doc(db, 'leaderboard', id);
      const lbSnap = await getDoc(lbRef);
      if (lbSnap.exists()) {
        await updateDoc(lbRef, {
          name: cleanName,
          className: cleanClass,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(lbRef, {
          id,
          name: cleanName,
          className: cleanClass,
          bestScore: Number(existingData.bestScore || 0),
          averageScore: Number(existingData.averageScore || 0),
          totalScore: Number(existingData.totalScore || 0),
          quizCount: Number(existingData.quizCount || 0),
          updatedAt: serverTimestamp(),
        });
      }
      return { studentCode: existingCode };
    }

    const studentCode = await generateUniqueStudentCode();
    const initialAuthUid = auth.currentUser?.uid || id;
    const batch = writeBatch(db);

    batch.set(refDoc, {
      id,
      authUid: initialAuthUid,
      authorizedUids: [initialAuthUid],
      studentCode,
      name: cleanName,
      normalizedName,
      className: cleanClass,
      bestScore: 0,
      averageScore: 0,
      totalScore: 0,
      quizCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'student_codes', studentCode), {
      code: studentCode,
      studentId: id,
      authUid: initialAuthUid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'leaderboard', id), {
      id,
      name: cleanName,
      className: cleanClass,
      bestScore: 0,
      averageScore: 0,
      totalScore: 0,
      quizCount: 0,
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
    return { studentCode };
  } catch (err) {
    if (err instanceof Error && err.message.includes('sudah terdaftar')) {
      throw err;
    }
    handleFirestoreError(err, OperationType.WRITE, `students/${id}`);
  }
}

export async function deleteStudentByTeacher(
  studentId: string
): Promise<{ deletedResults: number; deletedReflections: number }> {
  try {
    const stRef = doc(db, 'students', studentId);
    const [stSnap, resultsSnap, reflectionsSnap, codesSnap] = await Promise.all([
      getDoc(stRef),
      getDocs(query(collection(db, 'results'), where('studentId', '==', studentId))),
      getDocs(
        query(collection(db, 'reflections'), where('studentId', '==', studentId))
      ),
      getDocs(
        query(collection(db, 'student_codes'), where('studentId', '==', studentId))
      ),
    ]);

    const studentCode = stSnap.exists() ? String(stSnap.data().studentCode || '') : '';
    const refMap = new Map<string, ReturnType<typeof doc>>();

    const addRef = (refItem: ReturnType<typeof doc>) => {
      refMap.set(refItem.path, refItem);
    };

    addRef(stRef);
    addRef(doc(db, 'leaderboard', studentId));
    addRef(doc(db, 'reading_progress', studentId));
    if (studentCode && isValidStudentCodeFormat(studentCode)) {
      addRef(doc(db, 'student_codes', studentCode));
    }
    codesSnap.docs.forEach((d) => addRef(d.ref));
    resultsSnap.docs.forEach((d) => addRef(d.ref));
    reflectionsSnap.docs.forEach((d) => addRef(d.ref));

    const refChunks = chunkArray(Array.from(refMap.values()), 400);
    for (const refs of refChunks) {
      const batch = writeBatch(db);
      refs.forEach((refItem) => batch.delete(refItem));
      await batch.commit();
    }

    clearLocalStudentRecords(studentId);
    return {
      deletedResults: resultsSnap.size,
      deletedReflections: reflectionsSnap.size,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `students/${studentId}`);
  }
}

export async function upsertMaterialByTeacher(input: {
  id?: string;
  title: string;
  description: string;
  content: string;
  chapter: string;
  imageUrl?: string;
  bookPage?: number;
  status: MaterialStatus;
  order: number;
}): Promise<void> {
  const id = input.id || generateDocId('mat');
  const payload = {
    title: truncateForSchema(input.title, 160),
    description: truncateForSchema(input.description, 400),
    content: truncateForSchema(input.content, 20000),
    chapter: truncateForSchema(input.chapter, 80),
    ...(input.imageUrl ? { imageUrl: truncateForSchema(input.imageUrl, 500) } : {}),
    ...(typeof input.bookPage === 'number' && input.bookPage >= 1
      ? { bookPage: Math.min(1000, Math.floor(input.bookPage)) }
      : {}),
    status: input.status,
    order: Math.max(0, Math.min(1000, Number(input.order) || 1)),
  };

  try {
    const refDoc = doc(db, 'materials', id);
    const snap = await getDoc(refDoc);
    if (snap.exists()) {
      await updateDoc(refDoc, { ...payload, updatedAt: serverTimestamp() });
    } else {
      await setDoc(refDoc, {
        id,
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `materials/${id}`);
  }
}

export async function deleteMaterialByTeacher(materialId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'materials', materialId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `materials/${materialId}`);
  }
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Gagal membaca file PDF.'));
    reader.readAsDataURL(file);
  });
}

export async function uploadAndSaveBookByTeacher(input: {
  id?: string;
  title: string;
  description?: string;
  file?: File | null;
  existingFileName?: string;
  existingFileUrl?: string;
  totalPages: number;
  isActive: boolean;
}): Promise<void> {
  const id = input.id || generateDocId('book');
  let fileName = input.existingFileName || 'buku-pancasila.pdf';
  let fileUrl = input.existingFileUrl || '';

  if (input.file) {
    fileName = truncateForSchema(input.file.name, 180);
    // Coba unggah ke Firebase Storage terlebih dahulu
    try {
      const storageRef = ref(storage, `books/${id}/${Date.now()}-${fileName}`);
      await uploadBytes(storageRef, input.file, { contentType: 'application/pdf' });
      fileUrl = await getDownloadURL(storageRef);
    } catch {
      // Fallback aman ke Data URL bila Storage belum dikonfigurasi dan ukuran <= 600KB
      if (input.file.size > 600 * 1024) {
        throw new Error(
          'Firebase Storage belum aktif dan ukuran PDF melebihi 600 KB. Aktifkan Firebase Storage di Firebase Console atau unggah PDF di bawah 600 KB.'
        );
      }
      fileUrl = await fileToDataUrl(input.file);
    }
  }

  if (!fileUrl) {
    throw new Error('Silakan pilih file PDF buku terlebih dahulu.');
  }

  try {
    const refDoc = doc(db, 'books', id);
    const snap = await getDoc(refDoc);
    if (snap.exists()) {
      await updateDoc(refDoc, {
        title: truncateForSchema(input.title, 180),
        description: truncateForSchema(input.description || '', 500),
        fileName,
        fileUrl,
        totalPages: Math.max(1, Math.min(1000, Number(input.totalPages) || 1)),
        isActive: input.isActive,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(refDoc, {
        id,
        title: truncateForSchema(input.title, 180),
        description: truncateForSchema(input.description || '', 500),
        fileName,
        fileUrl,
        totalPages: Math.max(1, Math.min(1000, Number(input.totalPages) || 1)),
        isActive: input.isActive,
        uploadedBy: auth.currentUser?.uid || 'teacher',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `books/${id}`);
  }
}

export async function toggleBookActiveByTeacher(book: Book, isActive: boolean): Promise<void> {
  try {
    await updateDoc(doc(db, 'books', book.id), {
      isActive,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `books/${book.id}`);
  }
}

export async function deleteBookByTeacher(bookId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'books', bookId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `books/${bookId}`);
  }
}

export async function upsertQuestionByTeacher(
  input: Omit<Question, 'createdAt' | 'updatedAt' | 'id'> & { id?: string }
): Promise<string> {
  const id = input.id || generateDocId('soal');
  const payload = {
    quizId: input.quizId,
    question: truncateForSchema(input.question, 1000),
    optionA: truncateForSchema(input.optionA, 300),
    optionB: truncateForSchema(input.optionB, 300),
    optionC: truncateForSchema(input.optionC, 300),
    optionD: truncateForSchema(input.optionD, 300),
    correctOption: input.correctOption,
    points: Math.max(1, Math.min(100, Number(input.points) || 18)),
    order: Math.max(0, Math.min(500, Number(input.order) || 1)),
    isPublished: input.isPublished,
    difficulty: input.difficulty || 'sedang',
    chapter: truncateForSchema(input.chapter || '', 80),
    explanation: truncateForSchema(input.explanation || '', 600),
  };

  try {
    const refDoc = doc(db, 'questions', id);
    const snap = await getDoc(refDoc);
    if (snap.exists()) {
      await updateDoc(refDoc, { ...payload, updatedAt: serverTimestamp() });
    } else {
      await setDoc(refDoc, {
        id,
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `questions/${id}`);
  }
}

export async function toggleQuestionPublishedByTeacher(
  question: Question,
  isPublished: boolean
): Promise<void> {
  try {
    await updateDoc(doc(db, 'questions', question.id), {
      isPublished,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `questions/${question.id}`);
  }
}

export async function updateQuestionDifficultyByTeacher(
  question: Question,
  difficulty: QuestionDifficulty
): Promise<void> {
  try {
    await updateDoc(doc(db, 'questions', question.id), {
      difficulty,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `questions/${question.id}`);
  }
}

export async function saveGeneratedQuestionsBatch(
  drafts: GeneratedQuestionDraft[],
  targetQuiz: Quiz | undefined,
  attachToQuiz: boolean
): Promise<string[]> {
  const createdIds: string[] = [];
  for (const draft of drafts) {
    const id = await upsertQuestionByTeacher({
      quizId: draft.quizId,
      question: draft.question,
      optionA: draft.optionA,
      optionB: draft.optionB,
      optionC: draft.optionC,
      optionD: draft.optionD,
      correctOption: draft.correctOption,
      points: draft.points,
      order: draft.order,
      isPublished: draft.isPublished,
      difficulty: draft.difficulty,
      chapter: draft.chapter,
      explanation: draft.explanation,
    });
    createdIds.push(id);
  }

  if (attachToQuiz && targetQuiz && createdIds.length > 0) {
    const mergedIds = Array.from(new Set([...targetQuiz.questionIds, ...createdIds])).slice(0, 50);
    await upsertQuizByTeacher({
      id: targetQuiz.id,
      title: targetQuiz.title,
      description: targetQuiz.description,
      questionIds: mergedIds,
      pointsPerQuestion: targetQuiz.pointsPerQuestion,
      difficulty: targetQuiz.difficulty || 'semua',
      isActive: targetQuiz.isActive,
    });
  }

  return createdIds;
}

export async function deleteQuestionByTeacher(questionId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'questions', questionId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `questions/${questionId}`);
  }
}

export async function upsertQuizByTeacher(input: {
  id?: string;
  title: string;
  description: string;
  questionIds: string[];
  pointsPerQuestion: number;
  difficulty?: QuizDifficultyFilter;
  isActive: boolean;
}): Promise<void> {
  const id = input.id || generateDocId('quiz');
  const cleanIds = input.questionIds.slice(0, 50);
  const questionCount = Math.max(1, cleanIds.length || 5);
  const pts = Math.max(1, Math.min(100, Number(input.pointsPerQuestion) || 18));
  const maxScore = questionCount * pts;
  const difficulty = input.difficulty || 'semua';

  try {
    const refDoc = doc(db, 'quizzes', id);
    const snap = await getDoc(refDoc);
    if (snap.exists()) {
      await updateDoc(refDoc, {
        title: truncateForSchema(input.title, 180),
        description: truncateForSchema(input.description, 600),
        questionIds: cleanIds,
        questionCount,
        pointsPerQuestion: pts,
        maxScore,
        difficulty,
        isActive: input.isActive,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(refDoc, {
        id,
        title: truncateForSchema(input.title, 180),
        description: truncateForSchema(input.description, 600),
        questionIds: cleanIds,
        questionCount,
        pointsPerQuestion: pts,
        maxScore,
        difficulty,
        isActive: input.isActive,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `quizzes/${id}`);
  }
}

export async function toggleQuizActiveByTeacher(quiz: Quiz, isActive: boolean): Promise<void> {
  try {
    await updateDoc(doc(db, 'quizzes', quiz.id), {
      isActive,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `quizzes/${quiz.id}`);
  }
}

export async function deleteQuizByTeacher(quizId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'quizzes', quizId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `quizzes/${quizId}`);
  }
}

export async function deleteReflectionByTeacher(reflectionId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'reflections', reflectionId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `reflections/${reflectionId}`);
  }
}
