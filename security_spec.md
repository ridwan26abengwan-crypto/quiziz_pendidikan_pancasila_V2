# Security Specification — EDU PANCASILA

## 1. Data Invariants
1. **Default Deny**: Semua path yang tidak didefinisikan secara eksplisit ditolak (`allow read, write: if false`).
2. **Identity Integrity**: Akun guru (`role: 'teacher'`) tidak dapat didaftarkan sendiri oleh pengguna biasa saat membuat dokumen `/users/{userId}`, kecuali email terverifikasi milik admin utama atau dibuat oleh admin aktif.
3. **Quiz Result Integrity**: Dokumen `/results/{resultId}` hanya dapat dibuat jika `quizId` dan `studentId` benar-benar ada (`exists(...)`), `authUid == request.auth.uid`, `score == correctCount * 18` (atau berada dalam batas `0..maxScore`), dan `createdAt == request.time`. Hasil kuis bersifat immutable bagi siswa.
4. **Curriculum Protection**: Hanya admin/guru (`isAdmin()`) yang boleh membuat, mengubah, atau menghapus `/materials`, `/books`, `/questions`, dan `/quizzes`. Siswa hanya dapat membaca materi berstatus `published`, buku `isActive == true`, kuis `isActive == true`, dan soal `isPublished == true`.
5. **Bounded Arrays & Strings**: Setiap string memiliki batas `.size()`, dan setiap array (`questionIds`, `answers`, `completedMaterialIds`) dibatasi panjang maksimumnya agar aman dari Resource Exhaustion.
6. **Immutable Creation Timestamps**: `createdAt` tidak pernah berubah setelah dokumen dibuat (`incoming().createdAt == existing().createdAt`).

## 2. The "Dirty Dozen" Payloads (Rejected with PERMISSION_DENIED)
1. **Self-Assigned Teacher Role**: Non-admin mengirim `{ uid: "u1", name: "Hacker", role: "teacher", createdAt: serverTimestamp(), updatedAt: serverTimestamp() }` ke `/users/u1`.
2. **Shadow Field Injection on Student**: Siswa mengirim `{ id: "s1", ..., isAdmin: true }` ke `/students/s1`.
3. **Score Tampering on Create**: Siswa mengirim `/students/s1` dengan `bestScore: 90` saat registrasi awal (harus `0`).
4. **Orphan Quiz Result**: Siswa mengirim `/results/r1` dengan `quizId: "non-existent-quiz"`.
5. **Result Modification After Submit**: Siswa mencoba `update` atau `delete` pada `/results/r1` untuk menaikkan skor.
6. **Draft Material Exfiltration**: Siswa mencoba `get` pada `/materials/m_draft` yang memiliki `status: "draft"`.
7. **Unauthorized Question Creation**: Siswa mencoba `create` soal baru di `/questions/q_hack`.
8. **Oversized ID Poisoning**: Penyerang mencoba menulis ke `/students/<150-char-invalid-id!@#>`.
9. **Spoofed Reflection Owner**: Siswa A mencoba mengirim `/reflections/ref1` dengan `authUid: "uid_siswa_lain"`.
10. **Client-Spoofed Timestamp**: Siswa mengirim `createdAt: Timestamp(2020-01-01)` alih-alih `request.time` saat membuat hasil kuis.
11. **Unbounded Array Bomb**: Penyerang mengirim 500 item di `completedMaterialIds` pada `/reading_progress/p1` (batas max 100).
12. **Blanket Unauthenticated User Read**: Pengunjung tidak terautentikasi mencoba membaca `/users/adminUid` yang berisi email guru.
