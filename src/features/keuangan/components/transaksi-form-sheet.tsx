'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { toast } from 'sonner';
import type * as z from 'zod';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { FieldGroup } from '@/components/ui/field';
import { LoadingButton } from '@/components/ui/loading-button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle
} from '@/components/ui/sheet';
import { useAppForm } from '@/lib/form';
import { transaksiMutations, transaksiQueries } from '../api/queries';
import { BUKU, type Buku, type Transaksi, type TransaksiPayload } from '../api/types';
import { transaksiSchema } from '../schemas/transaksi';

export function TransaksiFormSheet({
  buku,
  transaksi,
  open,
  onOpenChange
}: {
  buku: Buku;
  transaksi?: Transaksi;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const isEdit = !!transaksi;
  const queryClient = useQueryClient();
  // sv-SE formats as YYYY-MM-DD in local time
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE'));

  const options = {
    onSuccess: () => {
      toast.success('Tersimpan');
      onOpenChange(false);
      if (!isEdit) form.reset();
    },
    onError: (error: Error) => toast.error(error.message),
    onSettled: () => queryClient.invalidateQueries({ queryKey: transaksiQueries.all() })
  };
  const createMutation = useMutation({ ...transaksiMutations.create(buku), ...options });
  const updateMutation = useMutation({ ...transaksiMutations.update(buku), ...options });

  const form = useAppForm({
    defaultValues: {
      tanggal: transaksi?.tanggal ?? today,
      jenis: transaksi?.jenis ?? BUKU[buku].jenisAwal,
      kategori: transaksi?.kategori ?? '',
      keterangan: transaksi?.keterangan ?? '',
      jumlah: transaksi?.jumlah
    } as TransaksiPayload,
    validators: {
      onSubmit: transaksiSchema(buku) as z.ZodType<TransaksiPayload, TransaksiPayload>
    },
    onSubmit: async ({ value }) => {
      if (isEdit) {
        await updateMutation.mutateAsync({ id: transaksi.id, values: value });
      } else {
        await createMutation.mutateAsync(value);
      }
    }
  });

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className='flex flex-col'>
        <SheetHeader>
          <SheetTitle>
            {isEdit ? 'Ubah' : 'Tambah'} {BUKU[buku].judul}
          </SheetTitle>
          <SheetDescription>Isi data di bawah ini.</SheetDescription>
        </SheetHeader>

        <div className='flex-1 overflow-auto'>
          <form
            id='transaksi-form-sheet'
            className='space-y-4 p-4 md:p-4'
            onSubmit={(e) => {
              e.preventDefault();
              form.handleSubmit();
            }}
          >
            <FieldGroup>
              <form.AppField
                name='tanggal'
                children={(field) => <field.TextField label='Tanggal' required type='date' />}
              />
              <form.AppField
                name='jenis'
                children={(field) => (
                  <field.SelectField label='Jenis' required options={BUKU[buku].jenis} />
                )}
              />
              <form.AppField
                name='kategori'
                children={(field) => (
                  <field.SelectField
                    label='Kategori'
                    required
                    options={BUKU[buku].kategori.map((value) => ({ value, label: value }))}
                    placeholder='Pilih kategori'
                  />
                )}
              />
              <form.AppField
                name='keterangan'
                children={(field) => <field.TextField label='Keterangan' required />}
              />
              <form.AppField
                name='jumlah'
                children={(field) => <field.TextField label='Jumlah (Rp)' required type='number' />}
              />
            </FieldGroup>
          </form>
        </div>

        <SheetFooter>
          <Button type='button' variant='outline' onClick={() => onOpenChange(false)}>
            Batal
          </Button>
          <LoadingButton
            loading={createMutation.isPending || updateMutation.isPending}
            type='submit'
            form='transaksi-form-sheet'
          >
            {isEdit ? 'Simpan' : 'Tambah'}
          </LoadingButton>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

export function TransaksiFormSheetTrigger({ buku }: { buku: Buku }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Icons.add className='mr-2 h-4 w-4' /> Tambah {BUKU[buku].judul}
      </Button>
      <TransaksiFormSheet buku={buku} open={open} onOpenChange={setOpen} />
    </>
  );
}
