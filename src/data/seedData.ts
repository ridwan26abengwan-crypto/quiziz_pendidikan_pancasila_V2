import type { Book, Material, Question, Quiz } from '../types/edu';
import {
  OFFICIAL_TEXTBOOK_FILENAME,
  OFFICIAL_TEXTBOOK_TITLE,
  OFFICIAL_TEXTBOOK_TOTAL_PAGES,
  OFFICIAL_TEXTBOOK_URL,
} from '../utils/materialParser';

const NOW_ISO = '2026-12-01T08:00:00.000Z';

export const SEED_MATERIALS: Material[] = [
  {
    id: 'materi-bab-1-pancasila',
    title: 'Bab 1: Pancasila dalam Kehidupanku',
    description:
      'Sejarah 3 fase kelahiran Pancasila, keteladanan pendiri bangsa, musyawarah pemilihan ketua kelas, dan pembiasaan perilaku Pancasila sehari-hari.',
    chapter: 'Bab 1 • Pancasila',
    bookPage: 19,
    order: 1,
    status: 'published',
    content: `## Tujuan Pembelajaran
- Memahami kronologi sejarah kelahiran Pancasila melalui fase perintisan, perumusan, hingga pengesahan.
- Meneladani sikap beriman, bertakwa, gotong royong, musyawarah, dan patriotisme para pendiri bangsa.
- Membiasakan perilaku sesuai nilai-nilai Pancasila secara konsisten di rumah, sekolah, dan masyarakat.

## A. Sejarah Kelahiran Pancasila (3 Fase Utama)
Pancasila tidak lahir secara instan, melainkan melalui proses perjuangan dan pemikiran mendalam para pendiri bangsa dalam tiga fase sejarah yang saling berkaitan:

### 1. Fase Perintisan (Sidang BPUPK, 29 Mei – 1 Juni 1945)
- Para tokoh bangsa seperti Moh. Yamin, Soepomo, dan Ir. Sukarno menyampaikan gagasan dasar negara Indonesia merdeka dalam sidang Badan Penyelidik Usaha-usaha Persiapan Kemerdekaan (BPUPK).
- Pada tanggal 1 Juni 1945, Ir. Sukarno berpidato dan memperkenalkan lima dasar negara yang diberi nama Pancasila. Tanggal 1 Juni diperingati sebagai Hari Lahir Pancasila.

> "Negara Indonesia merdeka berasaskan Ketuhanan Yang Maha Esa!" — Ir. Sukarno (1945)

### 2. Fase Perumusan (Piagam Jakarta, 22 Juni 1945)
- Panitia Sembilan yang diketuai Ir. Sukarno merumuskan naskah rancangan dasar negara dan Pembukaan UUD yang dikenal sebagai Piagam Jakarta (Jakarta Charter).

### 3. Fase Pengesahan (Sidang PPKI, 18 Agustus 1945)
- Sehari setelah Proklamasi Kemerdekaan, Panitia Persiapan Kemerdekaan Indonesia (PPKI) mengesahkan UUD 1945 beserta rumusan final lima sila Pancasila sebagai dasar negara yang sah demi menjaga keutuhan seluruh rakyat Indonesia.

## B. Meneladani Perilaku Pancasila
Enam nilai utama keteladanan para pendiri bangsa bagi siswa Kelas V SD:
1. Beriman dan Bertakwa kepada Tuhan Yang Maha Esa — Berdoa sebelum belajar serta menghormati ibadah teman yang berbeda agama.
2. Berakhlak Mulia — Jujur saat ulangan, sopan kepada guru dan orang tua, serta tidak mengejek teman.
3. Nasionalisme — Mengikuti upacara bendera dengan khidmat dan bangga menggunakan bahasa Indonesia.
4. Gotong Royong — Aktif melaksanakan piket kelas, menolong teman yang kesusahan, dan kerja bakti lingkungan.
5. Musyawarah Mufakat — Menghargai pendapat teman saat rapat kelas, seperti kisah pemilihan ketua kelas antara Kadir (11 suara), Ona (9 suara), dan Yamid (8 suara) yang disikapi dengan lapang dada.
6. Patriotisme — Pantang menyerah dalam belajar dan membela kebenaran.

## C. Membiasakan Perilaku Pancasila ("Bisa Karena Terbiasa")
- Perubahan perilaku positif dibangun bertahap mulai dari target sangat kecil (tersenyum, mengucap terima kasih, merapikan tas), target kecil, sedang, besar, hingga sangat besar.
- Siswa dapat membuat Kartu Pancasila berisi contoh perilaku di rumah, di sekolah, dan di masyarakat agar mudah diingat setiap hari.
- Lagu wajib penguat semangat Bab 1: Garuda Pancasila ciptaan Prohar Sudharnoto.`,
    createdAt: NOW_ISO,
    updatedAt: NOW_ISO,
  },
  {
    id: 'materi-bab-2-norma',
    title: 'Bab 2: Norma dalam Kehidupanku',
    description:
      'Mengenal 4 macam norma di masyarakat, keseimbangan hak dan kewajiban siswa, keteladanan disiplin, dan arti penting musyawarah.',
    chapter: 'Bab 2 • Norma & Aturan',
    bookPage: 53,
    order: 2,
    status: 'published',
    content: `## Tujuan Pembelajaran
- Mengidentifikasi pengertian serta empat macam norma yang berlaku di rumah, sekolah, dan masyarakat.
- Menjelaskan keseimbangan antara kewajiban dan hak sebagai siswa Kelas V SD.
- Mempraktikkan sikap disiplin, kerja sama, dan musyawarah untuk mengambil keputusan yang adil.

## A. Empat Macam Norma yang Berlaku di Indonesia
Norma adalah aturan atau kaidah yang mengatur tingkah laku manusia dalam masyarakat agar tercipta kehidupan yang tertib, rukun, aman, dan harmonis.

### 1. Norma Agama
- Sumber: Wahyu Tuhan Yang Maha Esa dalam kitab suci masing-masing agama.
- Contoh: Beribadah tepat waktu, berkata jujur, menghormati orang tua, dan berbuat baik kepada sesama.

### 2. Norma Kesusilaan
- Sumber: Hati nurani manusia tentang mana perbuatan baik dan mana perbuatan buruk.
- Contoh: Meminta maaf saat berbuat salah, mengembalikan barang teman yang tertinggal, serta tidak mencontek. Sanksinya berupa rasa penyesalan di dalam hati.

### 3. Norma Kesopanan
- Sumber: Kebiasaan dan tata krama pergaulan di masyarakat atau sekolah.
- Contoh: Mengucapkan salam saat bertemu guru, mengetuk pintu sebelum masuk ruangan, antre di kantin, dan tidak memotong pembicaraan orang lain.

### 4. Norma Hukum
- Sumber: Peraturan tertulis yang dibuat oleh lembaga resmi negara.
- Contoh: Memakai helm saat berkendara, menaati rambu lalu lintas, dan menjaga ketertiban umum. Norma hukum memiliki sanksi tegas yang memaksa seperti denda atau hukuman sesuai undang-undang.

## B. Keseimbangan Hak dan Kewajiban
- Kewajiban adalah segala sesuatu yang harus dilakukan dengan penuh tanggung jawab (contoh: belajar tekun, mengikuti piket kelas, membantu pekerjaan rumah).
- Hak adalah segala sesuatu yang layak kita terima setelah melaksanakan kewajiban (contoh: mendapat pengajaran dari guru, bermain saat istirahat, belajar di kelas yang bersih).

> "Di mana ada kewajiban, di situ akan timbul hak." — Prinsip Keseimbangan Warga Sekolah

> "Apapun yang dilakukan oleh seseorang, hendaknya dapat bermanfaat bagi dirinya sendiri, bermanfaat bagi bangsanya, dan bermanfaat bagi manusia di dunia pada umumnya." — Ki Hajar Dewantara

## C. Arti Penting Musyawarah & Kerja Sama
- Dalam kisah semut pada buku siswa, semut berbaris rapi karena naluri; manusia dikaruniai Tuhan akal budi untuk bekerja sama membantu keluarga (mencuci piring, menyapu) serta antre tertib di sekolah.
- Musyawarah adalah pembahasan bersama untuk mencapai keputusan adil melalui kesepakatan bersama, misalnya pemilihan Ketua RT atau pembagian tugas bersih-bersih keluarga.
- Lagu nasional pengiring Bab 2: Maju Tak Gentar (C. Simandjuntak) dan Bangun Pemudi Pemuda (A. Simandjuntak).`,
    createdAt: NOW_ISO,
    updatedAt: NOW_ISO,
  },
  {
    id: 'materi-bab-3-keragaman',
    title: 'Bab 3: Keragaman Budaya Indonesiaku',
    description:
      'Kekayaan 1.340 suku bangsa & 718 bahasa daerah, profil budaya provinsi di Indonesia, sikap toleransi, serta cara melestarikan budaya Nusantara.',
    chapter: 'Bab 3 • Bhinneka Tunggal Ika',
    bookPage: 91,
    order: 3,
    status: 'published',
    content: `## Tujuan Pembelajaran
- Mengenal kekayaan keragaman suku bangsa, bahasa daerah, rumah adat, tarian, alat musik, dan kuliner Nusantara.
- Menghargai perbedaan budaya dengan berpegang pada semboyan Bhinneka Tunggal Ika.
- Berperan aktif melestarikan budaya daerah di lingkungan sekolah maupun rumah.

## A. Kekayaan Bangsa Indonesia & Bahasa Pemersatu
Indonesia adalah negara kepulauan yang sangat kaya akan keberagaman budaya di 38 provinsi:
- Terdapat lebih dari 1.340 suku bangsa dan sekitar 718 bahasa daerah di seluruh Indonesia.
- Semboyan negara kita adalah Bhinneka Tunggal Ika yang artinya "Berbeda-beda tetapi tetap satu jua".
- Bahasa Indonesia berfungsi sebagai bahasa persatuan yang menjembatani komunikasi antarsuku dari Sabang sampai Merauke.

> "Semakin tinggi ilmu seseorang, maka semakin besar rasa toleransinya." — Abdurrahman Wahid (Gus Dur)

## B. Ragam Ungkapan Sapaan Daerah ("Apa kabar? / Kabar saya baik")
1. Lampung: "Nyow kabar?" / "Kabar wawai."
2. Madura (Jawa Timur): "De remmah kabherreh?" / "Kauleh sehat-sehat beih."
3. Bahasa daerah lainnya mengajarkan bahwa menyapa dengan ramah adalah nilai luhur semua budaya Nusantara.

## C. Profil Budaya Enam Provinsi Contoh di Buku Pancasila Kelas V
### 1. Provinsi Lampung
- Kuliner khas: Seruit, Pandap, Segubal, dan Es Serbat Kweni.
- Rumah adat: Nuwou Sesat · Senjata tradisional: Badik Lampung.
- Tarian, alat musik & lagu: Tari Sembah, Kulintang Pring, Lagu Sang Bumi Ruwa Jurai.

### 2. Provinsi Jawa Timur
- Kuliner khas: Sate Madura dan Es Batil.
- Rumah adat: Joglo · Senjata tradisional: Clurit.
- Tarian, alat musik & lagu: Tari Jaranan, Bonang, Lagu Rek Ayo Rek.

### 3. Provinsi Kalimantan Utara
- Kuliner khas: Lawa dan Kopi Malinau.
- Rumah adat: Baloy · Senjata tradisional: Mandau.
- Tarian, alat musik & lagu: Tari Lalatip, Jatung Utang, Lagu Bebilin.

### 4. Provinsi Gorontalo
- Kuliner khas: Binte Biluhuta dan Omu.
- Rumah adat: Dulohupa · Senjata tradisional: Baladu.
- Tarian, alat musik & lagu: Tari Saronde, Polopalo, Lagu Hulandalo Lipu'u.

### 5. Provinsi Maluku
- Kuliner khas: Ikan Kuah Pala Banda, Embal, dan Air Guraka.
- Rumah adat: Baileo · Senjata tradisional: Parang Salawaku.
- Tarian, alat musik & lagu: Tari Cakelele, Tahuri (alat musik kerang), Lagu Rasa Sayange.

### 6. Provinsi Nusa Tenggara Timur (NTT)
- Kuliner khas: Daging Se'i dan Susu Kuda Liar.
- Rumah adat: Musalaki · Senjata tradisional: Tombak.
- Tarian, alat musik & lagu: Tari Bonet & Tari Woleka, Alat musik Sasando, Lagu Potong Bebek Angsa.

## D. Ayo Lestarikan Budaya Daerah!
- Berteman tanpa membedakan asal suku dan tidak mengejek logat bahasa teman.
- Mengikuti pentas seni sekolah (bermain alat musik daerah seperti Sasando, menari tarian daerah, atau mencicipi kuliner Nusantara).
- Membuat buku mini, komik budaya, atau permainan papan tentang keragaman provinsi Indonesia.`,
    createdAt: NOW_ISO,
    updatedAt: NOW_ISO,
  },
  {
    id: 'materi-bab-4-nkri',
    title: 'Bab 4: Aku dan Lingkungan Sekitarku (Keutuhan NKRI)',
    description:
      'Mengenal 5 karakteristik wilayah Indonesia, objek khas daerah, kepulauan NKRI, serta praktik nyata gotong royong dan permainan tradisional.',
    chapter: 'Bab 4 • Keutuhan NKRI',
    bookPage: 139,
    order: 4,
    status: 'published',
    content: `## Tujuan Pembelajaran
- Mengidentifikasi lima karakteristik wilayah tempat tinggal (pesisir, perkotaan, persawahan, pedesaan, dan pegunungan).
- Mengenal objek ikonik khas daerah dan struktur wilayah Negara Kesatuan Republik Indonesia (NKRI).
- Mempraktikkan gotong royong di rumah, sekolah, dan masyarakat termasuk kepanitiaan kegiatan kelas.

## A. Lima Karakteristik Wilayah di Indonesia
1. Pesisir / Pantai — Daerah pertemuan daratan dan laut dengan pantai berpasir landai maupun terjal; menjadi habitat kepiting, udang, dan penyu/kura-kura, serta pusat mata pencaharian nelayan.
2. Perkotaan — Wilayah padat penduduk dengan gedung bertingkat tinggi, pusat perkantoran pemerintahan kota/kabupaten, aktivitas perdagangan serta jasa yang beragam, serta tantangan lalu lintas dan polusi udara.
3. Persawahan — Area lahan berlumpur yang digenangi air secara teratur untuk menanam padi secara musiman guna memenuhi kebutuhan pangan bangsa.
4. Pedesaan — Lingkungan yang dekat dengan alam dengan pekerjaan penduduk yang relatif seragam (homogen) di bidang pertanian, peternakan, maupun perikanan serta suasana kekeluargaan yang erat.
5. Pegunungan — Wilayah berlereng curam dan dataran tinggi dengan iklim yang semakin tinggi semakin sejuk, dingin, dan basah, cocok untuk perkebunan sayur dan teh.

## B. Mengenal Wilayah NKRI & Objek Khas Daerah
Indonesia adalah negara kepulauan terbesar di dunia yang ditegaskan dalam Pembukaan UUD 1945 Alinea ke-3. Wilayah kita tersusun utuh dari keluarga, RT/RW, desa/kelurahan, kecamatan, kabupaten/kota, hingga provinsi.

### Objek Khas Kebanggaan Daerah di Indonesia:
- Monumen Nasional (Monas) — DKI Jakarta.
- Gedung Sate — Kota Bandung, Jawa Barat.
- Candi Borobudur — Kabupaten Magelang, Jawa Tengah.
- Jembatan Ampera — Kota Palembang, Sumatera Selatan.
- Jam Gadang — Kota Bukittinggi, Sumatera Barat.
- Patung Garuda Wisnu Kencana (GWK) — Bali.
- Monumen Simpang Lima Gumul — Kabupaten Kediri, Jawa Timur.

> "Kita mau menjadi bangsa yang bersatu-padu." — Mohammad Hatta (1945)

## C. Gotong Royong & Permainan Tradisional
- Kepedulian di sekolah: Dalam kisah menjenguk Daniel yang sedang sakit, teman-teman tetap hadir memberi semangat tanpa membedakan suku maupun agama.
- Proyek siswa: Kampanye "Kotaku Bersih" dan simulasi "Andai Aku Menjadi Pemimpin Daerah" mengajak siswa merancang solusi nyata kebersihan lingkungan bersama warga.
- Kepanitiaan kelas: Siswa berlatih membentuk panitia sederhana (ketua, sekretaris, bendahara, seksi acara) untuk melestarikan permainan tradisional secara berkelompok seperti egrang, congklak, dan gasing.
- Lagu wajib penguat persatuan Bab 4: Satu Nusa Satu Bangsa ciptaan L. Manik.`,
    createdAt: NOW_ISO,
    updatedAt: NOW_ISO,
  },
  {
    id: 'materi-glosarium-pancasila',
    title: 'Glosarium Istilah Penting Pendidikan Pancasila Kelas V',
    description:
      'Kumpulan definisi ringkas istilah kunci dari Bab 1 hingga Bab 4 sesuai Glosarium Buku Siswa Kemendikbudristek halaman 155–156.',
    chapter: 'Glosarium • Ringkasan Istilah',
    bookPage: 173,
    order: 5,
    status: 'published',
    content: `## Daftar Istilah Penting Buku Siswa Kelas V
Gunakan glosarium ini sebagai kamus cepat saat mempelajari materi maupun mempersiapkan diri menghadapi kuis!

### Istilah Bab 1 (Pancasila & Sejarah)
- Lini Masa: Garis waktu yang menggambarkan urutan peristiwa sejarah secara beruntun.
- Kronologi: Urutan kejadian peristiwa dari waktu paling awal hingga waktu berikutnya.
- Nasionalisme: Paham atau sikap cinta terhadap bangsa dan tanah air Indonesia.
- Patriotisme: Sikap rela berkorban, berani, dan pantang menyerah demi membela bangsa dan negara.
- Musyawarah Mufakat: Pembahasan bersama untuk mencapai kesepakatan adil yang diterima semua pihak.

### Istilah Bab 2 (Norma, Hak & Kewajiban)
- Norma: Kaidah atau aturan tingkah laku yang menjadi pedoman agar hidup bermasyarakat tertib dan damai.
- Norma Agama: Aturan hidup yang bersumber dari wahyu Tuhan Yang Maha Esa dalam kitab suci.
- Norma Kesusilaan: Aturan dari hati nurani manusia mengenai perbuatan baik dan buruk.
- Norma Kesopanan: Aturan tata krama yang tumbuh dari kebiasaan pergaulan masyarakat.
- Norma Hukum: Peraturan tertulis dari negara yang bersifat mengikat dan memiliki sanksi tegas.
- Hak: Sesuatu yang layak diterima setelah melaksanakan kewajiban.
- Kewajiban: Sesuatu yang wajib dikerjakan dengan penuh tanggung jawab.

### Istilah Bab 3 & Bab 4 (Keragaman & Keutuhan NKRI)
- Bhinneka Tunggal Ika: Semboyan bangsa Indonesia yang berarti "Berbeda-beda tetapi tetap satu jua".
- Suku Bangsa: Kesatuan golongan masyarakat yang terikat kesadaran identitas budaya dan bahasa daerah yang sama.
- Gotong Royong: Bekerja bersama-sama secara sukarela untuk mencapai tujuan bersama yang bermanfaat.
- Negara Kesatuan Republik Indonesia (NKRI): Negara berdaulat berbentuk republik yang menyatukan seluruh pulau dan provinsi dari Sabang sampai Merauke.`,
    createdAt: NOW_ISO,
    updatedAt: NOW_ISO,
  },
];

export const SEED_BOOK: Book = {
  id: 'buku-pendidikan-pancasila-kelas-5',
  title: OFFICIAL_TEXTBOOK_TITLE,
  description:
    'Buku resmi Pendidikan Pancasila SD/MI Kelas V Kurikulum Merdeka (192 Halaman: Bab 1 Pancasila, Bab 2 Norma, Bab 3 Keragaman Budaya, Bab 4 Lingkungan & NKRI, serta Glosarium).',
  fileName: OFFICIAL_TEXTBOOK_FILENAME,
  fileUrl: OFFICIAL_TEXTBOOK_URL,
  totalPages: OFFICIAL_TEXTBOOK_TOTAL_PAGES,
  isActive: true,
  uploadedBy: 'system',
  createdAt: NOW_ISO,
  updatedAt: NOW_ISO,
};

export const SEED_QUIZ: Quiz = {
  id: 'kuis-pendidikan-pancasila-kelas-5',
  title: 'Kuis Pendidikan Pancasila Kelas V',
  description:
    'Evaluasi pemahaman materi Pancasila, Norma, Musyawarah, Keragaman Budaya, dan NKRI sesuai Buku Siswa Kelas V.',
  questionIds: ['soal-1', 'soal-2', 'soal-3', 'soal-4', 'soal-5'],
  questionCount: 5,
  pointsPerQuestion: 18,
  maxScore: 90,
  difficulty: 'semua',
  isActive: true,
  createdAt: NOW_ISO,
  updatedAt: NOW_ISO,
};

export const SEED_QUESTIONS: Question[] = [
  {
    id: 'soal-1',
    quizId: 'kuis-pendidikan-pancasila-kelas-5',
    question:
      'Menghormati teman yang sedang beribadah sesuai agama dan kepercayaannya masing-masing merupakan pengamalan Pancasila sila ke...',
    optionA: 'Kesatu (Ketuhanan Yang Maha Esa)',
    optionB: 'Kedua (Kemanusiaan yang Adil dan Beradab)',
    optionC: 'Ketiga (Persatuan Indonesia)',
    optionD: 'Kelima (Keadilan Sosial bagi Seluruh Rakyat Indonesia)',
    correctOption: 'A',
    points: 18,
    order: 1,
    isPublished: true,
    difficulty: 'mudah',
    chapter: 'Bab 1 • Pancasila dalam Kehidupanku',
    explanation:
      'Sila kesatu Ketuhanan Yang Maha Esa mengajarkan sikap beriman, bertakwa, dan menghormati kebebasan beragama setiap teman.',
    createdAt: NOW_ISO,
    updatedAt: NOW_ISO,
  },
  {
    id: 'soal-2',
    quizId: 'kuis-pendidikan-pancasila-kelas-5',
    question:
      'Dalam pemilihan ketua kelas V, seluruh siswa berdiskusi untuk mencapai kesepakatan bersama. Kegiatan tersebut mencerminkan nilai sila keempat yaitu...',
    optionA: 'Individualisme dalam berpendapat',
    optionB: 'Musyawarah untuk mencapai mufakat',
    optionC: 'Persaingan antar kelompok kelas',
    optionD: 'Menolak pendapat teman yang berbeda',
    correctOption: 'B',
    points: 18,
    order: 2,
    isPublished: true,
    difficulty: 'sedang',
    chapter: 'Bab 1 • Pancasila dalam Kehidupanku',
    explanation:
      'Sila keempat Pancasila menekankan musyawarah mufakat serta sikap lapang dada menerima hasil pemilihan secara adil.',
    createdAt: NOW_ISO,
    updatedAt: NOW_ISO,
  },
  {
    id: 'soal-3',
    quizId: 'kuis-pendidikan-pancasila-kelas-5',
    question:
      'Aturan yang bersumber dari hati nurani manusia tentang perbuatan baik dan buruk, seperti berkata jujur dan meminta maaf jika berbuat salah, disebut...',
    optionA: 'Norma Hukum',
    optionB: 'Norma Kesopanan',
    optionC: 'Norma Kesusilaan',
    optionD: 'Norma Adat Istiadat',
    correctOption: 'C',
    points: 18,
    order: 3,
    isPublished: true,
    difficulty: 'sedang',
    chapter: 'Bab 2 • Norma dalam Kehidupanku',
    explanation:
      'Norma kesusilaan bersumber langsung dari suara hati nurani manusia agar selalu bersikap jujur, adil, dan berakhlak baik.',
    createdAt: NOW_ISO,
    updatedAt: NOW_ISO,
  },
  {
    id: 'soal-4',
    quizId: 'kuis-pendidikan-pancasila-kelas-5',
    question:
      'Semboyan negara Indonesia "Bhinneka Tunggal Ika" mengandung makna penting bagi siswa Kelas V, yaitu...',
    optionA: 'Semua budaya daerah harus disamakan menjadi satu jenis',
    optionB: 'Siswa hanya perlu berteman dengan teman satu daerah saja',
    optionC: 'Keragaman suku dan budaya membuat bangsa mudah terpecah',
    optionD: 'Meskipun berbeda-beda suku, bahasa, dan budaya, kita tetap satu bangsa',
    correctOption: 'D',
    points: 18,
    order: 4,
    isPublished: true,
    difficulty: 'mudah',
    chapter: 'Bab 3 • Keragaman Budaya Indonesiaku',
    explanation:
      'Indonesia memiliki sekitar 1.340 suku dan 718 bahasa daerah yang bersatu dalam semboyan Bhinneka Tunggal Ika.',
    createdAt: NOW_ISO,
    updatedAt: NOW_ISO,
  },
  {
    id: 'soal-5',
    quizId: 'kuis-pendidikan-pancasila-kelas-5',
    question:
      'Berdasarkan karakteristik wilayah dan praktik gotong royong di Bab 4, tindakan paling tepat siswa Kelas V untuk menjaga kebersihan dan keutuhan lingkungan NKRI adalah...',
    optionA: 'Mengikuti upacara bendera dengan tertib, menjaga kerukunan lintas suku, dan ikut kerja bakti bersama warga sekolah',
    optionB: 'Memilih-milih teman bermain berdasarkan asal daerah',
    optionC: 'Mengabaikan jadwal piket kebersihan kelas bersama',
    optionD: 'Mengejek logat bahasa daerah teman saat berdiskusi',
    correctOption: 'A',
    points: 18,
    order: 5,
    isPublished: true,
    difficulty: 'sulit',
    chapter: 'Bab 4 • Aku dan Lingkungan Sekitarku',
    explanation:
      'Keutuhan NKRI dimulai dari kerukunan dan gotong royong nyata di lingkungan rumah, sekolah, dan masyarakat.',
    createdAt: NOW_ISO,
    updatedAt: NOW_ISO,
  },
];
