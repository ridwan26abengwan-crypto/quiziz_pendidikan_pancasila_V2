# Security Specification — EDU PANCASILA

## 1. Data Invariants
1. **Default Deny**: Semua path yang tidak didefinisikan secara eksplisit ditolak (`allow read, write: if false`).
2. **Identity Integrity**: Akun guru (`role: 'teacher'`) tidak dapat didaftarkan sendiri oleh pengguna biasa saat membuat dokumen `/users/{userId}`, kecuali email terverifikasi milik admin utama, dibuat/disetujui oleh admin aktif, atau mengklaim kode undangan aktif di `/teacher_invites/{code}` secara atomik oleh pengguna non-anonim.
3. **Teacher Access Control**: Daftar kode undangan `/teacher_invites` dan seluruh `/teacher_requests` hanya dapat di-list oleh admin aktif (`isAdmin()`). Pengguna non-anonim hanya dapat mengirim permintaan dengan `status: 'pending'` atas namanya sendiri dan tidak pernah dapat menyetujui permintaannya sendiri.
4. **Quiz Result Integrity**: Dokumen `/results/{resultId}` hanya dapat dibuat jika `quizId` dan `studentId` benar-benar ada (`exists(...)`), `authUid == request.auth.uid`, `score == correctCount * 18` (atau berada dalam batas `0..maxScore`), dan `createdAt == request.time`. Hasil kuis bersifat immutable bagi siswa.
5. **Curriculum Protection**: Hanya admin/guru (`isAdmin()`) yang boleh membuat, mengubah, atau menghapus `/materials`, `/books`, `/questions`, dan `/quizzes`. Siswa hanya dapat membaca materi berstatus `published`, buku `isActive == true`, kuis `isActive == true`, dan soal `isPublished == true`.
6. **Bounded Arrays & Strings**: Setiap string memiliki batas `.size()`, dan setiap array (`questionIds`, `answers`, `completedMaterialIds`) dibatasi panjang maksimumnya agar aman dari Resource Exhaustion.
7. **Immutable Creation Timestamps**: `createdAt` tidak pernah berubah setelah dokumen dibuat (`incoming().createdAt == existing().createdAt`).

## 2. The "Dirty Dozen" Payloads (Rejected with PERMISSION_DENIED)
1. **Self-Assigned Teacher Role**: Non-admin tanpa kode undangan sah mengirim `{ uid: "u1", name: "Hacker", role: "teacher", createdAt: serverTimestamp(), updatedAt: serverTimestamp() }` ke `/users/u1`.
2. **Self-Approved Teacher Request**: Pendaftar mengirim `{ uid: "u1", name: "Guru", email: "g@example.com", status: "approved", ... }` ke `/teacher_requests/u1` atau menggunakan UID pengguna anonim.
3. **Exhausted / Hijacked Teacher Invite**: Non-admin mencoba mengklaim `/teacher_invites/GURU-ABC123` saat `isActive == false` atau `usedCount >= maxUses` atau tanpa membuat dokumen `/users/{uid}` dengan `role: 'teacher'` dalam batch yang sama.
4. **Shadow Field Injection on Student**: Siswa mengirim `{ id: "s1", ..., isAdmin: true }` ke `/students/s1`.
5. **Score Tampering on Create**: Siswa mengirim `/students/s1` dengan `bestScore: 90` saat registrasi awal (harus `0`).
6. **Orphan Quiz Result**: Siswa mengirim `/results/r1` dengan `quizId: "non-existent-quiz"`.
7. **Result Modification After Submit**: Siswa mencoba `update` atau `delete` pada `/results/r1` untuk menaikkan skor.
8. **Draft Material Exfiltration**: Siswa mencoba `get` pada `/materials/m_draft` yang memiliki `status: "draft"`.
9. **Unauthorized Question Creation**: Siswa mencoba `create` soal baru di `/questions/q_hack`.
10. **Oversized ID Poisoning**: Penyerang mencoba menulis ke `/students/<150-char-invalid-id!@#>`.
11. **Spoofed Reflection Owner**: Siswa A mencoba mengirim `/reflections/ref1` dengan `authUid: "uid_siswa_lain"`.
12. **Client-Spoofed Timestamp**: Siswa mengirim `createdAt: Timestamp(2020-01-01)` alih-alih `request.time` saat membuat hasil kuis.
13. **Unbounded Array Bomb**: Penyerang mengirim 500 item di `completedMaterialIds` pada `/reading_progress/p1` (batas max 100).
14. **Blanket Unauthenticated User Read**: Pengunjung tidak terautentikasi mencoba membaca `/users/adminUid` yang berisi email guru.
