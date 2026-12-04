import fs from 'node:fs';
import path from 'node:path';

/**
 * Menghasilkan file PDF valid (8 halaman) berisi Buku Pendidikan Pancasila Kelas V SD
 * yang dapat langsung dibaca oleh pdfjs-dist tanpa ketergantungan eksternal.
 */
const pages = [
  {
    header: 'BUKU PENDIDIKAN PANCASILA - KELAS V SD',
    chapter: 'Sampul & Pengantar Pembelajaran',
    title: 'Belajar Pendidikan Pancasila untuk Generasi Hebat',
    lines: [
      'Jenjang Pendidikan : Sekolah Dasar (SD) / MI',
      'Kelas              : V (Lima) - Kurikulum Merdeka',
      'Mata Pelajaran     : Pendidikan Pancasila',
      'Platform           : EDU PANCASILA',
      '',
      'Kata Pengantar:',
      'Buku digital ini disusun untuk membantu siswa Kelas V memahami dan',
      'mengamalkan nilai-nilai luhur Pancasila dalam kehidupan sehari-hari,',
      'baik di lingkungan keluarga, sekolah, maupun masyarakat.',
      '',
      'Daftar Isi Singkat:',
      'Halaman 2 : Bab 1 - Pancasila sebagai Dasar Negara & Pandangan Hidup',
      'Halaman 3 : Bab 1 - Keteladanan Sila ke-1 sampai Sila ke-5',
      'Halaman 4 : Bab 2 - Norma, Hak, dan Kewajiban Anak di Sekolah',
      'Halaman 5 : Bab 2 - Musyawarah untuk Mencapai Mufakat',
      'Halaman 6 : Bab 3 - Keragaman Budaya dan Bhinneka Tunggal Ika',
      'Halaman 7 : Bab 4 - Menjaga Keutuhan Negara Kesatuan RI (NKRI)',
      'Halaman 8 : Rangkuman & Refleksi Pengamalan Pancasila',
    ],
  },
  {
    header: 'BAB 1 : PANCASILA DALAM KEHIDUPANKU',
    chapter: 'Halaman 2 dari 8',
    title: 'Makna dan Kedudukan Pancasila',
    lines: [
      'Pancasila berasal dari bahasa Sanskerta: "Panca" berarti lima dan "Sila"',
      'berarti dasar atau asas. Pancasila adalah dasar negara Republik Indonesia',
      'sekaligus pandangan hidup seluruh bangsa Indonesia.',
      '',
      'Lima Sila Pancasila:',
      '1. Ketuhanan Yang Maha Esa (Lambang: Bintang Emas)',
      '2. Kemanusiaan yang Adil dan Beradab (Lambang: Rantai Emas)',
      '3. Persatuan Indonesia (Lambang: Pohon Beringin)',
      '4. Kerakyatan yang Dipimpin oleh Hikmat Kebijaksanaan dalam',
      '   Permusyawaratan/Perwakilan (Lambang: Kepala Banteng)',
      '5. Keadilan Sosial bagi Seluruh Rakyat Indonesia (Lambang: Padi & Kapas)',
      '',
      'Mengapa Pancasila Penting bagi Siswa Kelas V?',
      'Dengan memahami Pancasila, kita belajar saling menghormati, bersikap',
      'jujur, rajin beribadah, gemar menolong, dan mencintai tanah air.',
    ],
  },
  {
    header: 'BAB 1 : PANCASILA DALAM KEHIDUPANKU',
    chapter: 'Halaman 3 dari 8',
    title: 'Contoh Pengamalan Pancasila Sehari-hari',
    lines: [
      'Sila ke-1 (Ketuhanan Yang Maha Esa):',
      '- Berdoa sebelum dan sesudah belajar di kelas.',
      '- Menghormati teman yang berbeda agama saat beribadah.',
      '',
      'Sila ke-2 (Kemanusiaan yang Adil dan Beradab):',
      '- Menjenguk teman kelas yang sedang sakit dan berbagi alat tulis.',
      '- Bersikap sopan kepada guru, orang tua, dan teman.',
      '',
      'Sila ke-3 (Persatuan Indonesia):',
      '- Mengikuti upacara bendera hari Senin dengan tertib dan khidmat.',
      '- Menggunakan bahasa Indonesia dengan baik dan mencintai produk lokal.',
      '',
      'Sila ke-4 & ke-5 (Musyawarah & Keadilan Sosial):',
      '- Memilih ketua kelas melalui musyawarah atau pemungutan suara.',
      '- Melaksanakan piket kelas secara adil tanpa membeda-bedakan teman.',
    ],
  },
  {
    header: 'BAB 2 : NORMA DALAM KEHIDUPANKU',
    chapter: 'Halaman 4 dari 8',
    title: 'Mengenal Norma, Hak, dan Kewajiban',
    lines: [
      'Norma adalah aturan atau kaidah yang berlaku dalam masyarakat agar',
      'kehidupan berjalan tertib, aman, dan harmonis.',
      '',
      'Empat Jenis Norma:',
      '1. Norma Agama      : Bersumber dari Tuhan Yang Maha Esa.',
      '2. Norma Kesusilaan : Bersumber dari hati nurani manusia.',
      '3. Norma Kesopanan  : Bersumber dari pergaulan masyarakat.',
      '4. Norma Hukum      : Bersumber dari peraturan perundang-undangan.',
      '',
      'Keseimbangan Hak dan Kewajiban:',
      'Kewajiban siswa adalah belajar dengan tekun, menjaga kebersihan kelas,',
      'dan mematuhi tata tertib sekolah. Setelah menjalankan kewajiban,',
      'siswa berhak memperoleh ilmu, rasa aman, dan lingkungan belajar nyaman.',
    ],
  },
  {
    header: 'BAB 2 : NORMA DALAM KEHIDUPANKU',
    chapter: 'Halaman 5 dari 8',
    title: 'Musyawarah dan Gotong Royong',
    lines: [
      'Musyawarah adalah pembahasan bersama untuk mencapai keputusan yang',
      'disepakati bersama (mufakat). Nilai ini merupakan cerminan Sila ke-4.',
      '',
      'Sikap Terpuji Saat Bermusyawarah:',
      '- Mengangkat tangan sebelum menyampaikan pendapat.',
      '- Mendengarkan pendapat teman dengan tenang dan tidak memotong.',
      '- Menerima hasil keputusan bersama dengan lapang dada.',
      '- Melaksanakan hasil keputusan dengan penuh tanggung jawab.',
      '',
      'Gotong Royong di Sekolah:',
      'Kerja bakti membersihkan halaman sekolah dan menanam taman kelas',
      'membuat pekerjaan berat menjadi ringan dan mempererat persahabatan.',
    ],
  },
  {
    header: 'BAB 3 : KERAGAMAN INDONESIA',
    chapter: 'Halaman 6 dari 8',
    title: 'Bhinneka Tunggal Ika dalam Keberagaman',
    lines: [
      'Semboyan negara Indonesia adalah "Bhinneka Tunggal Ika" yang artinya',
      'berbeda-beda tetapi tetap satu jua.',
      '',
      'Bentuk Keragaman di Indonesia:',
      '- Suku bangsa dan bahasa daerah (Jawa, Sunda, Batak, Bugis, Papua, dll).',
      '- Pakaian adat, rumah adat, tarian tradisional, dan makanan khas.',
      '- Agama dan kepercayaan kepada Tuhan Yang Maha Esa.',
      '',
      'Sikap Menghargai Keberagaman:',
      '- Tidak mengejek logat bahasa daerah atau kebiasaan teman.',
      '- Bekerja sama dalam kelompok belajar dengan siapa saja.',
      '- Mengenal dan melestarikan budaya daerah sebagai kekayaan bangsa.',
    ],
  },
  {
    header: 'BAB 4 : AKU DAN LINGKUNGANKU (NKRI)',
    chapter: 'Halaman 7 dari 8',
    title: 'Menjaga Keutuhan Negara Kesatuan RI',
    lines: [
      'Indonesia adalah negara kepulauan yang membentang dari Sabang sampai',
      'Merauke, dari Miangas sampai Pulau Rote.',
      '',
      'Peran Siswa Menjaga Keutuhan NKRI:',
      '1. Menjaga kerukunan antarteman di sekolah dan lingkungan rumah.',
      '2. Merawat fasilitas umum, ruang kelas, dan kebersihan lingkungan.',
      '3. Belajar dengan giat untuk mengharumkan nama sekolah dan bangsa.',
      '4. Menghargai jasa para pahlawan kemerdekaan Indonesia.',
      '',
      'Mengenal Wilayah Daerah:',
      'Setiap siswa tinggal di lingkungan RT, RW, kelurahan/desa, kecamatan,',
      'dan kabupaten/kota yang menjadi bagian tak terpisahkan dari NKRI.',
    ],
  },
  {
    header: 'PENUTUP & EVALUASI PEMBELAJARAN',
    chapter: 'Halaman 8 dari 8',
    title: 'Rangkuman & Persiapan Kuis Kelas V',
    lines: [
      'Intisari Pembelajaran Pendidikan Pancasila Kelas V:',
      '1. Pancasila adalah dasar negara sekaligus pedoman perilaku sehari-hari.',
      '2. Norma mengatur ketertiban hidup; hak dan kewajiban harus seimbang.',
      '3. Musyawarah mengutamakan mufakat dan sikap saling menghargai.',
      '4. Bhinneka Tunggal Ika mempersatukan keragaman suku, budaya, dan agama.',
      '5. Keutuhan NKRI dimulai dari kerukunan dan gotong royong di sekolah.',
      '',
      'Siap Menguji Pemahamanmu?',
      'Setelah membaca buku ini, silakan buka menu "Kuis" untuk mengerjakan',
      '5 soal Pendidikan Pancasila Kelas V (18 poin per soal, maksimal 90 poin)',
      'dan tulis pengalaman belajarmu pada menu "Refleksi".',
      '',
      'Selamat Belajar dan Raih Prestasi Terbaikmu!',
    ],
  },
];

function escapePdfText(str) {
  return str.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function buildPageStream(page, pageNum) {
  const ops = [];
  // Top banner in Primary Blue (#0757C9 -> 0.027 0.341 0.788)
  ops.push('0.027 0.341 0.788 rg');
  ops.push('40 730 515 70 re f');
  // Red stripe accent (#E52424 -> 0.898 0.141 0.141)
  ops.push('0.898 0.141 0.141 rg');
  ops.push('40 724 515 6 re f');
  // Gold badge strip (#F5B700 -> 0.961 0.718 0)
  ops.push('0.961 0.718 0 rg');
  ops.push('40 721 160 3 re f');

  // Header text in white
  ops.push('BT /F2 13 Tf 1 1 1 rg 56 768 Td (' + escapePdfText(page.header) + ') Tj ET');
  ops.push('BT /F1 10 Tf 0.85 0.92 1 rg 56 746 Td (' + escapePdfText(page.chapter) + ') Tj ET');

  // Page Title
  ops.push('BT /F2 17 Tf 0.078 0.129 0.239 rg 48 682 Td (' + escapePdfText(page.title) + ') Tj ET');

  // Divider line
  ops.push('0.85 0.90 0.96 RG 1 w 48 668 m 548 668 l S');

  // Body lines
  let y = 640;
  for (const line of page.lines) {
    if (line.trim() !== '') {
      ops.push('BT /F1 11.5 Tf 0.078 0.129 0.239 rg 48 ' + y + ' Td (' + escapePdfText(line) + ') Tj ET');
    }
    y -= 22;
  }

  // Footer
  ops.push('0.85 0.90 0.96 RG 0.8 w 48 56 m 548 56 l S');
  ops.push('BT /F1 9.5 Tf 0.42 0.47 0.56 rg 48 38 Td (EDU PANCASILA - Pendidikan Pancasila Kelas V SD) Tj ET');
  ops.push('BT /F2 9.5 Tf 0.027 0.341 0.788 rg 490 38 Td (Hal. ' + pageNum + ' / ' + pages.length + ') Tj ET');

  return ops.join('\n');
}

function generatePdf() {
  const objects = [];
  // 1: Catalog, 2: Pages, 3: Font Helvetica, 4: Font Helvetica-Bold
  objects.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  const pageObjIds = [];
  const nextStartId = 5;
  for (let i = 0; i < pages.length; i++) {
    pageObjIds.push(nextStartId + i * 2);
  }

  objects.push(
    `2 0 obj\n<< /Type /Pages /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pages.length} >>\nendobj\n`
  );
  objects.push('3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n');
  objects.push('4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n');

  pages.forEach((page, idx) => {
    const pageId = nextStartId + idx * 2;
    const contentId = pageId + 1;
    const stream = buildPageStream(page, idx + 1);
    const streamLength = Buffer.byteLength(stream, 'utf-8');

    objects.push(
      `${pageId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentId} 0 R >>\nendobj\n`
    );
    objects.push(
      `${contentId} 0 obj\n<< /Length ${streamLength} >>\nstream\n${stream}\nendstream\nendobj\n`
    );
  });

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf-8'));
    pdf += obj;
  }

  const xrefOffset = Buffer.byteLength(pdf, 'utf-8');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  const outDir = path.resolve(process.cwd(), 'public', 'books');
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, 'pendidikan-pancasila-kelas-5.pdf');
  fs.writeFileSync(outPath, pdf, 'utf-8');
  console.log('Generated PDF:', outPath, 'size:', fs.statSync(outPath).size, 'bytes');
}

generatePdf();
