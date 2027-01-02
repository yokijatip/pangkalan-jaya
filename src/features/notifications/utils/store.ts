import { useQuery } from '@tanstack/react-query';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { notifikasiQueries } from '../api/queries';

/** Which notifications were read, remembered on this device only. */
const useReadStore = create<{ readIds: string[]; read: (ids: string[]) => void }>()(
  persist(
    (set) => ({
      readIds: [],
      // shortcut: keeps the latest 500 ids, plenty for one shop
      read: (ids) => set((s) => ({ readIds: [...new Set([...s.readIds, ...ids])].slice(-500) }))
    }),
    { name: 'notifikasi-dibaca' }
  )
);

export function useNotificationStore() {
  const { data = [] } = useQuery(notifikasiQueries.list());
  const { readIds, read } = useReadStore();
  const notifications = data.map((n) => ({
    id: n.id,
    title: n.title,
    body: n.body,
    status: readIds.includes(n.id) ? ('read' as const) : ('unread' as const),
    actions: [{ id: n.href, label: 'Lihat', type: 'redirect' as const }]
  }));

  return {
    notifications,
    markAsRead: (id: string) => read([id]),
    markAllAsRead: () => read(notifications.map((n) => n.id)),
    unreadCount: () => notifications.filter((n) => n.status === 'unread').length
  };
}
