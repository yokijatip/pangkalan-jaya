import { NavGroup } from '@/types';
// shortcut: ERP menu parked at the owner's request; merge back into nav-config.ts to show it.

/** Used by both the sidebar and the Cmd+K bar. `access.role` hides items from other roles. */
export const erpNavGroups: NavGroup[] = [
  {
    label: 'Operasional',
    items: [
      { title: 'Dashboard', url: '/dashboard/ringkasan', icon: 'dashboard', shortcut: ['d', 'd'] },
      { title: 'Pesanan', url: '/dashboard/pesanan', icon: 'post', shortcut: ['p', 'p'] },
      { title: 'Produksi', url: '/dashboard/produksi', icon: 'kanban', shortcut: ['r', 'r'] },
      { title: 'Motif', url: '/dashboard/motif', icon: 'palette', shortcut: ['m', 'm'] },
      { title: 'Bahan', url: '/dashboard/bahan', icon: 'product', shortcut: ['b', 'b'] }
    ]
  },
  {
    label: 'Keuangan',
    items: [
      {
        title: 'Biaya',
        url: '/dashboard/biaya',
        icon: 'creditCard',
        shortcut: ['y', 'y'],
        access: { role: 'pemilik' }
      },
      {
        title: 'Laporan',
        url: '/dashboard/laporan',
        icon: 'trendingUp',
        shortcut: ['l', 'l'],
        access: { role: 'pemilik' }
      }
    ]
  }
];
