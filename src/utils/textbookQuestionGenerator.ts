import type { OptionKey, Question, QuestionDifficulty } from '../types/edu';

export type TextbookChapterFilter =
  | 'semua'
  | 'Bab 1'
  | 'Bab 2'
  | 'Bab 3'
  | 'Bab 4';

export type GeneratorDifficultyFilter = 'campuran' | QuestionDifficulty;

export interface TextbookQuestionBlueprint {
  code: string;
  chapter: 'Bab 1' | 'Bab 2' | 'Bab 3' | 'Bab 4';
  chapterLabel: string;
  difficulty: QuestionDifficulty;
  question: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctOption: OptionKey;
  explanation: string;
}

export const TEXTBOOK_QUESTION_BANK: TextbookQuestionBlueprint[] = [
  // =========================================================
  // BAB 1: PANCASILA DALAM KEHIDUPANKU (Hal. 19–52 PDF)
  // =========================================================
  {
    code: 'b1-m1',
    chapter: 'Bab 1',
    chapterLabel: 'Bab 1 • Pancasila dalam Kehidupanku',
    difficulty: 'mudah',
    question:
      'Setiap tanggal 1 Juni bangsa Indonesia memperingati Hari Lahir Pancasila. Peristiwa bersejarah pada tanggal 1 Juni 1945 adalah...',
    optionA: 'Pidato Ir. Sukarno yang menyampaikan gagasan Pancasila dalam sidang BPUPK',
    optionB: 'Pengesahan Pembukaan UUD 1945 oleh PPKI',
    optionC: 'Pembentukan Panitia Sembilan di Gedung Chuo Sangi In',
    optionD: 'Pembacaan Teks Proklamasi Kemerdekaan Indonesia',
    correctOption: 'A',
    explanation:
      'Buku Siswa Hal. 8–10: Pada 1 Juni 1945, Ir. Sukarno menyampaikan pidato tentang dasar negara yang dinamai Pancasila dalam sidang BPUPK.',
  },
  {
    code: 'b1-m2',
    chapter: 'Bab 1',
    chapterLabel: 'Bab 1 • Pancasila dalam Kehidupanku',
    difficulty: 'mudah',
    question:
      'Berdasarkan buku Pendidikan Pancasila Kelas V, lagu nasional "Garuda Pancasila" diciptakan oleh...',
    optionA: 'W.R. Supratman',
    optionB: 'Prohar Sudharnoto',
    optionC: 'C. Simandjuntak',
    optionD: 'L. Manik',
    correctOption: 'B',
    explanation:
      'Buku Siswa Bab 1: Lagu wajib "Garuda Pancasila" merupakan karya komponis Indonesia Prohar Sudharnoto.',
  },
  {
    code: 'b1-m3',
    chapter: 'Bab 1',
    chapterLabel: 'Bab 1 • Pancasila dalam Kehidupanku',
    difficulty: 'mudah',
    question:
      'Sila keempat Pancasila dilambangkan dengan gambar Kepala Banteng. Sikap berikut yang paling sesuai dengan sila keempat di kelas adalah...',
    optionA: 'Mengerjakan ulangan secara mandiri',
    optionB: 'Berdoa sebelum pelajaran dimulai',
    optionC: 'Bermusyawarah saat menentukan jadwal piket atau memilih ketua kelas',
    optionD: 'Memberi salam kepada ibu guru di gerbang sekolah',
    correctOption: 'C',
    explanation:
      'Buku Siswa Bab 1: Musyawarah mufakat dan pemilihan ketua kelas merupakan pengamalan nilai sila keempat Pancasila.',
  },
  {
    code: 'b1-s1',
    chapter: 'Bab 1',
    chapterLabel: 'Bab 1 • Pancasila dalam Kehidupanku',
    difficulty: 'sedang',
    question:
      'Dalam kisah pemilihan ketua kelas di Bab 1, Kadir memperoleh 11 suara, Ona 9 suara, dan Yamid 8 suara. Setelah hasil diumumkan, sikap Yamid dan Ona yang meneladani nilai Pancasila adalah...',
    optionA: 'Meminta pemilihan diulang terus sampai mereka menang',
    optionB: 'Menerima hasil suara terbanyak dengan lapang dada dan memberi ucapan selamat kepada Kadir',
    optionC: 'Menolak bekerja sama dalam kegiatan kelas yang dipimpin Kadir',
    optionD: 'Keluar dari ruangan kelas sebelum rapat selesai',
    correctOption: 'B',
    explanation:
      'Buku Siswa Bab 1 Subbab B: Jika mufakat belum tercapai, pemungutan suara dilakukan secara jujur dan semua pihak menerima keputusan bersama dengan lapang dada.',
  },
  {
    code: 'b1-s2',
    chapter: 'Bab 1',
    chapterLabel: 'Bab 1 • Pancasila dalam Kehidupanku',
    difficulty: 'sedang',
    question:
      'Panitia Sembilan berhasil merumuskan naskah rancangan Pembukaan UUD yang memuat rumusan Pancasila pada tanggal 22 Juni 1945. Dokumen bersejarah tersebut dikenal sebagai...',
    optionA: 'Dasasila Bandung',
    optionB: 'Sumpah Pemuda',
    optionC: 'Piagam Jakarta (Jakarta Charter)',
    optionD: 'Dekrit Presiden',
    correctOption: 'C',
    explanation:
      'Buku Siswa Bab 1 Subbab A: Pada fase perumusan tanggal 22 Juni 1945, Panitia Sembilan menghasilkan Piagam Jakarta.',
  },
  {
    code: 'b1-s3',
    chapter: 'Bab 1',
    chapterLabel: 'Bab 1 • Pancasila dalam Kehidupanku',
    difficulty: 'sedang',
    question:
      'Pembiasaan perilaku Pancasila menurut Buku Siswa Kelas V sebaiknya dimulai dari target yang "sangat kecil" hingga "sangat besar". Contoh pembiasaan target sangat kecil yang konsisten di rumah adalah...',
    optionA: 'Membaca buku selama beberapa bulan sekali saja',
    optionB: 'Mengucapkan terima kasih dan merapikan tempat tidur setiap pagi secara rutin',
    optionC: 'Menunggu perintah orang tua terlebih dahulu sebelum membantu',
    optionD: 'Menyumbang hanya saat ada perlombaan di sekolah',
    correctOption: 'B',
    explanation:
      'Buku Siswa Bab 1 Subbab C ("Bisa karena terbiasa"): Pembiasaan berkelanjutan dimulai dari kebiasaan ringan setiap hari seperti bersikap santun dan merapikan kamar.',
  },
  {
    code: 'b1-h1',
    chapter: 'Bab 1',
    chapterLabel: 'Bab 1 • Pancasila dalam Kehidupanku',
    difficulty: 'sulit',
    question:
      'Urutan tiga fase sejarah kelahiran Pancasila yang tepat sebelum resmi menjadi dasar negara Republik Indonesia adalah...',
    optionA: 'Pengesahan (PPKI) → Perumusan (Panitia Sembilan) → Perintisan (BPUPK)',
    optionB: 'Perumusan (Piagam Jakarta) → Pengesahan (PPKI) → Perintisan (BPUPK)',
    optionC: 'Perintisan (Sidang BPUPK 1 Juni 1945) → Perumusan (Piagam Jakarta 22 Juni 1945) → Pengesahan (PPKI 18 Agustus 1945)',
    optionD: 'Proklamasi Kemerdekaan → Pembentukan BPUPK → Perumusan Piagam Jakarta',
    correctOption: 'C',
    explanation:
      'Buku Siswa Bab 1 Subbab A: Lini masa sejarah Pancasila terdiri atas 3 fase berurutan: Perintisan (BPUPK 29 Mei–1 Juni 1945), Perumusan (Piagam Jakarta 22 Juni 1945), dan Pengesahan (PPKI 18 Agustus 1945).',
  },
  {
    code: 'b1-h2',
    chapter: 'Bab 1',
    chapterLabel: 'Bab 1 • Pancasila dalam Kehidupanku',
    difficulty: 'sulit',
    question:
      'Para pendiri bangsa memiliki perbedaan latar belakang suku, agama, dan pandangan saat merumuskan dasar negara, tetapi tetap mengutamakan persatuan Indonesia. Nilai keteladanan utama yang ditunjukkan oleh peristiwa perubahan kalimat sila pertama pada 18 Agustus 1945 adalah...',
    optionA: 'Sikap egois mempertahankan pendapat pribadi tanpa kompromi',
    optionB: 'Semangat patriotisme, kebijaksanaan, dan mengutamakan keutuhan bangsa di atas kepentingan golongan',
    optionC: 'Keinginan untuk menunda kemerdekaan Indonesia lebih lama',
    optionD: 'Menyerahkan seluruh keputusan kepada pemerintah asing',
    correctOption: 'B',
    explanation:
      'Buku Siswa Bab 1 Subbab B: Perubahan rumusan pada 18 Agustus 1945 menunjukkan kebesaran jiwa, toleransi, musyawarah, dan semangat menjaga persatuan seluruh rakyat Indonesia.',
  },
  {
    code: 'b1-h3',
    chapter: 'Bab 1',
    chapterLabel: 'Bab 1 • Pancasila dalam Kehidupanku',
    difficulty: 'sulit',
    question:
      'Ir. Sukarno pada tahun 1945 menegaskan, "Negara Indonesia merdeka berasaskan Ketuhanan Yang Maha Esa!". Makna kutipan tersebut bagi kehidupan bersekolah di Kelas V adalah...',
    optionA: 'Semua kegiatan sekolah hanya boleh diikuti oleh satu golongan saja',
    optionB: 'Setiap warga sekolah wajib saling menghormati kebebasan beragama dan beribadah dengan rukun',
    optionC: 'Siswa tidak perlu bekerja sama dengan teman yang berbeda agama',
    optionD: 'Upacara bendera menggantikan seluruh kegiatan keagamaan',
    correctOption: 'B',
    explanation:
      'Buku Siswa Bab 1: Nilai Ketuhanan Yang Maha Esa menjiwai toleransi beragama, saling menghargai ibadah teman, dan kerukunan antarumat beragama.',
  },

  // =========================================================
  // BAB 2: NORMA DALAM KEHIDUPANKU (Hal. 53–90 PDF)
  // =========================================================
  {
    code: 'b2-m1',
    chapter: 'Bab 2',
    chapterLabel: 'Bab 2 • Norma dalam Kehidupanku',
    difficulty: 'mudah',
    question:
      'Aturan atau kaidah yang berasal dari Tuhan Yang Maha Esa melalui kitab suci dan berlaku bagi pemeluknya disebut...',
    optionA: 'Norma Agama',
    optionB: 'Norma Kesopanan',
    optionC: 'Norma Hukum',
    optionD: 'Norma Adat',
    correctOption: 'A',
    explanation:
      'Buku Siswa Bab 2 Subbab A: Norma agama adalah aturan hidup yang bersumber dari wahyu Tuhan Yang Maha Esa dalam kitab suci.',
  },
  {
    code: 'b2-m2',
    chapter: 'Bab 2',
    chapterLabel: 'Bab 2 • Norma dalam Kehidupanku',
    difficulty: 'mudah',
    question:
      'Mengucapkan salam saat bertemu guru, tidak berbicara kasar, serta antre dengan tertib di kantin merupakan penerapan dari...',
    optionA: 'Norma Hukum',
    optionB: 'Norma Kesopanan',
    optionC: 'Norma Lalu Lintas',
    optionD: 'Norma Perdagangan',
    correctOption: 'B',
    explanation:
      'Buku Siswa Bab 2 Subbab A: Norma kesopanan berasal dari kebiasaan dan tata krama pergaulan sehari-hari di masyarakat dan sekolah.',
  },
  {
    code: 'b2-m3',
    chapter: 'Bab 2',
    chapterLabel: 'Bab 2 • Norma dalam Kehidupanku',
    difficulty: 'mudah',
    question:
      'Sesuatu yang mutlak harus dilakukan oleh seseorang dengan penuh tanggung jawab, seperti belajar dengan tekun dan menjaga kebersihan kelas, disebut...',
    optionA: 'Hak',
    optionB: 'Hadiah',
    optionC: 'Kewajiban',
    optionD: 'Penghargaan',
    correctOption: 'C',
    explanation:
      'Buku Siswa Bab 2 & Glosarium: Kewajiban adalah sesuatu yang harus dikerjakan atau dilaksanakan dengan tanggung jawab sebelum menuntut hak.',
  },
  {
    code: 'b2-s1',
    chapter: 'Bab 2',
    chapterLabel: 'Bab 2 • Norma dalam Kehidupanku',
    difficulty: 'sedang',
    question:
      'Norma yang memiliki sanksi paling tegas dan memaksa (seperti denda atau hukuman penjara) karena dibuat oleh lembaga resmi negara adalah...',
    optionA: 'Norma Kesusilaan',
    optionB: 'Norma Kesopanan',
    optionC: 'Norma Agama',
    optionD: 'Norma Hukum',
    correctOption: 'D',
    explanation:
      'Buku Siswa Bab 2 Subbab A: Norma hukum bersifat tertulis, dibuat oleh negara/pemerintah, dan memiliki sanksi tegas yang memaksa.',
  },
  {
    code: 'b2-s2',
    chapter: 'Bab 2',
    chapterLabel: 'Bab 2 • Norma dalam Kehidupanku',
    difficulty: 'sedang',
    question:
      'Dalam komik semut pada Bab 2 Buku Pendidikan Pancasila, semut berjalan berbaris rapi dan bekerja sama membawa makanan karena naluri, sedangkan manusia menaati norma karena dikaruniai...',
    optionA: 'Tenaga fisik yang lebih besar',
    optionB: 'Akal budi dan hati nurani',
    optionC: 'Jumlah populasi yang sedikit',
    optionD: 'Alat komunikasi elektronik',
    correctOption: 'B',
    explanation:
      'Buku Siswa Bab 2 Subbab B: Tuhan menganugerahi manusia akal pikiran dan hati nurani untuk memahami norma, bekerja sama, dan saling membantu.',
  },
  {
    code: 'b2-s3',
    chapter: 'Bab 2',
    chapterLabel: 'Bab 2 • Norma dalam Kehidupanku',
    difficulty: 'sedang',
    question:
      'Di sebuah rumah, keluarga bermusyawarah membagi tugas membersihkan halaman, menyapu ruang tamu, dan mencuci piring. Manfaat utama musyawarah keluarga tersebut adalah...',
    optionA: 'Pekerjaan hanya menumpuk pada satu anggota keluarga',
    optionB: 'Tercipta pembagian tugas yang adil berdasarkan kesepakatan bersama',
    optionC: 'Menunda waktu membersihkan rumah hingga akhir bulan',
    optionD: 'Menghilangkan kewajiban anak membantu orang tua',
    correctOption: 'B',
    explanation:
      'Buku Siswa Bab 2 Subbab D: Musyawarah menghasilkan keputusan adil yang disepakati bersama sehingga semua anggota merasa bertanggung jawab melaksanakannya.',
  },
  {
    code: 'b2-h1',
    chapter: 'Bab 2',
    chapterLabel: 'Bab 2 • Norma dalam Kehidupanku',
    difficulty: 'sulit',
    question:
      'Seorang siswa tanpa sengaja memecahkan kotak pensil temannya saat tidak ada orang lain yang melihat. Hati nuraninya merasa bersalah sehingga ia segera mengakui perbuatannya dan meminta maaf. Peristiwa tersebut menunjukkan bekerjanya...',
    optionA: 'Norma Hukum karena ada denda dari sekolah',
    optionB: 'Norma Kesusilaan karena bersumber dari hati nurani tentang baik dan buruk',
    optionC: 'Norma Kesopanan karena menyangkut cara berpakaian',
    optionD: 'Hak istimewa siswa tanpa kewajiban',
    correctOption: 'B',
    explanation:
      'Buku Siswa Bab 2 Subbab A: Norma kesusilaan bersumber dari hati nurani manusia; sanksinya berupa rasa penyesalan dan bersalah saat berbuat tidak jujur.',
  },
  {
    code: 'b2-h2',
    chapter: 'Bab 2',
    chapterLabel: 'Bab 2 • Norma dalam Kehidupanku',
    difficulty: 'sulit',
    question:
      'Dalam Buku Pendidikan Pancasila Kelas V dijelaskan bahwa "di mana ada kewajiban, di situ akan timbul hak". Hubungan yang tepat antara kewajiban dan hak bagi seorang siswa di sekolah adalah...',
    optionA: 'Siswa menuntut nilai bagus terlebih dahulu sebelum mau belajar dan mengerjakan tugas',
    optionB: 'Setelah melaksanakan kewajiban menjaga kebersihan kelas, siswa berhak belajar di ruang kelas yang nyaman dan bersih',
    optionC: 'Siswa hanya boleh menerima hak tanpa perlu menaati tata tertib sekolah',
    optionD: 'Hak hanya diberikan kepada pengurus kelas saja',
    correctOption: 'B',
    explanation:
      'Buku Siswa Bab 2 Subbab A: Hak dan kewajiban harus berjalan seimbang; pelaksanaan kewajiban melahirkan hak yang layak diterima.',
  },
  {
    code: 'b2-h3',
    chapter: 'Bab 2',
    chapterLabel: 'Bab 2 • Norma dalam Kehidupanku',
    difficulty: 'sulit',
    question:
      'Ki Hajar Dewantara berpesan bahwa apa pun yang dilakukan seseorang hendaknya bermanfaat bagi dirinya sendiri, bangsanya, dan manusia pada umumnya. Penerapan pesan tersebut saat bermusyawarah di kelas adalah...',
    optionA: 'Mengusulkan keputusan yang hanya menguntungkan kelompok teman dekat',
    optionB: 'Mendengarkan pendapat teman dengan santun dan memilih solusi terbaik bagi kebaikan seluruh kelas',
    optionC: 'Diam saja dan langsung memprotes setelah keputusan ditetapkan',
    optionD: 'Memaksakan usulan pribadi meskipun mayoritas kelas menolak',
    correctOption: 'B',
    explanation:
      'Buku Siswa Bab 2: Semangat musyawarah Pancasila bertujuan mencari mufakat yang memberi manfaat luas dan adil bagi semua pihak.',
  },

  // =========================================================
  // BAB 3: KERAGAMAN BUDAYA INDONESIAKU (Hal. 91–138 PDF)
  // =========================================================
  {
    code: 'b3-m1',
    chapter: 'Bab 3',
    chapterLabel: 'Bab 3 • Keragaman Budaya Indonesiaku',
    difficulty: 'mudah',
    question:
      'Semboyan negara Republik Indonesia yang tertulis pada pita di cengkeraman Garuda Pancasila adalah "Bhinneka Tunggal Ika", yang berarti...',
    optionA: 'Bersatu kita teguh, bercerai kita runtuh',
    optionB: 'Berbeda-beda tetapi tetap satu jua',
    optionC: 'Sama rata dan sama rasa',
    optionD: 'Satu bahasa untuk satu daerah',
    correctOption: 'B',
    explanation:
      'Buku Siswa Bab 3: Bhinneka Tunggal Ika berasal dari bahasa Jawa Kuno yang berarti "Berbeda-beda tetapi tetap satu jua".',
  },
  {
    code: 'b3-m2',
    chapter: 'Bab 3',
    chapterLabel: 'Bab 3 • Keragaman Budaya Indonesiaku',
    difficulty: 'mudah',
    question:
      'Berdasarkan profil budaya daerah di Bab 3, alat musik petik tradisional Sasando dan lagu "Potong Bebek Angsa" berasal dari provinsi...',
    optionA: 'Lampung',
    optionB: 'Gorontalo',
    optionC: 'Nusa Tenggara Timur (NTT)',
    optionD: 'Kalimantan Utara',
    correctOption: 'C',
    explanation:
      'Buku Siswa Bab 3 Hal. 90–103: Sasando merupakan alat musik tradisional khas Nusa Tenggara Timur (NTT), bersama rumah adat Musalaki dan Tari Bonet.',
  },
  {
    code: 'b3-m3',
    chapter: 'Bab 3',
    chapterLabel: 'Bab 3 • Keragaman Budaya Indonesiaku',
    difficulty: 'mudah',
    question:
      'Rumah adat Joglo, senjata tradisional Clurit, dan lagu daerah "Rek Ayo Rek" berasal dari provinsi...',
    optionA: 'Jawa Timur',
    optionB: 'Maluku',
    optionC: 'Sumatera Barat',
    optionD: 'Sulawesi Selatan',
    correctOption: 'A',
    explanation:
      'Buku Siswa Bab 3 Subbab A: Profil budaya Jawa Timur menampilkan makanan Sate Madura, rumah adat Joglo, Tari Jaranan, senjata Clurit, dan lagu "Rek Ayo Rek".',
  },
  {
    code: 'b3-s1',
    chapter: 'Bab 3',
    chapterLabel: 'Bab 3 • Keragaman Budaya Indonesiaku',
    difficulty: 'sedang',
    question:
      'Indonesia memiliki sekitar 1.340 suku bangsa dan 718 bahasa daerah yang tersebar di 38 provinsi. Alat pemersatu utama agar warga dari berbagai daerah dapat saling berkomunikasi adalah...',
    optionA: 'Bahasa asing dari negara lain',
    optionB: 'Bahasa Indonesia sebagai bahasa persatuan',
    optionC: 'Bahasa isyarat khusus satu suku saja',
    optionD: 'Satu pakaian adat saja di seluruh provinsi',
    correctOption: 'B',
    explanation:
      'Buku Siswa Bab 3 Pengantar: Meskipun terdapat 718 bahasa daerah, Bahasa Indonesia menjadi bahasa nasional yang mempersatukan seluruh rakyat Indonesia.',
  },
  {
    code: 'b3-s2',
    chapter: 'Bab 3',
    chapterLabel: 'Bab 3 • Keragaman Budaya Indonesiaku',
    difficulty: 'sedang',
    question:
      'Di Bab 3 terdapat profil budaya Provinsi Maluku yang terkenal sebagai Kepulauan Rempah. Rumah adat, tarian tradisional, dan lagu daerah dari Maluku yang tepat adalah...',
    optionA: 'Rumah Dulohupa, Tari Saronde, Lagu Hulandalo Lipu\'u',
    optionB: 'Rumah Baileo, Tari Cakelele, Lagu Rasa Sayange',
    optionC: 'Rumah Nuwou Sesat, Tari Sembah, Lagu Sang Bumi Ruwa Jurai',
    optionD: 'Rumah Baloy, Tari Lalatip, Lagu Bebilin',
    correctOption: 'B',
    explanation:
      'Buku Siswa Bab 3 Subbab A: Maluku memiliki rumah adat Baileo, Tari Cakelele, senjata Parang Salawaku, alat musik Tahuri, minuman Air Guraka, dan lagu "Rasa Sayange".',
  },
  {
    code: 'b3-s3',
    chapter: 'Bab 3',
    chapterLabel: 'Bab 3 • Keragaman Budaya Indonesiaku',
    difficulty: 'sedang',
    question:
      'Dalam kisah Komik Taman Mini Indonesia Indah (TMII) di Bab 3, siswa mencicipi Segubal khas Lampung dan Embal khas Maluku. Sikap yang patut diteladani siswa terhadap kuliner dan budaya daerah lain adalah...',
    optionA: 'Merasa makanan daerah sendiri paling enak dan merendahkan makanan daerah lain',
    optionB: 'Terbuka mengenal, menghargai, dan bangga terhadap kekayaan budaya Nusantara',
    optionC: 'Melarang teman membawa makanan khas daerahnya ke sekolah',
    optionD: 'Hanya mau mempelajari budaya dari luar negeri',
    correctOption: 'B',
    explanation:
      'Buku Siswa Bab 3 Subbab B: Mengenal budaya daerah lain menumbuhkan rasa saling menghormati, toleransi, dan kebanggaan sebagai bangsa Indonesia.',
  },
  {
    code: 'b3-h1',
    chapter: 'Bab 3',
    chapterLabel: 'Bab 3 • Keragaman Budaya Indonesiaku',
    difficulty: 'sulit',
    question:
      'Perhatikan kutipan Abdurrahman Wahid (Gus Dur) pada Bab 3: "Semakin tinggi ilmu seseorang, maka semakin besar rasa toleransinya." Makna mendalam kutipan tersebut dalam pergaulan siswa Kelas V adalah...',
    optionA: 'Siswa yang pandai boleh mengejek logat bahasa daerah teman yang baru pindah',
    optionB: 'Semakin luas pengetahuan seseorang tentang keragaman bangsa, semakin bijaksana ia menghormati perbedaan',
    optionC: 'Toleransi berarti memaksa semua teman mengikuti satu adat yang sama',
    optionD: 'Belajar ilmu pengetahuan tidak ada hubungannya dengan sikap menghargai sesama',
    correctOption: 'B',
    explanation:
      'Buku Siswa Bab 3: Pengetahuan tentang keberagaman 1.340 suku dan 718 bahasa daerah seharusnya melahirkan sikap toleran, rendah hati, dan menghargai perbedaan.',
  },
  {
    code: 'b3-h2',
    chapter: 'Bab 3',
    chapterLabel: 'Bab 3 • Keragaman Budaya Indonesiaku',
    difficulty: 'sulit',
    question:
      'Pasangan Provinsi, Rumah Adat, dan Senjata/Alat Musik Tradisional dari Bab 3 berikut ini yang paling tepat adalah...',
    optionA: 'Lampung — Rumah Nuwou Sesat — Alat musik Kulintang Pring & Badik Lampung',
    optionB: 'Gorontalo — Rumah Musalaki — Senjata Mandau',
    optionC: 'Kalimantan Utara — Rumah Joglo — Alat musik Sasando',
    optionD: 'Maluku — Rumah Dulohupa — Alat musik Bonang',
    correctOption: 'A',
    explanation:
      'Buku Siswa Bab 3 Subbab A: Lampung (Nuwou Sesat, Badik Lampung, Tari Sembah, Kulintang Pring); Gorontalo (Dulohupa, Baladu, Polopalo); Kaltara (Baloy, Mandau, Jatung Utang).',
  },
  {
    code: 'b3-h3',
    chapter: 'Bab 3',
    chapterLabel: 'Bab 3 • Keragaman Budaya Indonesiaku',
    difficulty: 'sulit',
    question:
      'Pada acara Pentas Seni 17 Agustus di Bab 3, Daniel memainkan Sasando dari NTT sementara Ona, Yamid, Kadir, Aisyah, dan Atu berkolaborasi menampilkan tarian dan lagu daerah. Mengapa kegiatan pentas seni daerah penting bagi pelestarian budaya?',
    optionA: 'Karena budaya hanya dapat dilestarikan jika disimpan di gudang museum tanpa dipraktikkan',
    optionB: 'Karena generasi muda langsung mempelajari, mementaskan, dan bangga mewariskan budaya daerah secara nyata',
    optionC: 'Karena membuat setiap daerah bersaing menjatuhkan daerah lain',
    optionD: 'Karena menggantikan lagu Indonesia Raya dalam upacara sekolah',
    correctOption: 'B',
    explanation:
      'Buku Siswa Bab 3 Subbab B: Pelestarian budaya terjadi ketika anak-anak mengenal, mempraktikkan, membuat karya (komik/pentas seni), dan menghargainya bersama.',
  },

  // =========================================================
  // BAB 4: AKU DAN LINGKUNGAN SEKITARKU (Hal. 139–171 PDF)
  // =========================================================
  {
    code: 'b4-m1',
    chapter: 'Bab 4',
    chapterLabel: 'Bab 4 • Aku dan Lingkungan Sekitarku',
    difficulty: 'mudah',
    question:
      'Wilayah yang berada di tepi laut dengan garis pantai landai berpasir maupun terjal, serta menjadi habitat kepiting, udang, dan penyu adalah karakteristik wilayah...',
    optionA: 'Pegunungan',
    optionB: 'Perkotaan',
    optionC: 'Pesisir / Pantai',
    optionD: 'Persawahan',
    correctOption: 'C',
    explanation:
      'Buku Siswa Bab 4 Subbab A: Wilayah pesisir/pantai merupakan daerah pertemuan daratan dan laut dengan biota khas seperti kepiting, udang, dan kura-kura/penyu.',
  },
  {
    code: 'b4-m2',
    chapter: 'Bab 4',
    chapterLabel: 'Bab 4 • Aku dan Lingkungan Sekitarku',
    difficulty: 'mudah',
    question:
      'Berdasarkan lagu wajib di Bab 4, lagu "Satu Nusa Satu Bangsa" yang menumbuhkan cinta tanah air diciptakan oleh...',
    optionA: 'L. Manik',
    optionB: 'Ibu Sud',
    optionC: 'R. Suharjo',
    optionD: 'Ismail Marzuki',
    correctOption: 'A',
    explanation:
      'Buku Siswa Bab 4: Lagu wajib "Satu Nusa Satu Bangsa" diciptakan oleh Liberty Manik (L. Manik).',
  },
  {
    code: 'b4-m3',
    chapter: 'Bab 4',
    chapterLabel: 'Bab 4 • Aku dan Lingkungan Sekitarku',
    difficulty: 'mudah',
    question:
      'Objek khas daerah berupa Jam Gadang berada di Kota Bukittinggi (Sumatera Barat), sedangkan Gedung Sate merupakan bangunan bersejarah khas Kota...',
    optionA: 'Palembang',
    optionB: 'Bandung',
    optionC: 'Kediri',
    optionD: 'Magelang',
    correctOption: 'B',
    explanation:
      'Buku Siswa Bab 4 Subbab A: Gedung Sate adalah objek khas Kota Bandung (Jawa Barat), sedangkan Jembatan Ampera di Palembang dan Candi Borobudur di Magelang.',
  },
  {
    code: 'b4-s1',
    chapter: 'Bab 4',
    chapterLabel: 'Bab 4 • Aku dan Lingkungan Sekitarku',
    difficulty: 'sedang',
    question:
      'Perhatikan komik "Menjenguk Teman yang Sedang Sakit" di awal Bab 4. Meskipun Daniel memiliki perbedaan suku dan agama dengan teman-temannya, sikap teman-teman sekelas yang tepat adalah...',
    optionA: 'Membiarkan Daniel sembuh sendiri tanpa berkunjung',
    optionB: 'Bekerja sama menjenguk dan mendoakan kesembuhan Daniel dengan tulus sebagai wujud persaudaraan',
    optionC: 'Hanya mau menjenguk teman yang berasal dari daerah yang sama',
    optionD: 'Meminta Daniel mengerjakan tugas piket meski sedang sakit',
    correctOption: 'B',
    explanation:
      'Buku Siswa Bab 4: Kepedulian dan gotong royong melampaui perbedaan suku maupun agama demi menjaga persatuan lingkungan sekitar.',
  },
  {
    code: 'b4-s2',
    chapter: 'Bab 4',
    chapterLabel: 'Bab 4 • Aku dan Lingkungan Sekitarku',
    difficulty: 'sedang',
    question:
      'Wilayah pedesaan umumnya lebih dekat dengan lingkungan alam dan memiliki jenis pekerjaan yang relatif seragam (homogen) seperti pertanian, peternakan, dan perikanan. Berbeda dengan wilayah perkotaan yang ditandai oleh...',
    optionA: 'Ketinggian lereng yang selalu bersalju',
    optionB: 'Gedung-gedung bertingkat tinggi, kepadatan penduduk, dan aktivitas jasa/industri beragam',
    optionC: 'Tidak adanya kantor pemerintahan kabupaten atau kota',
    optionD: 'Seluruh wilayahnya terdiri atas lahan sawah berlumpur',
    correctOption: 'B',
    explanation:
      'Buku Siswa Bab 4 Subbab A: Perkotaan dicirikan gedung bertingkat, aktivitas ekonomi beragam (perdagangan/jasa/industri), dan kepadatan lalu lintas serta polusi lebih tinggi.',
  },
  {
    code: 'b4-s3',
    chapter: 'Bab 4',
    chapterLabel: 'Bab 4 • Aku dan Lingkungan Sekitarku',
    difficulty: 'sedang',
    question:
      'Dalam praktik merancang kegiatan kelas di Bab 4, siswa diajak memainkan kembali permainan tradisional seperti egrang, congklak, dan gasing secara berkelompok. Pembagian peran panitia (ketua, sekretaris, bendahara, seksi acara) melatih...',
    optionA: 'Kemampuan menyuruh teman bekerja sendiri',
    optionB: 'Gotong royong, tanggung jawab bersama, dan kepemimpinan demokratis di kelas',
    optionC: 'Persaingan tidak sehat antar siswa',
    optionD: 'Kebiasaan bermain gawai sepanjang hari',
    correctOption: 'B',
    explanation:
      'Buku Siswa Bab 4 Subbab C: Kepanitiaan sederhana mengajarkan koordinasi, tanggung jawab, dan semangat gotong royong dalam kegiatan sekolah.',
  },
  {
    code: 'b4-h1',
    chapter: 'Bab 4',
    chapterLabel: 'Bab 4 • Aku dan Lingkungan Sekitarku',
    difficulty: 'sulit',
    question:
      'Pembukaan UUD Negara Republik Indonesia Tahun 1945 Alinea ke-3 menegaskan bahwa kemerdekaan bangsa Indonesia merupakan berkah rahmat Allah Yang Maha Kuasa dan didorong oleh keinginan luhur untuk hidup berkebangsaan yang bebas. Dalam kehidupan bernegara di wilayah kepulauan NKRI, hal ini berarti...',
    optionA: 'Setiap pulau boleh memisahkan diri menjadi negara sendiri',
    optionB: 'Seluruh wilayah kabupaten, kota, dan provinsi bersatu utuh sebagai Negara Kesatuan Republik Indonesia',
    optionC: 'Hanya ibu kota negara yang berhak mendapatkan pembangunan',
    optionD: 'Masyarakat pesisir tidak perlu bekerja sama dengan masyarakat pegunungan',
    correctOption: 'B',
    explanation:
      'Buku Siswa Bab 4 Subbab A: NKRI adalah negara kepulauan terbesar dengan satu kesatuan wilayah dari tingkat desa/kelurahan hingga provinsi.',
  },
  {
    code: 'b4-h2',
    chapter: 'Bab 4',
    chapterLabel: 'Bab 4 • Aku dan Lingkungan Sekitarku',
    difficulty: 'sulit',
    question:
      'Jika siswa diminta merancang proyek "Andai Aku Menjadi Pemimpin Daerah" untuk mengatasi sampah di kota atau desa, langkah paling sesuai dengan prinsip gotong royong Pancasila adalah...',
    optionA: 'Menunggu bantuan daerah lain tanpa mengajak warga setempat bergerak',
    optionB: 'Mengajak masyarakat, sekolah, dan pengurus RT/RW memilah sampah serta mengadakan kerja bakti rutin kampanye "Kotaku Bersih"',
    optionC: 'Membuang seluruh sampah ke sungai agar lingkungan rumah terlihat bersih',
    optionD: 'Menutup taman kota agar warga tidak berkunjung lagi',
    correctOption: 'B',
    explanation:
      'Buku Siswa Bab 4 Subbab B ("Kotaku Bersih"): Pemimpin yang baik mengajak kolaborasi warga, membangun kesadaran menjaga lingkungan, dan menggerakkan gotong royong nyata.',
  },
  {
    code: 'b4-h3',
    chapter: 'Bab 4',
    chapterLabel: 'Bab 4 • Aku dan Lingkungan Sekitarku',
    difficulty: 'sulit',
    question:
      'Mengapa masyarakat di wilayah pegunungan, pesisir, pedesaan, dan perkotaan saling bergantung satu sama lain dalam menjaga keutuhan NKRI?',
    optionA: 'Karena setiap wilayah memiliki sumber daya dan karakteristik geografis berbeda yang saling melengkapi kebutuhan hidup bersama',
    optionB: 'Karena seluruh wilayah memiliki suhu udara dan hasil bumi yang sama persis',
    optionC: 'Karena wilayah pegunungan hanya bisa dihuni pada musim hujan',
    optionD: 'Karena perkotaan menghasilkan seluruh padi dan ikan laut tanpa bantuan daerah lain',
    correctOption: 'A',
    explanation:
      'Buku Siswa Bab 4: Perbedaan karakteristik alam (ikan dari pesisir, sayur dari pegunungan, beras dari persawahan, layanan jasa dari perkotaan) memperkuat kerja sama dan persatuan NKRI.',
  },
];

export interface GenerateQuestionsInput {
  chapter: TextbookChapterFilter;
  difficulty: GeneratorDifficultyFilter;
  count: number;
  quizId: string;
  existingQuestions: Question[];
  pointsPerQuestion?: number;
  startOrder?: number;
}

export interface GeneratedQuestionDraft {
  idCode: string;
  quizId: string;
  question: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctOption: OptionKey;
  points: number;
  order: number;
  isPublished: boolean;
  difficulty: QuestionDifficulty;
  chapter: string;
  explanation: string;
}

export interface GenerateQuestionsOutput {
  drafts: GeneratedQuestionDraft[];
  availableFreshCount: number;
  usedFallbackDuplicates: boolean;
}

function normalizePromptKey(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]/g, '');
}

export function generateTextbookQuestions(
  input: GenerateQuestionsInput
): GenerateQuestionsOutput {
  const safeCount = Math.max(1, Math.min(20, Math.floor(input.count) || 5));
  const pts = Math.max(1, Math.min(100, Math.floor(input.pointsPerQuestion || 18)));
  const startOrder = Math.max(1, Math.floor(input.startOrder || 1));

  const chapterCandidates = TEXTBOOK_QUESTION_BANK.filter(
    (item) => input.chapter === 'semua' || item.chapter === input.chapter
  );

  const difficultyCandidates = chapterCandidates.filter(
    (item) => input.difficulty === 'campuran' || item.difficulty === input.difficulty
  );

  const existingNormalized = new Set(
    input.existingQuestions.map((q) => normalizePromptKey(q.question))
  );

  const freshPool = difficultyCandidates.filter(
    (item) => !existingNormalized.has(normalizePromptKey(item.question))
  );

  let orderedPool: TextbookQuestionBlueprint[] = [];
  if (input.difficulty === 'campuran') {
    const easy = freshPool.filter((i) => i.difficulty === 'mudah');
    const med = freshPool.filter((i) => i.difficulty === 'sedang');
    const hard = freshPool.filter((i) => i.difficulty === 'sulit');
    const maxLen = Math.max(easy.length, med.length, hard.length);
    for (let idx = 0; idx < maxLen; idx += 1) {
      if (easy[idx]) orderedPool.push(easy[idx]);
      if (med[idx]) orderedPool.push(med[idx]);
      if (hard[idx]) orderedPool.push(hard[idx]);
    }
  } else {
    orderedPool = [...freshPool];
  }

  let usedFallbackDuplicates = false;
  if (orderedPool.length < safeCount) {
    const pickedCodes = new Set(orderedPool.map((p) => p.code));
    for (const item of difficultyCandidates) {
      if (orderedPool.length >= safeCount) break;
      if (!pickedCodes.has(item.code)) {
        orderedPool.push(item);
        pickedCodes.add(item.code);
        usedFallbackDuplicates = true;
      }
    }
  }

  const chosen = orderedPool.slice(0, safeCount);
  const drafts: GeneratedQuestionDraft[] = chosen.map((item, idx) => ({
    idCode: item.code,
    quizId: input.quizId,
    question: item.question,
    optionA: item.optionA,
    optionB: item.optionB,
    optionC: item.optionC,
    optionD: item.optionD,
    correctOption: item.correctOption,
    points: pts,
    order: startOrder + idx,
    isPublished: true,
    difficulty: item.difficulty,
    chapter: item.chapterLabel,
    explanation: item.explanation,
  }));

  return {
    drafts,
    availableFreshCount: freshPool.length,
    usedFallbackDuplicates,
  };
}
