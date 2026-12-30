'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { erpMutations, erpQueries } from '../api/queries';
import type { Resource } from '../api/types';

export function DeleteButton({
  resource,
  id,
  name
}: {
  resource: Resource;
  id: number;
  name: string;
}) {
  const queryClient = useQueryClient();
  const remove = useMutation({
    ...erpMutations.delete(resource),
    onSuccess: () => toast.success('Terhapus'),
    onError: (error) => toast.error(error.message),
    onSettled: () => queryClient.invalidateQueries({ queryKey: erpQueries.all() })
  });

  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant='ghost' size='sm' disabled={remove.isPending} />}>
        Hapus
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Hapus {name}?</AlertDialogTitle>
          <AlertDialogDescription>
            Data yang dihapus tidak bisa dikembalikan.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Batal</AlertDialogCancel>
          <AlertDialogAction onClick={() => remove.mutate(id)}>Hapus</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
