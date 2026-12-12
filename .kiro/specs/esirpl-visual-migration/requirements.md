# Requirements: e-SiRPL Visual Migration

## Requirements

### 1. Design Tokens — `src/index.css`

- The `@theme` block MUST define all colour tokens: `--color-bg #F2F3EC`, `--color-bg-alt #F4F5EE`, `--color-surface #FFFFFF`, `--color-surface-alt #FAFBF7`, `--color-border #E4E6DC`, `--color-ink #111315`, `--color-ink-secondary #52525B`, `--color-ink-muted #9CA3AF`, `--color-lime #C8E655`, `--color-lime-soft #D9F99D`, `--color-lime-text #2D3300`, `--color-badge-dark #111315`, `--color-badge-light #EAECE4`.
- All old purple tokens (`--color-primary`, `--color-bg: #EDE9FE`) MUST be removed.
- Global `body` background MUST be `#F2F3EC`.
- Font family MUST include `'Plus Jakarta Sans'` as first choice, `'Inter'` as fallback.
- Utility classes `btn-primary`, `input-field`, `card`, `card-sm`, `modal-overlay`, `modal-box` MUST be rewritten to use new tokens.

### 2. Sidebar — `src/components/layout/Sidebar.jsx`

- Background MUST be `#FFFFFF` with `border-r border-[#E4E6DC]`, NOT a coloured gradient.
- Width MUST be `w-64` (256 px), fixed left, full height.
- Brand section: logo mark `w-9 h-9 rounded-xl bg-[#111315]`, name `e-SiRPL` bold dark, sub-label `RUANG BELAJAR RPL` in `text-[10px] uppercase tracking-widest text-[#9CA3AF]`.
- Section label `MENU UTAMA` MUST appear above nav links in `text-[11px] uppercase tracking-widest text-[#9CA3AF]`.
- Nav items: 5 items — Beranda, Materi Saya, Tugas, Kuis, Nilai & Progres — plus Pengaturan and Keluar below a divider.
- Active item style: `bg-[#111315] text-white rounded-lg`. Hover: `bg-[#F4F5EE] text-[#111315] rounded-lg`.
- Each nav item MUST support an optional `badge` count pill. Badge dark variant: `bg-[#111315] text-white`. Badge light variant: `bg-[#EAECE4] text-[#52525B]`.
- Keluar item MUST use danger hover (`text-red-600 bg-red-50`).
- Sidebar MUST be hidden on screens `< lg` (1024 px).

### 3. SidebarDrawer — `src/components/layout/SidebarDrawer.jsx` (new file)

- A new component wrapping the same nav content as Sidebar but rendered as a slide-in drawer from the left.
- Overlay: `fixed inset-0 bg-black/40 z-40`, closes on click.
- Drawer panel: `fixed left-0 top-0 h-full w-64 bg-white z-50`, slides in with CSS transform.
- MUST include a close `×` button top-right of the drawer.
- MUST be shown only on `< lg` screens, triggered by the hamburger button in Header.

### 4. Header — `src/components/layout/Header.jsx`

- Height `h-14`, `bg-[#F2F3EC]`, `border-b border-[#E4E6DC]`.
- Left: hamburger `Menu` icon button, visible only on `< lg`.
- Centre: search bar pill `bg-[#F4F5EE] border border-[#E4E6DC] rounded-full`, placeholder `"Cari materi, tugas, atau topik..."`.
- Right: Bell icon in `rounded-xl border border-[#E4E6DC] w-9 h-9 bg-white`; user avatar `rounded-full bg-[#111315] text-white` with name and role sub-label.
- Header MUST accept `onMenuClick` prop and call it when hamburger is clicked.

### 5. AppLayout — `src/components/layout/AppLayout.jsx`

- MUST render `Sidebar` on `lg+` and `SidebarDrawer` (controlled by state) on all screen sizes.
- Main content area: `ml-0 lg:ml-64`, `bg-[#F2F3EC]`, `min-h-screen`.
- Padding: `p-6` desktop, `p-4` mobile.
- MUST NOT render the old `BottomNav` component.
- MUST pass `eyebrow` and `description` props through to `PageHeader`.

### 6. PageHeader — `src/components/ui/PageHeader.jsx` (new file)

- Props: `eyebrow` (string), `title` (string), `description` (string).
- Eyebrow: `text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider`.
- Title: `text-3xl font-bold text-[#111315] tracking-tight`.
- Description: `text-sm text-[#52525B] mt-1`.

### 7. MetricCard — `src/components/ui/MetricCard.jsx`

- Background MUST be `bg-white`, border `border border-[#E4E6DC]`, radius `rounded-xl`.
- NO gradient backgrounds.
- Label: `text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider`.
- Value: `text-3xl font-bold text-[#111315] tracking-tight`.
- Icon container: `w-10 h-10 rounded-xl bg-[#F4F5EE]`, icon colour `text-[#52525B]`.
- Optional `highlight` boolean prop: when true, adds `border-l-4 border-l-[#C8E655]`.

### 8. ContentCard — `src/components/ui/ContentCard.jsx` (new file)

- Props: `title`, `kategori`, `metadata`, `ctaLabel`, `status`, `onCta`, `onDownload`, `onMenu`.
- Root: `bg-white rounded-xl border border-[#E4E6DC] overflow-hidden hover:shadow-sm transition-shadow`.
- Header area: document icon in `w-9 h-9 rounded-lg border border-[#E4E6DC] bg-[#FAFBF7]`; `MoreHorizontal` menu button top-right.
- Kategori label: `text-[11px] font-semibold text-[#9CA3AF] uppercase tracking-wider`.
- Title: `font-semibold text-[#111315] text-sm leading-snug`.
- Metadata: `text-xs text-[#9CA3AF]`.
- Divider: `border-t border-[#E4E6DC] mx-4`.
- Footer: CTA text button left, download icon button right.

### 9. Badge — `src/components/ui/Badge.jsx`

- Status `aktif`: `bg-[#DCFCE7] text-[#166534]`.
- Status `menunggu` / `menunggu_koreksi`: `bg-[#FEF9C3] text-[#854D0E]`.
- Status `terlambat`: `bg-[#FEE2E2] text-[#991B1B]`.
- Status `dinilai`: `bg-[#DCFCE7] text-[#166534]`.
- Status `dikumpulkan` / `selesai`: `bg-[#EAECE4] text-[#52525B]`.
- All badges: `inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium`.

### 10. ProgressBar — `src/components/ui/ProgressBar.jsx`

- Track: `bg-[#EAECE4] rounded-full overflow-hidden`.
- Fill colour: `bg-[#166534]` when value ≥ 75; `bg-[#991B1B]` when value < 60; `bg-[#111315]` otherwise.
- Transition: `transition-all duration-500`.
- Label: `text-xs text-[#52525B]`.

### 11. Modal — `src/components/ui/Modal.jsx`

- Overlay: `fixed inset-0 bg-black/40 backdrop-blur-sm z-50`.
- Box: `bg-white rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.12)] max-h-[90vh] overflow-y-auto`.
- Header border: `border-b border-[#E4E6DC]`. Close button: `bg-[#F4F5EE] rounded-lg`.
- Footer border: `border-t border-[#E4E6DC]`. Cancel: outline style. Submit: `bg-[#111315] text-white rounded-xl`.

### 12. EmptyState — `src/components/ui/EmptyState.jsx`

- Icon container: `w-14 h-14 rounded-2xl bg-[#F4F5EE] border border-[#E4E6DC]`, icon `text-[#9CA3AF]`.
- Title: `font-semibold text-[#111315]`. Subtitle: `text-sm text-[#52525B]`.

### 13. LoadingSpinner — `src/components/ui/LoadingSpinner.jsx`

- Spinner: `border-[#EAECE4] border-t-[#111315]` (not purple).
- Label: `text-sm text-[#52525B]`.

### 14. Login Page — `src/pages/auth/Login.jsx`

- Layout: split-screen. Left half: full-height background image of school with dark overlay, tagline `"Satu ruang untuk belajar dan berkembang."`, stats badges. Right half: white login card.
- On mobile: full-screen card over `#F2F3EC` background (no split).
- Card: `bg-white rounded-3xl p-8 shadow-[0_8px_32px_rgba(0,0,0,0.12)]`.
- Logo mark: `w-10 h-10 bg-[#111315] rounded-2xl`.
- Pill badge "Portal resmi sekolah": `bg-[#C8E655] text-[#2D3300] rounded-full`.
- Role selector: 2 cards side-by-side. Active: `border-2 border-[#C8E655] bg-[#F9FFE0]` with `CheckCircle` icon. Inactive: `border-2 border-[#E4E6DC]`.
- Inputs: `bg-[#FAFBF7] border border-[#E4E6DC] rounded-xl focus:ring-2 focus:ring-[#C8E655]`.
- Submit button: `w-full bg-[#111315] text-white rounded-xl py-3.5 font-semibold` with `→` arrow.
- Demo mode banner must still appear when `IS_DEMO_MODE` is true.

### 15. Register Page — `src/pages/auth/Register.jsx`

- Same card and input styling as Login (white card, `#F2F3EC` background).
- Role selector same style as Login.
- Submit button same black style.

### 16. Guru Dashboard — `src/pages/guru/Dashboard.jsx`

- Use new `PageHeader` (eyebrow `"Manajemen"`, title `"Beranda"`).
- 4 `MetricCard` components with new white/border style.
- Greeting line: `"Halo, {nama}! Siap mengajar?"` in `text-2xl font-bold`.
- Distribution chart panel: `bg-white rounded-xl border border-[#E4E6DC]`.
- Recent kuis/tugas panel: same card style.

### 17. Guru Materi — `src/pages/guru/Materi.jsx`

- Use `PageHeader` (eyebrow `"Manajemen"`, title `"Materi"`).
- Replace purple card grid with `ContentCard` components inside a panel filter wrapper.
- Add button: `bg-[#111315] text-white rounded-xl`.

### 18. Guru Kuis — `src/pages/guru/Kuis.jsx`

- Use `PageHeader` (eyebrow `"Evaluasi"`, title `"Kuis"`).
- Replace purple cards with `ContentCard` components.
- Add button: black style.

### 19. Guru Tugas — `src/pages/guru/Tugas.jsx`

- Use `PageHeader` (eyebrow `"Manajemen"`, title `"Tugas"`).
- Replace purple cards with `ContentCard` components.

### 20. Guru Nilai — `src/pages/guru/Nilai.jsx`

- Use `PageHeader` (eyebrow `"Rekap"`, title `"Nilai Siswa"`).
- Table rows: `hover:bg-[#F4F5EE]`. Table header: `text-[#9CA3AF] text-xs uppercase`.

### 21. Siswa Dashboard — `src/pages/siswa/Dashboard.jsx`

- Greeting: `"Halo, {nama}! Siap belajar?"` in `text-2xl font-bold text-[#111315]`.
- Use `PageHeader` (eyebrow `"Ruang belajar"`, title `"Beranda"`).
- 4 MetricCard white/border style.
- Task list panel: items with document icon, title, status badge, deadline — matching EduClass dashboard reference.

### 22. Siswa Materi — `src/pages/siswa/Materi.jsx`

- Use `PageHeader` (eyebrow `"Ruang belajar"`, title `"Materi Saya"`).
- Use `ContentCard` for each materi item.

### 23. Siswa Kuis — `src/pages/siswa/Kuis.jsx`

- Use `PageHeader` (eyebrow `"Evaluasi"`, title `"Kuis"`).
- Kuis cards use `ContentCard` style.
- Quiz fullscreen: background `#F2F3EC`, timer `bg-white border`, active option `border-[#111315]`.

### 24. Siswa Tugas — `src/pages/siswa/Tugas.jsx`

- Use `PageHeader` (eyebrow `"Ruang belajar"`, title `"Tugas"`).
- Use `ContentCard` for each tugas item.

### 25. Siswa Nilai — `src/pages/siswa/Nilai.jsx`

- Use `PageHeader` (eyebrow `"Rekap"`, title `"Nilai & Progres"`).
- Progress bar uses new colour logic (green ≥ 75, red < 60, black otherwise).

### 26. Global CSS utilities

- `btn-primary` class MUST map to black button (`bg-[#111315]`), not purple.
- `btn-secondary` class: `bg-[#F4F5EE] text-[#111315] border border-[#E4E6DC]`.
- `btn-danger` class unchanged (red).
- Remove all `metric-card`, `metric-card-alt`, `metric-card-green`, `metric-card-orange` colour gradient classes.

### 27. Demo mode compatibility

- All visual changes MUST work in demo mode (no Firebase) exactly as they work with Firebase connected.
- Demo banner on Login page MUST use new styling (`border border-[#E4E6DC] bg-[#F4F5EE]` instead of amber).

### 28. Build must pass

- `npm run build` in `d:\SiRPL-LMS` MUST complete with exit code 0 after all changes.
- No TypeScript/ESLint errors that block the build.
