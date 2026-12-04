import React from 'react';
import { motion } from 'motion/react';
import { Award, Medal, Trophy } from 'lucide-react';
import type { LeaderboardEntry } from '../types/edu';

interface LeaderboardViewProps {
  entries: LeaderboardEntry[];
  currentStudentId?: string;
  title?: string;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({
  entries,
  currentStudentId,
  title = 'Papan Peringkat Siswa Kelas V',
}) => {
  const myEntry = currentStudentId
    ? entries.find((e) => e.studentId === currentStudentId)
    : undefined;

  const topThree = entries.slice(0, 3);

  const getRankBadge = (rank: number) => {
    if (rank === 1) return '🥇 1';
    if (rank === 2) return '🥈 2';
    if (rank === 3) return '🥉 3';
    return String(rank);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-2xl text-[#14213D]">
            {title}
          </h2>
          <p className="text-sm text-[#6C7890] mt-1">
            Peringkat otomatis diurutkan berdasarkan skor terbaik kuis
            Pendidikan Pancasila.
          </p>
        </div>

        {myEntry && (
          <div className="edu-card-flat px-5 py-3 bg-[#EAF4FF] border-[#0757C9]/20 flex items-center gap-4 shrink-0">
            <Trophy className="w-6 h-6 text-[#F5B700]" />
            <div className="text-sm">
              <div className="text-[#6C7890] text-xs font-medium">
                Peringkat Kamu Saat Ini
              </div>
              <div className="font-bold text-[#063B8F] tabular-nums">
                Peringkat #{myEntry.rank} · Skor Terbaik {myEntry.bestScore} ·{' '}
                {myEntry.quizCount} Kuis
              </div>
            </div>
          </div>
        )}
      </div>

      {entries.length === 0 ? (
        <div className="edu-card p-10 text-center">
          <Trophy className="w-12 h-12 text-[#6C7890]/50 mx-auto mb-3" />
          <h3 className="font-display font-bold text-lg text-[#14213D] mb-1">
            Belum ada data peringkat
          </h3>
          <p className="text-sm text-[#6C7890]">
            Peringkat akan tampil otomatis setelah siswa masuk dan mengerjakan
            kuis.
          </p>
        </div>
      ) : (
        <>
          {/* Top 3 Podium */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {topThree.map((entry, idx) => {
              const isGold = entry.rank === 1;
              const isSilver = entry.rank === 2;
              const isMe = entry.studentId === currentStudentId;
              const bg = isGold
                ? 'bg-gradient-to-br from-[#FFF9E6] to-white border-[#F5B700]/45'
                : isSilver
                  ? 'bg-gradient-to-br from-[#F4F7FB] to-white border-[#C5D3E6]'
                  : 'bg-gradient-to-br from-[#FFF3EB] to-white border-[#E5A072]/45';
              return (
                <motion.div
                  key={entry.studentId}
                  initial={{ opacity: 0, y: 14, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{
                    type: 'spring',
                    stiffness: 360,
                    damping: 26,
                    delay: idx * 0.06,
                  }}
                  whileHover={{ y: -4 }}
                  className={`rounded-[20px] border p-6 shadow-sm flex flex-col justify-between transition-shadow hover:shadow-md ${bg} ${
                    isMe ? 'ring-2 ring-[#0757C9]' : ''
                  }`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-display font-bold text-xl text-[#14213D]">
                      {getRankBadge(entry.rank)}
                    </span>
                    <span className="text-xs font-semibold text-[#6C7890]">
                      Kelas {entry.className}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-lg text-[#14213D] truncate">
                      {entry.name}
                    </h3>
                    <p className="text-xs text-[#6C7890] mt-1">
                      {entry.predicate} · {entry.quizCount} Kuis
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-black/5 flex items-baseline justify-between">
                    <span className="text-xs font-medium text-[#6C7890]">
                      Skor Terbaik
                    </span>
                    <span className="font-mono font-bold text-2xl text-[#0757C9] tabular-nums">
                      {entry.bestScore}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Full Ranking Table */}
          <div className="edu-card overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E2ECF8] flex items-center justify-between">
              <div className="flex items-center gap-2 font-display font-bold text-base text-[#14213D]">
                <Medal className="w-5 h-5 text-[#0757C9]" />
                Daftar Peringkat Lengkap
              </div>
              <span className="text-xs text-[#6C7890] tabular-nums">
                Total {entries.length} Siswa
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F6F9FD] text-xs font-bold text-[#6C7890] border-b border-[#E2ECF8]">
                    <th className="py-3.5 px-5">Peringkat</th>
                    <th className="py-3.5 px-5">Nama Siswa</th>
                    <th className="py-3.5 px-5">Kelas</th>
                    <th className="py-3.5 px-5 text-right">Jumlah Kuis</th>
                    <th className="py-3.5 px-5 text-right">Rata-rata</th>
                    <th className="py-3.5 px-5 text-right">Skor Terbaik</th>
                    <th className="py-3.5 px-5">Predikat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF3FA] text-sm">
                  {entries.map((entry, idx) => {
                    const isMe = entry.studentId === currentStudentId;
                    return (
                      <motion.tr
                        key={entry.studentId}
                        initial={{ opacity: 0, x: -6 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{
                          duration: 0.2,
                          delay: Math.min(idx * 0.03, 0.3),
                        }}
                        className={
                          isMe
                            ? 'bg-[#EAF4FF]/70 font-semibold'
                            : 'hover:bg-[#F6F9FD] transition-colors'
                        }
                      >
                        <td className="py-3.5 px-5 font-bold text-[#14213D] tabular-nums whitespace-nowrap">
                          {getRankBadge(entry.rank)}
                        </td>
                        <td className="py-3.5 px-5 text-[#14213D]">
                          {entry.name}
                          {isMe && (
                            <span className="ml-2 text-xs font-bold text-[#0757C9]">
                              (Kamu)
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-5 text-[#6C7890]">
                          Kelas {entry.className}
                        </td>
                        <td className="py-3.5 px-5 text-right text-[#6C7890] tabular-nums">
                          {entry.quizCount}
                        </td>
                        <td className="py-3.5 px-5 text-right text-[#6C7890] tabular-nums">
                          {entry.averageScore}
                        </td>
                        <td className="py-3.5 px-5 text-right font-mono font-bold text-[#0757C9] tabular-nums">
                          {entry.bestScore}
                        </td>
                        <td className="py-3.5 px-5">
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#18A673]">
                            <Award className="w-3.5 h-3.5" />
                            {entry.predicate}
                          </span>
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
