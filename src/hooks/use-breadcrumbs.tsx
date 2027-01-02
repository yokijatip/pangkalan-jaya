'use client';

import { usePathname } from 'next/navigation';
import { useMemo } from 'react';

/** Labels for URL segments whose name differs from what the menu calls the page. */
const labels: Record<string, string> = {
  overview: 'Ringkasan',
  product: 'Produk',
  new: 'Tambah',
  users: 'Karyawan',
  notifications: 'Notifikasi',
  settings: 'Pengaturan',
  profile: 'Profil',
  account: 'Akun',
  appearance: 'Tampilan',
  aset: 'Aset & Utang'
};

export function useBreadcrumbs() {
  const pathname = usePathname();

  const breadcrumbs = useMemo(() => {
    const segments = pathname.split('/').filter(Boolean);
    return segments.map((segment, index) => {
      const path = `/${segments.slice(0, index + 1).join('/')}`;
      return {
        title: labels[segment] ?? segment.charAt(0).toUpperCase() + segment.slice(1),
        link: path
      };
    });
  }, [pathname]);

  return breadcrumbs;
}
