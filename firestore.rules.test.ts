import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Verifikasi statis terhadap aturan keamanan firestore.rules dan kontrak Dirty Dozen
 * dari security_spec.md tanpa bergantung pada emulator eksternal.
 */
const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
const rulesContent = fs.readFileSync(rulesPath, 'utf-8');

test('firestore.rules memiliki default deny global safety net di awal', () => {
  assert.match(rulesContent, /match \/\{document=\*\*\} \{\s*allow read, write: if false;\s*\}/);
});

test('semua 13 koleksi utama memiliki blok match eksplisit', () => {
  const collections = [
    'users',
    'teacher_invites',
    'teacher_requests',
    'students',
    'student_codes',
    'leaderboard',
    'materials',
    'books',
    'questions',
    'quizzes',
    'results',
    'reflections',
    'reading_progress',
  ];
  for (const col of collections) {
    assert.match(rulesContent, new RegExp(`match /${col}/\\{`), `Koleksi ${col} wajib memiliki aturan`);
  }
});

test('tidak ada aturan terbuka allow read/write: if true', () => {
  assert.equal(/allow\s+(read|write|get|list|create|update|delete)\s*:\s*if\s+true\s*;/.test(rulesContent), false);
});

test('semua helper validasi entitas dan isValidId tersedia', () => {
  const validators = [
    'isValidId',
    'isValidStudentCode',
    'isValidInviteCode',
    'isValidUser',
    'isValidTeacherInvite',
    'isValidTeacherRequest',
    'isValidStudent',
    'isValidStudentCodeDoc',
    'isValidLeaderboardEntry',
    'isValidMaterial',
    'isValidBook',
    'isValidQuestion',
    'isValidQuiz',
    'isValidResult',
    'isValidReflection',
    'isValidReadingProgress',
  ];
  for (const fn of validators) {
    assert.match(rulesContent, new RegExp(`function ${fn}\\(`));
  }
});

test('admin bootstrap memeriksa email_verified == true', () => {
  assert.match(rulesContent, /request\.auth\.token\.email_verified == true/);
});

test('koleksi students, student_codes, teacher_invites, dan teacher_requests terlindungi dari eskalasi hak akses', () => {
  assert.match(rulesContent, /match \/students\/\{studentId\}[\s\S]*allow get:\s*if\s*isSignedIn\(\)/);
  assert.match(rulesContent, /match \/student_codes\/\{code\}[\s\S]*allow list:\s*if\s*isAdmin\(\);/);
  assert.match(rulesContent, /match \/teacher_invites\/\{code\}[\s\S]*allow list:\s*if\s*isAdmin\(\);/);
  assert.match(rulesContent, /match \/teacher_requests\/\{requestId\}[\s\S]*allow list:\s*if\s*isAdmin\(\);/);
  assert.match(rulesContent, /incoming\(\)\.studentCode == existing\(\)\.studentCode/);
  assert.match(rulesContent, /hasAtomicTeacherInviteClaim/);
});
