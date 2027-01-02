import { NavGroup } from '@/types';

/**
 * Navigation configuration with RBAC support
 *
 * This configuration is used for both the sidebar navigation and Cmd+K bar.
 * Items are organized into groups, each rendered with a SidebarGroupLabel.
 *
 * RBAC Access Control:
 * Each navigation item can have an `access` property that controls visibility
 * based on permissions, plans, features, roles, and organization context.
 *
 * Examples:
 *
 * 1. Require organization:
 *    access: { requireOrg: true }
 *
 * 2. Require specific permission:
 *    access: { requireOrg: true, permission: 'org:teams:manage' }
 *
 * 3. Require specific plan:
 *    access: { plan: 'pro' }
 *
 * 4. Require specific feature:
 *    access: { feature: 'premium_access' }
 *
 * 5. Require specific role:
 *    access: { role: 'admin' }
 *
 * 6. Multiple conditions (all must be true):
 *    access: { requireOrg: true, permission: 'org:teams:manage', plan: 'pro' }
 *
 * Note: The `visible` function is deprecated but still supported for backward compatibility.
 * Use the `access` property for new items.
 */
export const navGroups: NavGroup[] = [
  {
    label: 'Overview',
    items: [
      {
        title: 'Dashboard',
        url: '/dashboard/overview',
        icon: 'dashboard',
        isActive: false,
        shortcut: ['d', 'd'],
        items: []
      },

      {
        title: 'Pesanan',
        url: '/dashboard/pesanan',
        icon: 'post',
        shortcut: ['o', 'o'],
        isActive: false,
        items: []
      },
      {
        title: 'Produk',
        url: '/dashboard/product',
        icon: 'product',
        shortcut: ['p', 'p'],
        isActive: false,
        items: []
      },
      {
        title: 'Produksi',
        url: '/dashboard/produksi',
        icon: 'kanban',
        shortcut: ['r', 'r'],
        isActive: false,
        items: []
      },
      {
        title: 'Karyawan',
        url: '/dashboard/users',
        icon: 'teams',
        shortcut: ['u', 'u'],
        access: { role: 'pemilik' },
        isActive: false,
        items: []
      },
      {
        title: 'Keuangan',
        url: '#',
        icon: 'creditCard',
        access: { role: 'pemilik' },
        isActive: true,
        items: [
          {
            title: 'Ringkasan',
            url: '/dashboard/keuangan',
            icon: 'trendingUp',
            shortcut: ['k', 'u']
          },
          { title: 'Pemasukan', url: '/dashboard/keuangan/pemasukan', icon: 'trendingUp' },
          { title: 'Pengeluaran', url: '/dashboard/keuangan/pengeluaran', icon: 'trendingDown' }
        ]
      }
    ]
  }
];

// Hidden from the sidebar and Cmd+K; pages stay reachable by URL. Move into navGroups to show.
export const hiddenNavGroups: NavGroup[] = [
  {
    label: 'Keuangan lanjutan',
    items: [
      {
        title: 'Aset & Utang',
        url: '/dashboard/keuangan/aset',
        icon: 'product',
        access: { role: 'pemilik' },
        items: []
      },
      {
        title: 'Laporan & Tutup Buku',
        url: '/dashboard/keuangan/laporan',
        icon: 'post',
        access: { role: 'pemilik' },
        items: []
      }
    ]
  },
  {
    label: 'Elements',
    items: [
      {
        title: 'Forms',
        url: '#',
        icon: 'forms',
        isActive: true,
        items: [
          {
            title: 'Basic Form',
            url: '/dashboard/forms/basic',
            icon: 'forms',
            shortcut: ['f', 'f']
          },
          {
            title: 'Multi-Step Form',
            url: '/dashboard/forms/multi-step',
            icon: 'forms'
          },
          {
            title: 'Sheet & Dialog',
            url: '/dashboard/forms/sheet-form',
            icon: 'forms'
          },
          {
            title: 'Advanced Patterns',
            url: '/dashboard/forms/advanced',
            icon: 'forms'
          }
        ]
      },
      {
        title: 'React Query',
        url: '/dashboard/react-query',
        icon: 'code',
        isActive: false,
        items: []
      },
      {
        title: 'Icons',
        url: '/dashboard/elements/icons',
        icon: 'palette',
        isActive: false,
        items: []
      },
      {
        title: 'Error & Empty States',
        url: '/dashboard/elements/states',
        icon: 'warning',
        isActive: false,
        items: []
      }
    ]
  }
];
