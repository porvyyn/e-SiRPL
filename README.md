# e-SiRPL — Learning Management System

**e-SiRPL** adalah aplikasi web LMS (Learning Management System) yang dirancang khusus untuk pembelajaran di SMK jurusan **Rekayasa Perangkat Lunak (RPL)**.

---

## 🚀 Tech Stack

| Layer | Teknologi |
|-------|-----------|
| Frontend | React 18 + Vite |
| Styling | Tailwind CSS v4 |
| Routing | React Router DOM v6 |
| Icons | Lucide React |
| Backend/BaaS | Firebase (Auth, Firestore, Storage) |
| Deploy | Vercel / Firebase Hosting |

---

## 📁 Struktur Folder

```
src/
├── config/
│   └── firebase.js          # Firebase initialization
├── context/
│   └── AuthContext.jsx       # Authentication state & helpers
├── components/
│   ├── layout/
│   │   ├── AppLayout.jsx     # Main layout wrapper
│   │   ├── Sidebar.jsx       # Floating sidebar (desktop)
│   │   ├── BottomNav.jsx     # Bottom nav bar (mobile)
│   │   └── Header.jsx        # Top header bar
│   ├── ui/
│   │   ├── MetricCard.jsx    # KPI/stats card
│   │   ├── ProgressBar.jsx   # Progress bar
│   │   ├── Badge.jsx         # Status badge
│   │   ├── Modal.jsx         # Reusable modal dialog
│   │   ├── LoadingSpinner.jsx
│   │   └── EmptyState.jsx
│   └── ProtectedRoute.jsx    # Auth + role guard
├── hooks/
│   └── useFirestore.js       # Real-time Firestore hook
├── utils/
│   └── dateUtils.js          # Date formatting helpers
├── pages/
│   ├── auth/
│   │   ├── Login.jsx
│   │   └── Register.jsx
│   ├── guru/
│   │   ├── Dashboard.jsx
│   │   ├── Materi.jsx
│   │   ├── Kuis.jsx
│   │   ├── Tugas.jsx
│   │   └── Nilai.jsx
│   └── siswa/
│       ├── Dashboard.jsx
│       ├── Materi.jsx
│       ├── Kuis.jsx
│       ├── Tugas.jsx
│       └── Nilai.jsx
├── App.jsx                   # Router & route definitions
├── main.jsx                  # Entry point
└── index.css                 # Global styles & Tailwind
```

---

## ⚙️ Setup & Instalasi

### 1. Clone & Install Dependencies

```bash
git clone <repo-url>
cd SiRPL-LMS
npm install
```

### 2. Konfigurasi Firebase

1. Buat project di [Firebase Console](https://console.firebase.google.com/)
2. Aktifkan: **Authentication (Email/Password)**, **Cloud Firestore**, **Firebase Storage**
3. Salin konfigurasi Firebase dan buat file `.env`:

```bash
cp .env.example .env
```

Isi `.env` dengan nilai dari Firebase Console:

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

### 3. Deploy Security Rules

```bash
npm install -g firebase-tools
firebase login
firebase init
firebase deploy --only firestore:rules,storage
```

### 4. Jalankan Development Server

```bash
npm run dev
```

---

## 🔐 Role & Hak Akses

| Fitur | Guru | Siswa |
|-------|------|-------|
| Kelola Materi | ✅ Buat/Edit/Hapus | ✅ Lihat/Unduh/Tandai Selesai |
| Kelola Kuis | ✅ Buat/Edit/Hapus + Koreksi | ✅ Kerjakan (timer) + Lihat Nilai |
| Kelola Tugas | ✅ Buat/Edit/Hapus + Koreksi | ✅ Kumpulkan + Lihat Nilai |
| Lihat Nilai | ✅ Rekap semua siswa | ✅ Nilai sendiri |
| Dashboard | ✅ Metrik guru | ✅ Metrik progres siswa |

---

## 🗄️ Struktur Data Firestore

```
users:          { uid, nama, email, role, nomorInduk, createdAt }
materi:         { id, judul, deskripsi, kategori, fileUrl, fileName, videoUrl, createdBy, createdAt }
kuis:           { id, judul, deskripsi, durasiMenit, soal:[...], createdBy, createdAt }
jawaban_kuis:   { id, kuisId, siswaId, siswaNama, jawaban, status, nilai, feedback, submittedAt }
tugas:          { id, judul, deskripsi, deadline, lampiranUrl, createdBy, createdAt }
pengumpulan_tugas: { id, tugasId, siswaId, siswaNama, teksJawaban, fileUrl, status, nilai, feedback, submittedAt }
progres_materi: { siswaId, materiId, selesai, completedAt, updatedAt }
```

---

## 🌐 Deploy ke Vercel

```bash
npm run build
# Push ke GitHub, lalu connect repo di vercel.com
# Set environment variables di Vercel dashboard
```

File `vercel.json` sudah dikonfigurasi untuk SPA routing.

---

## 📱 Responsivitas

- **Desktop**: Floating sidebar vertikal di kiri
- **Mobile/Tablet**: Bottom navigation bar

---

## 🎨 Design System

- **Background**: `#EDE9FE` (soft lavender)
- **Primary**: `#6D5DF6` (purple)
- **Cards**: `#FFFFFF` dengan `rounded-2xl` dan soft shadow
- **Font**: Inter (Google Fonts)
