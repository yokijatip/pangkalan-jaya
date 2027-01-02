'use client';

import { Icons } from '@/components/icons';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle
} from '@/components/ui/empty';
import { NotificationCard } from '@/components/ui/notification-card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useRouter } from 'next/navigation';
import { useNotificationStore } from '../utils/store';

const actionRoutes: Record<string, string> = {
  view: '/dashboard/overview',
  'view-product': '/dashboard/product',
  billing: '/dashboard/overview'
};

export default function NotificationsPage() {
  const { notifications, markAsRead, markAllAsRead, unreadCount } = useNotificationStore();
  const router = useRouter();
  const count = unreadCount();

  const unreadNotifications = notifications.filter((n) => n.status === 'unread');
  const readNotifications = notifications.filter((n) => n.status === 'read');

  const renderList = (
    items: typeof notifications,
    empty: { title: string; description: string }
  ) => {
    if (items.length === 0) {
      return (
        <Empty className='border py-16'>
          <EmptyHeader>
            <EmptyMedia variant='icon'>
              <Icons.notification />
            </EmptyMedia>
            <EmptyTitle>{empty.title}</EmptyTitle>
            <EmptyDescription>{empty.description}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      );
    }

    return (
      <div className='flex flex-col gap-0.5 rounded-xl border p-1'>
        {items.map((notification) => (
          <NotificationCard
            key={notification.id}
            id={notification.id}
            title={notification.title}
            body={notification.body}
            status={notification.status}
            createdAt={notification.createdAt}
            actions={notification.actions}
            onMarkAsRead={markAsRead}
            onAction={(notifId, actionId) => {
              const route = actionRoutes[actionId];
              if (route) {
                markAsRead(notifId);
                router.push(route);
              }
            }}
          />
        ))}
      </div>
    );
  };

  return (
    <PageContainer
      pageTitle='Notifikasi'
      pageDescription='Semua notifikasi Anda.'
      pageHeaderAction={
        count > 0 ? (
          <Button variant='outline' size='sm' onClick={markAllAsRead}>
            Tandai semua dibaca
          </Button>
        ) : undefined
      }
    >
      <Tabs defaultValue='all'>
        <TabsList>
          <TabsTrigger value='all'>Semua ({notifications.length})</TabsTrigger>
          <TabsTrigger value='unread'>Belum dibaca ({unreadNotifications.length})</TabsTrigger>
          <TabsTrigger value='read'>Dibaca ({readNotifications.length})</TabsTrigger>
        </TabsList>
        <TabsContent value='all' className='mt-4'>
          {renderList(notifications, {
            title: 'Belum ada notifikasi',
            description: 'Notifikasi akan muncul di sini.'
          })}
        </TabsContent>
        <TabsContent value='unread' className='mt-4'>
          {renderList(unreadNotifications, {
            title: 'Semua sudah dibaca',
            description: 'Tidak ada notifikasi baru.'
          })}
        </TabsContent>
        <TabsContent value='read' className='mt-4'>
          {renderList(readNotifications, {
            title: 'Belum ada yang dibaca',
            description: 'Notifikasi yang sudah dibaca pindah ke sini.'
          })}
        </TabsContent>
      </Tabs>
    </PageContainer>
  );
}
