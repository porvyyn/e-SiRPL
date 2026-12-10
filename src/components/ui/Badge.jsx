const badgeMap = {
  aktif: 'badge-aktif',
  menunggu: 'badge-menunggu',
  selesai: 'badge-selesai',
  terlambat: 'badge-terlambat',
  dinilai: 'badge-dinilai',
  menunggu_koreksi: 'badge-menunggu',
  dikumpulkan: 'badge-selesai',
};

const labelMap = {
  aktif: 'Aktif',
  menunggu: 'Menunggu',
  selesai: 'Selesai',
  terlambat: 'Terlambat',
  dinilai: 'Dinilai',
  menunggu_koreksi: 'Menunggu Koreksi',
  dikumpulkan: 'Dikumpulkan',
};

export default function Badge({ status }) {
  const cls = badgeMap[status] ?? 'badge-menunggu';
  const label = labelMap[status] ?? status;
  return <span className={cls}>{label}</span>;
}
