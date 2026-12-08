import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getVictoryCheerConfig,
  NOTE_FREQ,
  PATTERNS,
  QUIZ_MUSIC_TRACKS,
  quizAudio,
} from './quizAudio';

test('semua trek musik kuis memiliki pola melodi, harmoni, bass, dan ketukan drum yang valid', () => {
  assert.ok(QUIZ_MUSIC_TRACKS.length >= 3);

  for (const track of QUIZ_MUSIC_TRACKS) {
    const pattern = PATTERNS[track.id];
    assert.ok(pattern, `Pattern untuk ${track.id} harus tersedia`);
    assert.ok(track.tempoBpm >= 120 && track.tempoBpm <= 160);
    assert.equal(pattern.lead.length, 32);
    assert.equal(pattern.harmony.length, 32);
    assert.equal(pattern.bass.length, 32);
    assert.equal(pattern.drums.length, 32);

    for (const note of [...pattern.lead, ...pattern.harmony, ...pattern.bass]) {
      if (note !== null) {
        assert.ok(
          typeof NOTE_FREQ[note] === 'number' && NOTE_FREQ[note] > 0,
          `Frekuensi nada ${note} harus valid`
        );
      }
    }
  }
});

test('getVictoryCheerConfig menghasilkan konfigurasi sorakan Horeee sesuai persentase skor', () => {
  const high = getVictoryCheerConfig(100);
  assert.equal(high.isCelebrationTier, true);
  assert.equal(high.fanfareNotes.length, 4);
  assert.ok(high.applauseBursts >= 8);
  assert.ok(high.hoFreqEnd > high.hoFreqStart);
  assert.ok(high.reeFreqNotes[2] > high.reeFreqNotes[0]);

  const low = getVictoryCheerConfig(40);
  assert.equal(low.isCelebrationTier, false);
  assert.equal(low.fanfareNotes.length, 4);
  assert.ok(low.applauseBursts >= 5);
});

test('quizAudio aman dipanggil di lingkungan tanpa Web Audio API dan mencatat status intro & horeee', () => {
  quizAudio.setMuted(false);
  quizAudio.setSfxEnabled(true);
  quizAudio.playQuizStartIntro();
  quizAudio.startMusic('semangat');
  assert.equal(quizAudio.getStatus().isPlaying, true);
  assert.equal(quizAudio.getStatus().mood, 'semangat');

  quizAudio.stopMusic();
  assert.equal(quizAudio.getStatus().isPlaying, false);

  quizAudio.playHoreeCheer(100);
  const status = quizAudio.getStatus();
  assert.ok(typeof status.lastIntroAt === 'number');
  assert.ok(typeof status.lastCheerAt === 'number');
});
