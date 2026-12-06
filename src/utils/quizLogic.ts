import type {
  LeaderboardEntry,
  Material,
  OptionKey,
  Question,
  QuestionDifficulty,
  Quiz,
  QuizAnswerRecord,
  QuizDifficultyFilter,
  QuizResult,
  Student,
} from '../types/edu';

export const DEFAULT_POINTS_PER_QUESTION = 18;
export const DEFAULT_QUESTION_COUNT = 5;
export const DEFAULT_MAX_SCORE = 90;

export const VALID_ID_REGEX = /^[a-zA-Z0-9_-]+$/;

export const DIFFICULTY_META: Record<
  QuestionDifficulty,
  { label: string; colorHex: string; bgHex: string; description: string }
> = {
  mudah: {
    label: 'Mudah',
    colorHex: '#117A54',
    bgHex: '#EAF9F3',
    description: 'Pemahaman konsep dasar dan hafalan inti buku.',
  },
  sedang: {
    label: 'Sedang',
    colorHex: '#063B8F',
    bgHex: '#EAF4FF',
    description: 'Penerapan nilai Pancasila, norma, dan keragaman di kehidupan nyata.',
  },
  sulit: {
    label: 'Sulit',
    colorHex: '#B71818',
    bgHex: '#FEECEC',
    description: 'Analisis kasus, kronologi sejarah, dan penalaran tingkat lanjut.',
  },
};

export const QUIZ_DIFFICULTY_LABELS: Record<QuizDifficultyFilter, string> = {
  semua: 'Campuran (Semua Tingkat)',
  mudah: 'Tingkat Mudah',
  sedang: 'Tingkat Sedang',
  sulit: 'Tingkat Sulit',
};

export function resolveActiveQuestionsForQuiz(
  quiz: Pick<Quiz, 'id' | 'questionIds' | 'difficulty'>,
  allQuestions: Question[]
): Question[] {
  const byId = new Map(allQuestions.map((q) => [q.id, q]));
  const orderedFromIds = quiz.questionIds
    .map((id) => byId.get(id))
    .filter((q): q is Question => Boolean(q && q.isPublished));

  const baseList =
    orderedFromIds.length > 0
      ? orderedFromIds
      : allQuestions
          .filter((q) => q.quizId === quiz.id && q.isPublished)
          .sort((a, b) => a.order - b.order);

  const filter = quiz.difficulty || 'semua';
  if (filter === 'semua') {
    return baseList;
  }

  return baseList.filter((q) => (q.difficulty || 'sedang') === filter);
}

export function sanitizeId(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96);
  return cleaned || `item-${Date.now()}`;
}

export function normalizeStudentName(name: string): string {
  return name.trim().replace(/\s+/g, ' ').toLowerCase();
}

export function buildStudentId(name: string, className: string): string {
  const base = sanitizeId(`${normalizeStudentName(name)}-${className.trim().toLowerCase()}`);
  return base.slice(0, 120);
}

export function generateDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return sanitizeId(`${prefix}-${Date.now()}-${rand}`);
}

const STUDENT_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateStudentCode(length = 6): string {
  let body = '';
  const cryptoObj = typeof globalThis !== 'undefined' ? globalThis.crypto : undefined;
  if (cryptoObj && typeof cryptoObj.getRandomValues === 'function') {
    const bytes = new Uint8Array(length);
    cryptoObj.getRandomValues(bytes);
    for (let i = 0; i < length; i += 1) {
      body += STUDENT_CODE_ALPHABET[bytes[i] % STUDENT_CODE_ALPHABET.length];
    }
  } else {
    for (let i = 0; i < length; i += 1) {
      body += STUDENT_CODE_ALPHABET[Math.floor(Math.random() * STUDENT_CODE_ALPHABET.length)];
    }
  }
  return `EP-${body}`;
}

export function normalizeStudentCode(raw: string): string {
  const cleaned = raw.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
  if (!cleaned) return '';
  const withoutPrefix = cleaned.startsWith('EP-')
    ? cleaned.slice(3)
    : cleaned.startsWith('EP') && cleaned.length >= 6
      ? cleaned.slice(2).replace(/-/g, '')
      : cleaned.replace(/-/g, '');
  const alphanumericOnly = withoutPrefix.replace(/[^A-Z0-9]/g, '').slice(0, 12);
  return alphanumericOnly ? `EP-${alphanumericOnly}` : '';
}

export function isValidStudentCodeFormat(code: string): boolean {
  return /^EP-[A-Z0-9]{3,13}$/.test(code);
}

export function generateTeacherInviteCode(length = 6): string {
  let body = '';
  const cryptoObj = typeof globalThis !== 'undefined' ? globalThis.crypto : undefined;
  if (cryptoObj && typeof cryptoObj.getRandomValues === 'function') {
    const bytes = new Uint8Array(length);
    cryptoObj.getRandomValues(bytes);
    for (let i = 0; i < length; i += 1) {
      body += STUDENT_CODE_ALPHABET[bytes[i] % STUDENT_CODE_ALPHABET.length];
    }
  } else {
    for (let i = 0; i < length; i += 1) {
      body += STUDENT_CODE_ALPHABET[Math.floor(Math.random() * STUDENT_CODE_ALPHABET.length)];
    }
  }
  return `GURU-${body}`;
}

export function normalizeTeacherInviteCode(raw: string): string {
  const cleaned = raw.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
  if (!cleaned) return '';
  const withoutPrefix = cleaned.startsWith('GURU-')
    ? cleaned.slice(5)
    : cleaned.startsWith('GURU') && cleaned.length >= 8
      ? cleaned.slice(4).replace(/-/g, '')
      : cleaned.replace(/-/g, '');
  const alphanumericOnly = withoutPrefix.replace(/[^A-Z0-9]/g, '').slice(0, 12);
  return alphanumericOnly ? `GURU-${alphanumericOnly}` : '';
}

export function isValidTeacherInviteCodeFormat(code: string): boolean {
  return /^GURU-[A-Z0-9]{4,12}$/.test(code);
}

export function getPredicateFromScore(score: number, maxScore = DEFAULT_MAX_SCORE): string {
  const pct = maxScore > 0 ? (score / maxScore) * 100 : 0;
  if (pct >= 85) return 'Sangat Baik';
  if (pct >= 70) return 'Baik';
  if (pct >= 50) return 'Cukup';
  return 'Perlu Bimbingan';
}

export function getEncouragingMessage(percentage: number): string {
  if (percentage >= 90) {
    return 'Luar biasa! Kamu menguasai seluruh materi Pendidikan Pancasila dengan sangat baik.';
  }
  if (percentage >= 75) {
    return 'Hebat! Kamu sudah memahami materi dengan baik.';
  }
  if (percentage >= 50) {
    return 'Bagus! Terus pelajari materi agar nilaimu semakin meningkat.';
  }
  return 'Tetap semangat belajar! Baca kembali materi dan coba kerjakan kuis lagi.';
}

export interface ScoredAttempt {
  score: number;
  correctCount: number;
  wrongCount: number;
  totalQuestions: number;
  maxScore: number;
  percentage: number;
  predicate: string;
  feedbackMessage: string;
  answers: QuizAnswerRecord[];
}

export function scoreQuizAttempt(
  questions: Question[],
  selectedAnswers: Record<string, OptionKey | ''>,
  pointsPerQuestion = DEFAULT_POINTS_PER_QUESTION
): ScoredAttempt {
  const totalQuestions = questions.length;
  let correctCount = 0;
  let score = 0;
  let maxScore = 0;

  const answers: QuizAnswerRecord[] = questions.map((q) => {
    const pts = Number.isFinite(q.points) && q.points > 0 ? q.points : pointsPerQuestion;
    maxScore += pts;
    const selected = selectedAnswers[q.id] ?? '';
    const isCorrect = selected !== '' && selected === q.correctOption;
    if (isCorrect) {
      correctCount += 1;
      score += pts;
    }
    return {
      questionId: q.id,
      selectedOption: selected,
      correctOption: q.correctOption,
      isCorrect,
      pointsEarned: isCorrect ? pts : 0,
    };
  });

  const wrongCount = totalQuestions - correctCount;
  const percentage = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
  const predicate = getPredicateFromScore(score, maxScore || DEFAULT_MAX_SCORE);
  const feedbackMessage = getEncouragingMessage(percentage);

  return {
    score,
    correctCount,
    wrongCount,
    totalQuestions,
    maxScore,
    percentage,
    predicate,
    feedbackMessage,
    answers,
  };
}

export function computeUpdatedStudentSummary(
  student: Pick<Student, 'bestScore' | 'totalScore' | 'quizCount'>,
  newScore: number
): Pick<Student, 'bestScore' | 'totalScore' | 'quizCount' | 'averageScore'> {
  const quizCount = (student.quizCount || 0) + 1;
  const totalScore = (student.totalScore || 0) + newScore;
  const bestScore = Math.max(student.bestScore || 0, newScore);
  const averageScore = Number((totalScore / quizCount).toFixed(1));
  return { bestScore, totalScore, quizCount, averageScore };
}

export function rankLeaderboard(students: Student[]): LeaderboardEntry[] {
  const sorted = [...students].sort((a, b) => {
    if (b.bestScore !== a.bestScore) return b.bestScore - a.bestScore;
    if (b.averageScore !== a.averageScore) return b.averageScore - a.averageScore;
    if (b.quizCount !== a.quizCount) return b.quizCount - a.quizCount;
    return a.name.localeCompare(b.name, 'id');
  });

  return sorted.map((s, idx) => ({
    rank: idx + 1,
    studentId: s.id,
    name: s.name,
    className: s.className,
    bestScore: s.bestScore,
    averageScore: s.averageScore,
    quizCount: s.quizCount,
    predicate: s.quizCount > 0 ? getPredicateFromScore(s.bestScore, DEFAULT_MAX_SCORE) : 'Belum Kuis',
  }));
}

export interface TeacherAnalytics {
  totalStudents: number;
  totalMaterials: number;
  publishedMaterials: number;
  totalQuizzes: number;
  totalAttempts: number;
  averageScore: number;
  scoreDistribution: { label: string; count: number; color: string }[];
  recentAttemptsByDay: { label: string; count: number; avgScore: number }[];
}

export function computeTeacherAnalytics(
  students: Student[],
  materials: Material[],
  quizzes: Quiz[],
  results: QuizResult[]
): TeacherAnalytics {
  const totalStudents = students.length;
  const totalMaterials = materials.length;
  const publishedMaterials = materials.filter((m) => m.status === 'published').length;
  const totalQuizzes = quizzes.length;
  const totalAttempts = results.length;

  const averageScore =
    totalAttempts > 0
      ? Number((results.reduce((acc, r) => acc + r.score, 0) / totalAttempts).toFixed(1))
      : 0;

  const buckets = [
    { label: '75–90 (Sangat Baik)', min: 75, max: 1000, count: 0, color: '#18A673' },
    { label: '55–74 (Baik)', min: 55, max: 74, count: 0, color: '#0757C9' },
    { label: '36–54 (Cukup)', min: 36, max: 54, count: 0, color: '#F5B700' },
    { label: '0–35 (Perlu Bimbingan)', min: 0, max: 35, count: 0, color: '#E52424' },
  ];

  for (const r of results) {
    const target = buckets.find((b) => r.score >= b.min && r.score <= b.max);
    if (target) target.count += 1;
  }

  const dayMap = new Map<string, { total: number; sum: number }>();
  for (const r of results) {
    const d = new Date(r.createdAt);
    const label = Number.isNaN(d.getTime())
      ? 'Hari Ini'
      : d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' });
    const prev = dayMap.get(label) || { total: 0, sum: 0 };
    dayMap.set(label, { total: prev.total + 1, sum: prev.sum + r.score });
  }

  const recentAttemptsByDay = Array.from(dayMap.entries())
    .slice(0, 6)
    .map(([label, v]) => ({
      label,
      count: v.total,
      avgScore: Number((v.sum / v.total).toFixed(1)),
    }));

  return {
    totalStudents,
    totalMaterials,
    publishedMaterials,
    totalQuizzes,
    totalAttempts,
    averageScore,
    scoreDistribution: buckets.map(({ label, count, color }) => ({ label, count, color })),
    recentAttemptsByDay,
  };
}

export function formatIndonesianDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function truncateForSchema(value: string, maxLength: number): string {
  const trimmed = value.trim();
  return trimmed.length > maxLength ? trimmed.slice(0, maxLength) : trimmed;
}

export interface QuizOptionTheme {
  key: OptionKey;
  label: string;
  shape: 'diamond' | 'triangle' | 'circle' | 'square';
  accentHex: string;
  borderHex: string;
  lightBgHex: string;
  textOnAccentHex: string;
}

export const QUIZ_OPTION_THEMES: Record<OptionKey, QuizOptionTheme> = {
  A: {
    key: 'A',
    label: 'Pilihan A',
    shape: 'diamond',
    accentHex: '#0757C9',
    borderHex: '#054199',
    lightBgHex: '#EAF4FF',
    textOnAccentHex: '#FFFFFF',
  },
  B: {
    key: 'B',
    label: 'Pilihan B',
    shape: 'triangle',
    accentHex: '#D97706',
    borderHex: '#B45309',
    lightBgHex: '#FFF6DF',
    textOnAccentHex: '#FFFFFF',
  },
  C: {
    key: 'C',
    label: 'Pilihan C',
    shape: 'circle',
    accentHex: '#18A673',
    borderHex: '#117E56',
    lightBgHex: '#EAF9F3',
    textOnAccentHex: '#FFFFFF',
  },
  D: {
    key: 'D',
    label: 'Pilihan D',
    shape: 'square',
    accentHex: '#E52424',
    borderHex: '#B71818',
    lightBgHex: '#FEECEC',
    textOnAccentHex: '#FFFFFF',
  },
};

export function formatQuizDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(Number.isFinite(totalSeconds) ? totalSeconds : 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export interface QuizRankBadge {
  title: string;
  subtitle: string;
  tier: 'gold' | 'silver' | 'bronze' | 'starter';
}

export function getQuizRankBadge(percentage: number): QuizRankBadge {
  if (percentage >= 90) {
    return {
      title: 'Juara Pancasila!',
      subtitle: 'Penampilan sempurna, kamu menguasai seluruh materi!',
      tier: 'gold',
    };
  }
  if (percentage >= 70) {
    return {
      title: 'Bintang Kelas V!',
      subtitle: 'Keren! Pemahamanmu sudah sangat kuat.',
      tier: 'silver',
    };
  }
  if (percentage >= 50) {
    return {
      title: 'Pejuang Teladan!',
      subtitle: 'Bagus! Sedikit latihan lagi nilaimu bisa maksimal.',
      tier: 'bronze',
    };
  }
  return {
    title: 'Ayo Coba Lagi!',
    subtitle: 'Baca kembali ringkasan materi lalu ulangi kuisnya ya!',
    tier: 'starter',
  };
}

export function chunkArray<T>(items: T[], size: number): T[][] {
  const safeSize = Math.max(1, Math.floor(size) || 1);
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += safeSize) {
    chunks.push(items.slice(i, i + safeSize));
  }
  return chunks;
}

export interface StudentAchievementStatus {
  allMaterialsCompleted: boolean;
  perfectQuizAchieved: boolean;
  completedPublishedCount: number;
  totalPublishedCount: number;
  perfectQuizCount: number;
}

export function isPerfectQuizResult(
  result: Pick<QuizResult, 'percentage' | 'correctCount' | 'totalQuestions'>
): boolean {
  if (result.totalQuestions > 0 && result.correctCount >= result.totalQuestions) {
    return true;
  }
  return result.percentage >= 100;
}

export function computeStudentAchievements(
  publishedMaterials: Pick<Material, 'id'>[],
  completedMaterialIds: string[],
  myResults: Pick<QuizResult, 'percentage' | 'correctCount' | 'totalQuestions'>[]
): StudentAchievementStatus {
  const completedSet = new Set(completedMaterialIds);
  const totalPublishedCount = publishedMaterials.length;
  const completedPublishedCount = publishedMaterials.filter((m) =>
    completedSet.has(m.id)
  ).length;
  const allMaterialsCompleted =
    totalPublishedCount > 0 && completedPublishedCount === totalPublishedCount;

  const perfectQuizCount = myResults.filter(isPerfectQuizResult).length;
  const perfectQuizAchieved = perfectQuizCount > 0;

  return {
    allMaterialsCompleted,
    perfectQuizAchieved,
    completedPublishedCount,
    totalPublishedCount,
    perfectQuizCount,
  };
}


