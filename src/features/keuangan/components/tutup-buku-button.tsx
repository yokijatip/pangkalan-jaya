'use client';

import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { AlertModal } from '@/components/modal/alert-modal';
import { Button } from '@/components/ui/button';
import { transaksiMutations } from '../api/queries';

export function TutupBukuButton({ bulan, tutup }: { bulan: string; tutup: boolean }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const mutation = useMutation({
    ...transaksiMutations.tutupBuku(bulan, tutup),
    onSuccess: () => {
      toast.success(tutup ? `Buku ${bulan} ditutup` : `Buku ${bulan} dibuka lagi`);
      router.refresh();
    },
    onError: (error) => toast.error(error.message),
    onSettled: () => setOpen(false)
  });

  return (
    <>
      <AlertModal
        isOpen={open}
        onClose={() => setOpen(false)}
        onConfirm={() => mutation.mutate()}
        loading={mutation.isPending}
      />
      <Button variant={tutup ? 'default' : 'outline'} onClick={() => setOpen(true)}>
        {tutup ? `Tutup buku ${bulan}` : `Buka lagi ${bulan}`}
      </Button>
    </>
  );
}
