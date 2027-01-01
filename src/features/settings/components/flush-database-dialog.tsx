'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { LoadingButton } from '@/components/ui/loading-button';
import { kosongkanDatabase } from '../api/service';

export function FlushDatabaseDialog() {
  const [open, setOpen] = useState(false);
  const [sandi, setSandi] = useState('');
  const queryClient = useQueryClient();

  const onOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) setSandi('');
  };

  const flush = useMutation({
    mutationFn: kosongkanDatabase,
    onSuccess: () => {
      toast.success('Database sudah dikosongkan');
      onOpenChange(false);
    },
    onError: (error) => toast.error(error.message),
    // data may be gone even when deleting the photos failed
    onSettled: () => queryClient.invalidateQueries()
  });

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogTrigger render={<Button variant='destructive' />}>
        Kosongkan database
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Kosongkan database?</AlertDialogTitle>
          <AlertDialogDescription>
            Semua produk, kategori, bahan, produksi, pesanan, transaksi, aset, utang, tutup buku,
            foto, dan nota akan dihapus permanen. Akun karyawan tetap ada.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <form
          id='flush-database'
          className='flex flex-col gap-2'
          onSubmit={(e) => {
            e.preventDefault();
            if (sandi && !flush.isPending) flush.mutate(sandi);
          }}
        >
          <Label htmlFor='flush-password' className='font-normal'>
            Masukkan sandi untuk melanjutkan
          </Label>
          <Input
            id='flush-password'
            type='password'
            value={sandi}
            onChange={(e) => setSandi(e.target.value)}
            autoComplete='off'
          />
        </form>
        <AlertDialogFooter>
          <AlertDialogCancel>Batal</AlertDialogCancel>
          <LoadingButton
            type='submit'
            form='flush-database'
            variant='destructive'
            disabled={!sandi}
            loading={flush.isPending}
          >
            Hapus semua data
          </LoadingButton>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
