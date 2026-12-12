// ============================================================
// DEMO DATA — digunakan saat Firebase belum dikonfigurasi
// ============================================================

const now = new Date();
const days = (n) => new Date(now.getTime() + n * 86400000);

// Helper untuk membuat Timestamp-like object
const ts = (date) => ({
  toDate: () => date,
  seconds: Math.floor(date.getTime() / 1000),
});

export const DEMO_USERS = {
  guru: {
    uid: 'demo-guru-001',
    nama: 'Budi Santoso, S.Kom',
    email: 'guru@demo.com',
    role: 'guru',
    nomorInduk: 'NIP.198501012010011001',
    createdAt: ts(days(-30)),
  },
  siswa: {
    uid: 'demo-siswa-001',
    nama: 'Rina Aulia Putri',
    email: 'siswa@demo.com',
    role: 'siswa',
    nomorInduk: 'NIS.2024001',
    createdAt: ts(days(-25)),
  },
};

export const DEMO_MATERI = [
  {
    id: 'm1',
    judul: 'Pengantar Algoritma & Pemrograman',
    deskripsi: 'Mempelajari konsep dasar algoritma, flowchart, pseudocode, dan penerapannya dalam pemrograman Python.',
    kategori: 'Pemrograman Dasar',
    fileUrl: '',
    fileName: 'modul-algoritma.pdf',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    createdBy: 'demo-guru-001',
    createdAt: ts(days(-20)),
  },
  {
    id: 'm2',
    judul: 'HTML5 & CSS3 Modern',
    deskripsi: 'Membangun halaman web responsif menggunakan HTML5 semantik dan CSS3 Flexbox serta Grid Layout.',
    kategori: 'Pemrograman Web',
    fileUrl: '',
    fileName: 'modul-html-css.pdf',
    videoUrl: '',
    createdBy: 'demo-guru-001',
    createdAt: ts(days(-15)),
  },
  {
    id: 'm3',
    judul: 'JavaScript ES6+',
    deskripsi: 'Mempelajari fitur modern JavaScript: arrow function, destructuring, async/await, dan module system.',
    kategori: 'Pemrograman Web',
    fileUrl: '',
    fileName: 'modul-js-es6.pdf',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    createdBy: 'demo-guru-001',
    createdAt: ts(days(-10)),
  },
  {
    id: 'm4',
    judul: 'Basis Data & SQL',
    deskripsi: 'Konsep RDBMS, desain ERD, dan query SQL: SELECT, INSERT, UPDATE, DELETE, JOIN.',
    kategori: 'Basis Data',
    fileUrl: '',
    fileName: 'modul-sql.pdf',
    videoUrl: '',
    createdBy: 'demo-guru-001',
    createdAt: ts(days(-7)),
  },
  {
    id: 'm5',
    judul: 'OOP dengan Java',
    deskripsi: 'Konsep Object-Oriented Programming: class, object, inheritance, polymorphism, encapsulation, dan abstraction.',
    kategori: 'Pemrograman Berorientasi Objek',
    fileUrl: '',
    fileName: 'modul-oop-java.pdf',
    videoUrl: '',
    createdBy: 'demo-guru-001',
    createdAt: ts(days(-3)),
  },
];

export const DEMO_KUIS = [
  {
    id: 'k1',
    judul: 'Kuis: Algoritma & Flowchart',
    deskripsi: 'Uji pemahamanmu tentang konsep algoritma dasar dan flowchart.',
    durasiMenit: 30,
    soal: [
      {
        id: 's1',
        pertanyaan: 'Apa yang dimaksud dengan algoritma dalam pemrograman?',
        opsi: {
          A: 'Bahasa pemrograman tingkat tinggi',
          B: 'Urutan langkah-langkah logis untuk memecahkan masalah',
          C: 'Perangkat keras komputer',
          D: 'Sistem operasi komputer',
        },
        kunciJawaban: 'B',
      },
      {
        id: 's2',
        pertanyaan: 'Simbol apa yang digunakan untuk menggambarkan proses dalam flowchart?',
        opsi: {
          A: 'Belah ketupat (diamond)',
          B: 'Oval',
          C: 'Persegi panjang (rectangle)',
          D: 'Jajar genjang',
        },
        kunciJawaban: 'C',
      },
      {
        id: 's3',
        pertanyaan: 'Manakah contoh struktur kontrol percabangan (selection)?',
        opsi: {
          A: 'for loop',
          B: 'while loop',
          C: 'if-else',
          D: 'fungsi/prosedur',
        },
        kunciJawaban: 'C',
      },
      {
        id: 's4',
        pertanyaan: 'Pseudocode digunakan untuk...',
        opsi: {
          A: 'Menjalankan program secara langsung',
          B: 'Menggambarkan logika algoritma dalam bahasa informal',
          C: 'Mendesain antarmuka pengguna',
          D: 'Mengoptimalkan database',
        },
        kunciJawaban: 'B',
      },
      {
        id: 's5',
        pertanyaan: 'Kompleksitas waktu O(n) berarti...',
        opsi: {
          A: 'Waktu eksekusi konstan',
          B: 'Waktu eksekusi kuadratik',
          C: 'Waktu eksekusi linear terhadap input',
          D: 'Waktu eksekusi logaritmik',
        },
        kunciJawaban: 'C',
      },
    ],
    createdBy: 'demo-guru-001',
    createdAt: ts(days(-18)),
  },
  {
    id: 'k2',
    judul: 'Kuis: HTML & CSS Dasar',
    deskripsi: 'Tes pengetahuanmu tentang HTML5 dan CSS3.',
    durasiMenit: 20,
    soal: [
      {
        id: 's1',
        pertanyaan: 'Tag HTML yang digunakan untuk membuat heading terbesar adalah...',
        opsi: { A: '<h6>', B: '<h1>', C: '<head>', D: '<title>' },
        kunciJawaban: 'B',
      },
      {
        id: 's2',
        pertanyaan: 'Property CSS untuk mengubah warna teks adalah...',
        opsi: { A: 'background-color', B: 'font-color', C: 'color', D: 'text-color' },
        kunciJawaban: 'C',
      },
      {
        id: 's3',
        pertanyaan: 'Display: flex digunakan untuk...',
        opsi: {
          A: 'Menyembunyikan elemen',
          B: 'Mengatur tata letak elemen secara fleksibel',
          C: 'Menambah animasi',
          D: 'Mengubah ukuran font',
        },
        kunciJawaban: 'B',
      },
    ],
    createdBy: 'demo-guru-001',
    createdAt: ts(days(-8)),
  },
];

export const DEMO_TUGAS = [
  {
    id: 't1',
    judul: 'Membuat Program Kalkulator Sederhana',
    deskripsi: 'Buatlah program kalkulator menggunakan Python yang dapat melakukan operasi penjumlahan, pengurangan, perkalian, dan pembagian. Program harus memiliki menu pilihan operasi dan validasi input.',
    deadline: ts(days(5)),
    lampiranUrl: '',
    lampiranName: '',
    createdBy: 'demo-guru-001',
    createdAt: ts(days(-10)),
  },
  {
    id: 't2',
    judul: 'Desain Halaman Web Portfolio',
    deskripsi: 'Buat halaman web portfolio pribadi menggunakan HTML5 dan CSS3. Halaman harus responsif dan memuat: header, section about me, section skills, section project, dan footer.',
    deadline: ts(days(2)),
    lampiranUrl: '',
    lampiranName: 'contoh-portfolio.zip',
    createdBy: 'demo-guru-001',
    createdAt: ts(days(-5)),
  },
  {
    id: 't3',
    judul: 'Implementasi CRUD dengan PHP & MySQL',
    deskripsi: 'Implementasikan operasi Create, Read, Update, Delete (CRUD) untuk data siswa menggunakan PHP dan MySQL. Sertakan validasi form dan tampilan tabel data.',
    deadline: ts(days(-2)), // sudah lewat
    lampiranUrl: '',
    lampiranName: '',
    createdBy: 'demo-guru-001',
    createdAt: ts(days(-15)),
  },
  {
    id: 't4',
    judul: 'UML Diagram Sistem Perpustakaan',
    deskripsi: 'Buat Use Case Diagram, Class Diagram, dan Sequence Diagram untuk sistem manajemen perpustakaan sekolah menggunakan tools draw.io atau StarUML.',
    deadline: ts(days(10)),
    lampiranUrl: '',
    lampiranName: '',
    createdBy: 'demo-guru-001',
    createdAt: ts(days(-2)),
  },
];

export const DEMO_JAWABAN_KUIS = [
  {
    id: 'jk1',
    kuisId: 'k1',
    siswaId: 'demo-siswa-001',
    siswaNama: 'Rina Aulia Putri',
    jawaban: { s1: 'B', s2: 'C', s3: 'C', s4: 'B', s5: 'C' },
    status: 'dinilai',
    nilai: 88,
    feedback: 'Bagus! Semua konsep dasar sudah dipahami dengan baik.',
    submittedAt: ts(days(-17)),
  },
];

export const DEMO_PENGUMPULAN_TUGAS = [
  {
    id: 'pt1',
    tugasId: 't3',
    siswaId: 'demo-siswa-001',
    siswaNama: 'Rina Aulia Putri',
    teksJawaban: 'Telah membuat aplikasi CRUD dengan PHP dan MySQL. File terlampir.',
    fileUrl: '',
    fileName: 'crud-siswa.zip',
    status: 'dinilai',
    nilai: 92,
    feedback: 'Implementasi sangat baik! Validasi form lengkap dan kode bersih.',
    submittedAt: ts(days(-14)),
  },
];

export const DEMO_PROGRES_MATERI = [
  { id: 'pm1', siswaId: 'demo-siswa-001', materiId: 'm1', selesai: true, updatedAt: ts(days(-19)) },
  { id: 'pm2', siswaId: 'demo-siswa-001', materiId: 'm2', selesai: true, updatedAt: ts(days(-14)) },
  { id: 'pm3', siswaId: 'demo-siswa-001', materiId: 'm3', selesai: false, updatedAt: ts(days(-8)) },
];

export const DEMO_ALL_SISWA = [
  { id: 'u1', uid: 'demo-siswa-001', nama: 'Rina Aulia Putri', role: 'siswa', nomorInduk: 'NIS.2024001', email: 'rina@demo.com' },
  { id: 'u2', uid: 'demo-siswa-002', nama: 'Dimas Prayoga', role: 'siswa', nomorInduk: 'NIS.2024002', email: 'dimas@demo.com' },
  { id: 'u3', uid: 'demo-siswa-003', nama: 'Siti Nurfadilah', role: 'siswa', nomorInduk: 'NIS.2024003', email: 'siti@demo.com' },
  { id: 'u4', uid: 'demo-siswa-004', nama: 'Ahmad Fauzi', role: 'siswa', nomorInduk: 'NIS.2024004', email: 'ahmad@demo.com' },
  { id: 'u5', uid: 'demo-siswa-005', nama: 'Maya Kusuma', role: 'siswa', nomorInduk: 'NIS.2024005', email: 'maya@demo.com' },
];

export const DEMO_NILAI_REKAP = {
  'demo-siswa-001': { kuisNilai: [88, 76], tugasNilai: [92, 85] },
  'demo-siswa-002': { kuisNilai: [70, 65], tugasNilai: [78] },
  'demo-siswa-003': { kuisNilai: [95, 90], tugasNilai: [88, 94] },
  'demo-siswa-004': { kuisNilai: [55], tugasNilai: [60] },
  'demo-siswa-005': { kuisNilai: [82, 79], tugasNilai: [80, 76] },
};
