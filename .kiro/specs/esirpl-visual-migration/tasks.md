# Tasks: e-SiRPL Visual Migration

## Tasks

- [x] 1. Update design tokens and global CSS utilities in `src/index.css`
  - Rewrite `@theme` block: remove all purple tokens, add sage-cream + black tokens (`--color-bg #F2F3EC`, `--color-ink #111315`, `--color-lime #C8E655`, etc.)
  - Update `body` background to `#F2F3EC`
  - Add `'Plus Jakarta Sans'` as first font choice
  - Rewrite utility classes: `btn-primary` (black), `btn-secondary` (sage), `input-field` (sage bg, lime focus ring), `card`, `card-sm`, `modal-overlay`, `modal-box`
  - Remove gradient metric-card classes
  - **Acceptance:** `body` has `background-color: #F2F3EC`; `btn-primary` background is `#111315`; no `#6D5DF6` or `#EDE9FE` remains in utility classes
  - **Files:** `src/index.css`

- [x] 2. Rebuild Sidebar component
  - Rewrite `src/components/layout/Sidebar.jsx`: white bg, `border-r border-[#E4E6DC]`, w-64, fixed
  - Brand: dark logo mark + e-SiRPL name + sub-label
  - Section label "MENU UTAMA" in uppercase muted style
  - Nav items: Beranda, Materi Saya, Tugas, Kuis, Nilai & Progres, then divider + Pengaturan + Keluar
  - Active state: `bg-[#111315] text-white rounded-lg`; hover: `bg-[#F4F5EE]`
  - Badge counter support (dark + light variants)
  - Hidden on `< lg`
  - **Acceptance:** Sidebar renders white with dark active item; badge counts visible; hidden below lg breakpoint
  - **Files:** `src/components/layout/Sidebar.jsx`
  - **Requires:** Task 1

- [x] 3. Create SidebarDrawer component
  - Create `src/components/layout/SidebarDrawer.jsx` — same nav content as Sidebar
  - Slide-in from left with `translate-x` transition
  - Dark overlay behind drawer
  - Close button top-right
  - Props: `open: boolean`, `onClose: () => void`, `role: string`
  - **Acceptance:** Opens/closes on `open` prop; overlay click closes it; nav items same as Sidebar
  - **Files:** `src/components/layout/SidebarDrawer.jsx`
  - **Requires:** Task 1

- [x] 4. Rebuild Header component
  - Rewrite `src/components/layout/Header.jsx`: h-14, `bg-[#F2F3EC]`, `border-b border-[#E4E6DC]`
  - Hamburger button (visible `< lg`), calls `onMenuClick` prop
  - Search bar: `bg-[#F4F5EE] border border-[#E4E6DC] rounded-full`
  - Bell icon in `rounded-xl border border-[#E4E6DC] w-9 h-9 bg-white`
  - User avatar: `rounded-full bg-[#111315] text-white` + name + role sub-label
  - **Acceptance:** Header renders at h-14; hamburger visible on mobile; avatar shows initials on dark circle
  - **Files:** `src/components/layout/Header.jsx`
  - **Requires:** Task 1

- [x] 5. Rebuild AppLayout and create PageHeader
  - Rewrite `src/components/layout/AppLayout.jsx`: use new Sidebar + SidebarDrawer (drawer state managed here), remove BottomNav import, `ml-0 lg:ml-64`, `bg-[#F2F3EC]`
  - Create `src/components/ui/PageHeader.jsx`: eyebrow + title + description
  - **Acceptance:** AppLayout renders Sidebar on lg+, drawer toggles on hamburger click; PageHeader shows eyebrow above title
  - **Files:** `src/components/layout/AppLayout.jsx`, `src/components/ui/PageHeader.jsx`
  - **Requires:** Tasks 2, 3, 4

- [x] 6. Rebuild shared UI components (MetricCard, Badge, ProgressBar, Modal, EmptyState, LoadingSpinner)
  - `MetricCard`: white bg, border, no gradient, optional `highlight` lime border-left
  - `Badge`: rewrite colour map to new semantic palette
  - `ProgressBar`: track `#EAECE4`, fill logic green/red/black
  - `Modal`: backdrop-blur overlay, `border-b`/`border-t` header/footer, black submit button
  - `EmptyState`: sage icon container, dark title
  - `LoadingSpinner`: `border-t-[#111315]` spinner
  - **Acceptance:** Each component renders with new colours; ProgressBar shows green for 80, red for 50, black for 65
  - **Files:** `src/components/ui/MetricCard.jsx`, `src/components/ui/Badge.jsx`, `src/components/ui/ProgressBar.jsx`, `src/components/ui/Modal.jsx`, `src/components/ui/EmptyState.jsx`, `src/components/ui/LoadingSpinner.jsx`
  - **Requires:** Task 1

- [x] 7. Create ContentCard component
  - Create `src/components/ui/ContentCard.jsx`
  - Props: `title`, `kategori`, `metadata`, `ctaLabel`, `status`, `onCta`, `onDownload`, `onMenu`
  - White bg, rounded-xl, border, hover shadow
  - Document icon header + MoreHorizontal menu button
  - Kategori uppercase small label, bold title, metadata muted text
  - Divider + footer with CTA text button and download icon button
  - **Acceptance:** Card renders all sections; onCta fires on CTA click; onDownload fires on download button click
  - **Files:** `src/components/ui/ContentCard.jsx`
  - **Requires:** Task 1

- [-] 8. Rebuild Login and Register pages
  - Rewrite `src/pages/auth/Login.jsx`:
    - Split-screen layout (left: dark-overlay school image panel with tagline + stats; right: login card)
    - Card: white, rounded-3xl, shadow
    - Logo mark dark, pill badge lime "Portal resmi sekolah"
    - Role selector: 2 cards, active gets lime border + lime-soft bg + CheckCircle
    - Inputs with lime focus ring; submit button black full-width with arrow
    - Demo banner: sage/border style (not amber)
    - Mobile: single card over `#F2F3EC` bg (no split)
  - Rewrite `src/pages/auth/Register.jsx`: same card + input + button styles, same role selector
  - **Acceptance:** Login renders split-screen on desktop; role cards toggle correctly; submit button is black; demo banner visible in demo mode
  - **Files:** `src/pages/auth/Login.jsx`, `src/pages/auth/Register.jsx`
  - **Requires:** Task 5

- [-] 9. Update all Guru pages
  - `Dashboard.jsx`: greeting "Halo, {nama}! Siap mengajar?", PageHeader eyebrow "Manajemen", MetricCard white style, panels white/border
  - `Materi.jsx`: PageHeader, ContentCard grid in filter panel, black add button
  - `Kuis.jsx`: PageHeader eyebrow "Evaluasi", ContentCard grid, black add button
  - `Tugas.jsx`: PageHeader, ContentCard grid, black add button
  - `Nilai.jsx`: PageHeader eyebrow "Rekap" title "Nilai Siswa", table with `hover:bg-[#F4F5EE]`
  - **Acceptance:** All 5 pages render with PageHeader; no purple colours; MetricCard white; ContentCard used for item lists
  - **Files:** `src/pages/guru/Dashboard.jsx`, `src/pages/guru/Materi.jsx`, `src/pages/guru/Kuis.jsx`, `src/pages/guru/Tugas.jsx`, `src/pages/guru/Nilai.jsx`
  - **Requires:** Tasks 5, 6, 7

- [ ] 10. Update all Siswa pages
  - `Dashboard.jsx`: greeting "Halo, {nama}! Siap belajar?", PageHeader eyebrow "Ruang belajar", MetricCard white, task list panel with document icon rows
  - `Materi.jsx`: PageHeader eyebrow "Ruang belajar" title "Materi Saya", ContentCard grid
  - `Kuis.jsx`: PageHeader eyebrow "Evaluasi", ContentCard grid, fullscreen bg `#F2F3EC`, timer white/border, active option `border-[#111315]`
  - `Tugas.jsx`: PageHeader eyebrow "Ruang belajar" title "Tugas", ContentCard grid
  - `Nilai.jsx`: PageHeader eyebrow "Rekap" title "Nilai & Progres", new ProgressBar colour logic
  - **Acceptance:** All 5 pages render with PageHeader; kuis fullscreen uses new colours; ProgressBar shows correct colour for given value
  - **Files:** `src/pages/siswa/Dashboard.jsx`, `src/pages/siswa/Materi.jsx`, `src/pages/siswa/Kuis.jsx`, `src/pages/siswa/Tugas.jsx`, `src/pages/siswa/Nilai.jsx`
  - **Requires:** Tasks 5, 6, 7

- [~] 11. Final build verification
  - Run `npm run build` in `d:\SiRPL-LMS`
  - Confirm exit code 0
  - Confirm no broken imports (no references to deleted `BottomNav` or old gradient classes)
  - **Acceptance:** Build succeeds with exit code 0
  - **Files:** (no source changes — build check only)
  - **Requires:** Tasks 1, 2, 3, 4, 5, 6, 7, 8, 9, 10
