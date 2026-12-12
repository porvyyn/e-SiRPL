# Design Document: e-SiRPL Visual Migration

## Overview

This document records the design decisions for migrating e-SiRPL's visual layer from the old purple palette (`#6D5DF6`) to the new sage-cream + black system (`#F2F3EC` / `#111315`) as specified in `design.md` at the workspace root. No business logic, Firebase data models, or routing is changed. The migration covers design tokens, layout shell components, shared UI components, authentication pages, and all ten role-specific pages (five Guru, five Siswa).

The authoritative visual specification is `d:\SiRPL-LMS\design.md`. This design.md focuses on the component architecture and correctness properties needed to verify the migration.

## Architecture

```mermaid
graph TD
    CSS["src/index.css (@theme tokens)"]
    AppLayout["AppLayout.jsx"]
    Sidebar["Sidebar.jsx (rebuilt)"]
    SidebarDrawer["SidebarDrawer.jsx (new)"]
    Header["Header.jsx (rebuilt)"]
    PageHeader["PageHeader.jsx (new)"]
    MetricCard["MetricCard.jsx (rebuilt)"]
    ContentCard["ContentCard.jsx (new)"]
    Badge["Badge.jsx (rebuilt)"]
    ProgressBar["ProgressBar.jsx (rebuilt)"]
    Modal["Modal.jsx (rebuilt)"]
    EmptyState["EmptyState.jsx (rebuilt)"]
    Pages["All 12 pages (Auth + Guru×5 + Siswa×5)"]

    CSS --> AppLayout
    CSS --> Sidebar
    CSS --> SidebarDrawer
    CSS --> Header
    CSS --> PageHeader
    CSS --> MetricCard
    CSS --> ContentCard
    CSS --> Badge
    CSS --> ProgressBar
    CSS --> Modal
    CSS --> EmptyState
    AppLayout --> Sidebar
    AppLayout --> SidebarDrawer
    AppLayout --> Header
    AppLayout --> PageHeader
    Pages --> AppLayout
    Pages --> MetricCard
    Pages --> ContentCard
    Pages --> Badge
    Pages --> ProgressBar
    Pages --> Modal
    Pages --> EmptyState
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Badge status-to-colour mapping is total and deterministic

*For any* valid status string (`aktif`, `menunggu`, `terlambat`, `selesai`, `dinilai`, `dikumpulkan`, `menunggu_koreksi`), rendering the Badge component SHALL produce exactly one specific background-colour/text-colour pair with no overlap and no missing case.

**Validates: Requirements 9.1, 9.2, 9.3, 9.4, 9.5, 9.6**

### Property 2: ProgressBar colour branch is exhaustive and mutually exclusive

*For any* integer value `v` in the range [0, 100], the ProgressBar fill SHALL apply exactly one colour class: `bg-[#166534]` when `v ≥ 75`, `bg-[#991B1B]` when `v < 60`, and `bg-[#111315]` otherwise — these three branches cover all integers in [0, 100] without overlap.

**Validates: Requirements 10.2, 10.3, 10.4**
