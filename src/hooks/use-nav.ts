'use client';

import { useMemo } from 'react';
import { useRole } from '@/features/erp/role';
import type { NavItem, NavGroup } from '@/types';

export function useFilteredNavItems(items: NavItem[]) {
  const role = useRole();
  return useMemo(
    () => items.filter((i) => !i.access?.role || i.access.role === role),
    [items, role]
  );
}

export function useFilteredNavGroups(groups: NavGroup[]) {
  const role = useRole();
  return useMemo(
    () =>
      groups
        .map((group) => ({
          ...group,
          items: group.items.filter((i) => !i.access?.role || i.access.role === role)
        }))
        .filter((group) => group.items.length > 0),
    [groups, role]
  );
}
