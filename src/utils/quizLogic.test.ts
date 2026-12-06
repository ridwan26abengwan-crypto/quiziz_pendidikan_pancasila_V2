import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildStudentId,
  computeTeacherAnalytics,
  computeUpdatedStudentSummary,
  normalizeStudentName,
  rankLeaderboard,
  scoreQuizAttempt,
} from './quizLogic';
import type { Material, Question, Quiz, QuizResult, Student } from '../types/edu';

const sampleQuestions: Question[] = [
  {
    id: 'q1',
    quizId: 'quiz-1',
    question: 'Sila pertama Pancasila berbunyi?',
    optionA: 'Ketuhanan Yang Maha Esa',
    optionB: 'Persatuan Indonesia',
    optionC: 'Kemanusiaan yang Adil dan Beradab',
    optionD: 'Keadilan Sosial',
    correctOption: 'A',
    points: 18,
    order: 1,
    isPublished: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'q2',
    quizId: 'quiz-1',
    question: 'Lambang sila kedua adalah?',
    optionA: 'Bintang',
    optionB: 'Rantai Emas',
    optionC: 'Pohon Beringin',
    optionD: 'Padi dan Kapas',
    correctOption: 'B',
    points: 18,
    order: 2,
    isPublished: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'q3',
    quizId: 'quiz-1',
    question: 'Lambang sila ketiga adalah?',
    optionA: 'Bintang',
    optionB: 'Rantai',
    optionC: 'Pohon Beringin',
    optionD: 'Kepala Banteng',
    correctOption: 'C',
    points: 18,
    order: 3,
    isPublished: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'q4',
    quizId: 'quiz-1',
    question: 'Musyawarah mencerminkan sila ke?',
    optionA: 'Satu',
    optionB: 'Dua',
    optionC: 'Tiga',
    optionD: 'Empat',
    correctOption: 'D',
    points: 18,
    order: 4,
    isPublished: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'q5',
    quizId: 'quiz-1',
    question: 'Semboyan bangsa Indonesia adalah?',
    optionA: 'Bhinneka Tunggal Ika',
    optionB: 'Tut Wuri Handayani',
    optionC: 'Garuda Pancasila',
    optionD: 'Merdeka',
    correctOption: 'A',
    points: 18,
    order: 5,
    isPublished: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
];

test('normalizeStudentName & buildStudentId menghasilkan ID aman dan konsisten', () => {
  assert.equal(normalizeStudentName('  Ahmad   Fadli '), 'ahmad fadli');
  assert.equal(buildStudentId('Ahmad Fadli', 'V'), 'ahmad-fadli-v');
});

test('scoreQuizAttempt menghitung 5 soal x 18 poin = 90 dengan akurat', () => {
  const full = scoreQuizAttempt(sampleQuestions, {
    q1: 'A',
    q2: 'B',
    q3: 'C',
    q4: 'D',
    q5: 'A',
  });
  assert.equal(full.score, 90);
  assert.equal(full.correctCount, 5);
  assert.equal(full.wrongCount, 0);
  assert.equal(full.percentage, 100);
  assert.equal(full.predicate, 'Sangat Baik');

  const fourRight = scoreQuizAttempt(sampleQuestions, {
    q1: 'A',
    q2: 'B',
    q3: 'C',
    q4: 'D',
    q5: 'B',
  });
  assert.equal(fourRight.score, 72);
  assert.equal(fourRight.correctCount, 4);
  assert.equal(fourRight.wrongCount, 1);
  assert.equal(fourRight.percentage, 80);

  const zeroRight = scoreQuizAttempt(sampleQuestions, {});
  assert.equal(zeroRight.score, 0);
  assert.equal(zeroRight.correctCount, 0);
  assert.equal(zeroRight.wrongCount, 5);
  assert.equal(zeroRight.percentage, 0);
});

test('computeUpdatedStudentSummary memperbarui skor tertinggi dan rata-rata siswa', () => {
  const first = computeUpdatedStudentSummary({ bestScore: 0, totalScore: 0, quizCount: 0 }, 72);
  assert.deepEqual(first, { bestScore: 72, totalScore: 72, quizCount: 1, averageScore: 72 });

  const second = computeUpdatedStudentSummary(first, 90);
  assert.deepEqual(second, { bestScore: 90, totalScore: 162, quizCount: 2, averageScore: 81 });
});

test('rankLeaderboard mengurutkan siswa berdasarkan skor terbaik lalu rata-rata', () => {
  const students: Student[] = [
    {
      id: 's1',
      authUid: 'a1',
      studentCode: 'EP-BUDI01',
      name: 'Budi',
      normalizedName: 'budi',
      className: 'V',
      bestScore: 72,
      averageScore: 72,
      totalScore: 72,
      quizCount: 1,
      createdAt: '',
      updatedAt: '',
    },
    {
      id: 's2',
      authUid: 'a2',
      studentCode: 'EP-SITI02',
      name: 'Siti Aisyah',
      normalizedName: 'siti aisyah',
      className: 'V',
      bestScore: 90,
      averageScore: 90,
      totalScore: 90,
      quizCount: 1,
      createdAt: '',
      updatedAt: '',
    },
    {
      id: 's3',
      authUid: 'a3',
      studentCode: 'EP-ANI003',
      name: 'Ani',
      normalizedName: 'ani',
      className: 'V',
      bestScore: 90,
      averageScore: 81,
      totalScore: 162,
      quizCount: 2,
      createdAt: '',
      updatedAt: '',
    },
  ];
  const ranked = rankLeaderboard(students);
  assert.equal(ranked[0].name, 'Siti Aisyah');
  assert.equal(ranked[0].rank, 1);
  assert.equal(ranked[1].name, 'Ani');
  assert.equal(ranked[1].rank, 2);
  assert.equal(ranked[2].name, 'Budi');
  assert.equal(ranked[2].rank, 3);
});

test('computeTeacherAnalytics menghitung ringkasan dan distribusi skor dengan tepat', () => {
  const materials: Material[] = [
    {
      id: 'm1',
      title: 'Sila Pancasila',
      description: 'Pengenalan sila',
      content: 'Isi materi lengkap Pancasila',
      chapter: 'Bab 1',
      status: 'published',
      order: 1,
      createdAt: '',
      updatedAt: '',
    },
  ];
  const quizzes: Quiz[] = [
    {
      id: 'quiz-1',
      title: 'Kuis Pancasila',
      description: 'Kuis',
      questionIds: ['q1', 'q2', 'q3', 'q4', 'q5'],
      questionCount: 5,
      pointsPerQuestion: 18,
      maxScore: 90,
      isActive: true,
      createdAt: '',
      updatedAt: '',
    },
  ];
  const results: QuizResult[] = [
    {
      id: 'r1',
      studentId: 's1',
      authUid: 'a1',
      studentName: 'Siti',
      className: 'V',
      quizId: 'quiz-1',
      quizTitle: 'Kuis Pancasila',
      score: 90,
      correctCount: 5,
      wrongCount: 0,
      totalQuestions: 5,
      percentage: 100,
      answers: [],
      createdAt: '2026-12-01T10:00:00.000Z',
    },
    {
      id: 'r2',
      studentId: 's2',
      authUid: 'a2',
      studentName: 'Budi',
      className: 'V',
      quizId: 'quiz-1',
      quizTitle: 'Kuis Pancasila',
      score: 54,
      correctCount: 3,
      wrongCount: 2,
      totalQuestions: 5,
      percentage: 60,
      answers: [],
      createdAt: '2026-12-01T11:00:00.000Z',
    },
  ];

  const analytics = computeTeacherAnalytics([], materials, quizzes, results);
  assert.equal(analytics.totalMaterials, 1);
  assert.equal(analytics.publishedMaterials, 1);
  assert.equal(analytics.totalAttempts, 2);
  assert.equal(analytics.averageScore, 72);
  assert.equal(analytics.scoreDistribution[0].count, 1); // 90
  assert.equal(analytics.scoreDistribution[2].count, 1); // 54
});

test('formatQuizDuration memformat detik ke MM:SS dengan aman', async () => {
  const { formatQuizDuration, getQuizRankBadge, QUIZ_OPTION_THEMES } = await import('./quizLogic');
  assert.equal(formatQuizDuration(0), '00:00');
  assert.equal(formatQuizDuration(65), '01:05');
  assert.equal(formatQuizDuration(-12), '00:00');

  assert.equal(getQuizRankBadge(100).tier, 'gold');
  assert.equal(getQuizRankBadge(80).tier, 'silver');
  assert.equal(getQuizRankBadge(60).tier, 'bronze');
  assert.equal(getQuizRankBadge(20).tier, 'starter');

  assert.deepEqual(Object.keys(QUIZ_OPTION_THEMES), ['A', 'B', 'C', 'D']);
});

test('resolveActiveQuestionsForQuiz hanya mengambil soal aktif (isPublished) dan sesuai filter kesulitan', async () => {
  const { resolveActiveQuestionsForQuiz } = await import('./quizLogic');
  const pool: Question[] = [
    { ...sampleQuestions[0], id: 'q1', isPublished: true, difficulty: 'mudah' },
    { ...sampleQuestions[1], id: 'q2', isPublished: false, difficulty: 'mudah' },
    { ...sampleQuestions[2], id: 'q3', isPublished: true, difficulty: 'sedang' },
    { ...sampleQuestions[3], id: 'q4', isPublished: true, difficulty: 'sulit' },
  ];

  const allQuiz: Quiz = {
    id: 'quiz-1',
    title: 'Kuis',
    description: '',
    questionIds: ['q1', 'q2', 'q3', 'q4'],
    questionCount: 4,
    pointsPerQuestion: 18,
    maxScore: 72,
    difficulty: 'semua',
    isActive: true,
    createdAt: '',
    updatedAt: '',
  };

  assert.deepEqual(
    resolveActiveQuestionsForQuiz(allQuiz, pool).map((q) => q.id),
    ['q1', 'q3', 'q4']
  );

  assert.deepEqual(
    resolveActiveQuestionsForQuiz({ ...allQuiz, difficulty: 'sulit' }, pool).map((q) => q.id),
    ['q4']
  );
});

test('generateTextbookQuestions membuat soal otomatis sesuai Bab dan tingkat kesulitan tanpa duplikat', async () => {
  const { generateTextbookQuestions } = await import('./textbookQuestionGenerator');
  const resBab2 = generateTextbookQuestions({
    chapter: 'Bab 2',
    difficulty: 'campuran',
    count: 5,
    quizId: 'quiz-1',
    existingQuestions: [],
  });
  assert.equal(resBab2.drafts.length, 5);
  assert.ok(resBab2.drafts.every((d) => d.chapter.startsWith('Bab 2')));
  const difficulties = new Set(resBab2.drafts.map((d) => d.difficulty));
  assert.ok(difficulties.has('mudah'));
  assert.ok(difficulties.has('sedang'));
  assert.ok(difficulties.has('sulit'));

  const resHard = generateTextbookQuestions({
    chapter: 'Bab 3',
    difficulty: 'sulit',
    count: 3,
    quizId: 'quiz-1',
    existingQuestions: [],
  });
  assert.equal(resHard.drafts.length, 3);
  assert.ok(resHard.drafts.every((d) => d.difficulty === 'sulit'));
  assert.ok(resHard.drafts.every((d) => d.explanation.length > 10));
});

test('parseMaterialContent mengurai bagian terstruktur dan resolveMaterialBookPage memetakan halaman buku PDF', async () => {
  const { parseMaterialContent, resolveMaterialBookPage } = await import('./materialParser');
  const { SEED_MATERIALS } = await import('../data/seedData');

  const bab1 = SEED_MATERIALS[0];
  const parsed = parseMaterialContent(bab1.content);
  assert.ok(parsed.sections.length >= 3);
  assert.equal(resolveMaterialBookPage(bab1), 19);
  assert.equal(resolveMaterialBookPage(SEED_MATERIALS[2]), 91);
  assert.equal(resolveMaterialBookPage({ chapter: 'Bab 4', title: 'NKRI' }), 139);
});

test('generateStudentCode, normalizeStudentCode, dan isValidStudentCodeFormat bekerja konsisten', async () => {
  const {
    generateStudentCode,
    isValidStudentCodeFormat,
    normalizeStudentCode,
  } = await import('./quizLogic');

  const code = generateStudentCode(6);
  assert.equal(isValidStudentCodeFormat(code), true);
  assert.match(code, /^EP-[A-Z0-9]{6}$/);

  assert.equal(normalizeStudentCode(' ep-7m4k2p '), 'EP-7M4K2P');
  assert.equal(normalizeStudentCode('7m4k2p'), 'EP-7M4K2P');
  assert.equal(normalizeStudentCode('ep7m4k2p'), 'EP-7M4K2P');
  assert.equal(isValidStudentCodeFormat('EP-7M4K2P'), true);
  assert.equal(isValidStudentCodeFormat('INVALID'), false);
  assert.equal(isValidStudentCodeFormat('EP-1'), false);
});

test('generateTeacherInviteCode, normalizeTeacherInviteCode, dan isValidTeacherInviteCodeFormat bekerja konsisten', async () => {
  const {
    generateTeacherInviteCode,
    isValidTeacherInviteCodeFormat,
    normalizeTeacherInviteCode,
  } = await import('./quizLogic');

  const code = generateTeacherInviteCode(6);
  assert.equal(isValidTeacherInviteCodeFormat(code), true);
  assert.match(code, /^GURU-[A-Z0-9]{6}$/);

  assert.equal(normalizeTeacherInviteCode(' guru-ab12cd '), 'GURU-AB12CD');
  assert.equal(normalizeTeacherInviteCode('ab12cd'), 'GURU-AB12CD');
  assert.equal(normalizeTeacherInviteCode('guruab12cd'), 'GURU-AB12CD');
  assert.equal(isValidTeacherInviteCodeFormat('GURU-AB12CD'), true);
  assert.equal(isValidTeacherInviteCodeFormat('GURU-12'), false);
});

test('chunkArray membagi daftar menjadi batch aman dan menangani input kosong', async () => {
  const { chunkArray } = await import('./quizLogic');
  assert.deepEqual(chunkArray([], 400), []);
  assert.deepEqual(chunkArray([1, 2, 3, 4, 5], 2), [[1, 2], [3, 4], [5]]);
  assert.deepEqual(chunkArray(['a', 'b'], 0), [['a'], ['b']]);
});

test('computeStudentAchievements mendeteksi tuntas semua materi dan nilai sempurna kuis', async () => {
  const { computeStudentAchievements, isPerfectQuizResult } = await import(
    './quizLogic'
  );

  assert.equal(
    isPerfectQuizResult({ percentage: 100, correctCount: 5, totalQuestions: 5 }),
    true
  );
  assert.equal(
    isPerfectQuizResult({ percentage: 80, correctCount: 4, totalQuestions: 5 }),
    false
  );

  const partial = computeStudentAchievements(
    [{ id: 'm1' }, { id: 'm2' }],
    ['m1'],
    [{ percentage: 80, correctCount: 4, totalQuestions: 5 }]
  );
  assert.equal(partial.allMaterialsCompleted, false);
  assert.equal(partial.completedPublishedCount, 1);
  assert.equal(partial.perfectQuizAchieved, false);

  const unlocked = computeStudentAchievements(
    [{ id: 'm1' }, { id: 'm2' }],
    ['m1', 'm2', 'm-deleted'],
    [
      { percentage: 60, correctCount: 3, totalQuestions: 5 },
      { percentage: 100, correctCount: 5, totalQuestions: 5 },
    ]
  );
  assert.equal(unlocked.allMaterialsCompleted, true);
  assert.equal(unlocked.completedPublishedCount, 2);
  assert.equal(unlocked.totalPublishedCount, 2);
  assert.equal(unlocked.perfectQuizAchieved, true);
  assert.equal(unlocked.perfectQuizCount, 1);
});




