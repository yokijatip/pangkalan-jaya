'use client';
import { AlertModal } from '@/components/modal/alert-modal';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useRole } from '@/features/erp/role';
import type { Motif } from '@/features/erp/api/types';
import { orderMutations, refreshOrders } from '../api/queries';
import type { Order } from '../api/types';
import { Icons } from '@/components/icons';
import { useState } from 'react';
import { linkWa } from '../nota';
import { OrderFormSheet } from './order-form-sheet';

interface CellActionProps {
  motif: Motif[];
  data: Order;
}

export function CellAction({ motif, data }: CellActionProps) {
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const queryClient = useQueryClient();
  const owner = useRole() === 'pemilik';
  const deleteMutation = useMutation({
    ...orderMutations.delete(),
    onSuccess: () => {
      toast.success('Dihapus');
      setDeleteOpen(false);
    },
    onError: (error) => toast.error(error.message),
    onSettled: () => refreshOrders(queryClient)
  });

  return (
    <>
      <AlertModal
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={() => deleteMutation.mutate(data.id)}
        loading={deleteMutation.isPending}
      />
      <OrderFormSheet order={data} motif={motif} open={editOpen} onOpenChange={setEditOpen} />
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger render={<Button variant='ghost' className='h-8 w-8 p-0' />}>
          <span className='sr-only'>Buka menu</span>
          <Icons.ellipsis className='h-4 w-4' />
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end'>
          <DropdownMenuGroup>
            <DropdownMenuLabel>Aksi</DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuGroup>
            <DropdownMenuItem onClick={() => setEditOpen(true)}>
              <Icons.edit className='mr-2 h-4 w-4' /> Ubah
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => window.open(linkWa(data), '_blank', 'noreferrer')}>
              <Icons.send className='mr-2 h-4 w-4' /> Kirim nota WA
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => window.open(`/invoice/${data.id}`, '_blank')}>
              <Icons.page className='mr-2 h-4 w-4' /> Invoice
            </DropdownMenuItem>
            {owner && (
              <DropdownMenuItem onClick={() => setDeleteOpen(true)}>
                <Icons.trash className='mr-2 h-4 w-4' /> Hapus
              </DropdownMenuItem>
            )}
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
