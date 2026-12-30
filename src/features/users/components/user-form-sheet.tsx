'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { FieldGroup } from '@/components/ui/field';
import { useAppForm } from '@/lib/form';
import { LoadingButton } from '@/components/ui/loading-button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle
} from '@/components/ui/sheet';
import { Icons } from '@/components/icons';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { userMutations, userQueries } from '../api/queries';
import type { User } from '../api/types';
import { toast } from 'sonner';
import type * as z from 'zod';
import { userSchema, userUpdateSchema, type UserFormValues } from '../schemas/user';
import { FORM_ROLE_OPTIONS, STATUS_OPTIONS, TIPE_GAJI_OPTIONS } from './users-table/options';

interface UserFormSheetProps {
  user?: User;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function UserFormSheet({ user, open, onOpenChange }: UserFormSheetProps) {
  const isEdit = !!user;
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    ...userMutations.create(),
    onSuccess: () => {
      toast.success('Karyawan ditambahkan');
      onOpenChange(false);
      form.reset();
    },
    onError: (error) => toast.error(error.message),
    onSettled: () => queryClient.invalidateQueries({ queryKey: userQueries.all() })
  });

  const updateMutation = useMutation({
    ...userMutations.update(),
    onSuccess: () => {
      toast.success('Karyawan disimpan');
      onOpenChange(false);
    },
    onError: (error) => toast.error(error.message),
    onSettled: () => queryClient.invalidateQueries({ queryKey: userQueries.all() })
  });

  const form = useAppForm({
    defaultValues: {
      nama: user?.nama ?? '',
      email: user?.email ?? '',
      password: '',
      peran: user?.peran === 'pemilik' ? 'pemilik' : 'karyawan',
      status: user?.peran === 'nonaktif' ? 'nonaktif' : 'aktif',
      telepon: user?.telepon ?? '',
      alamat: user?.alamat ?? '',
      bank: user?.bank ?? '',
      no_rekening: user?.no_rekening ?? '',
      tipe_gaji: user?.tipe_gaji ?? '',
      gaji: user?.gaji ?? 0
    } as UserFormValues,
    validators: {
      onSubmit: (isEdit ? userUpdateSchema : userSchema) as z.ZodType<
        UserFormValues,
        UserFormValues
      >
    },
    onSubmit: async ({ value }) => {
      if (isEdit) {
        await updateMutation.mutateAsync({ id: user.id, values: value });
      } else {
        await createMutation.mutateAsync(value);
      }
    }
  });

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className='flex flex-col'>
        <SheetHeader>
          <SheetTitle>{isEdit ? 'Ubah Karyawan' : 'Karyawan Baru'}</SheetTitle>
          <SheetDescription>
            {isEdit ? 'Ubah data karyawan.' : 'Buat akun masuk untuk karyawan.'}
          </SheetDescription>
        </SheetHeader>

        <div className='flex-1 overflow-auto'>
          <form
            id='user-form-sheet'
            className='space-y-4 p-4 md:p-4'
            onSubmit={(e) => {
              e.preventDefault();
              form.handleSubmit();
            }}
          >
            <FieldGroup>
              <form.AppField
                name='nama'
                children={(field) => <field.TextField label='Nama lengkap' required />}
              />

              {!isEdit && (
                <>
                  <form.AppField
                    name='email'
                    children={(field) => <field.TextField label='Email' required type='email' />}
                  />
                  <form.AppField
                    name='password'
                    children={(field) => (
                      <field.TextField label='Kata sandi' required type='password' />
                    )}
                  />
                </>
              )}

              <form.AppField
                name='telepon'
                children={(field) => <field.TextField label='Nomor telepon' type='tel' />}
              />
              <form.AppField
                name='alamat'
                children={(field) => <field.TextareaField label='Alamat' />}
              />
              <form.AppField
                name='peran'
                children={(field) => (
                  <field.SelectField
                    label='Peran'
                    required
                    options={FORM_ROLE_OPTIONS}
                    placeholder='Pilih'
                  />
                )}
              />
              <form.AppField
                name='status'
                children={(field) => (
                  <field.SelectField
                    label='Status'
                    required
                    options={STATUS_OPTIONS}
                    placeholder='Pilih'
                  />
                )}
              />
              <form.AppField
                name='tipe_gaji'
                children={(field) => (
                  <field.SelectField
                    label='Tipe penggajian'
                    options={TIPE_GAJI_OPTIONS}
                    placeholder='Pilih'
                  />
                )}
              />
              <form.AppField
                name='gaji'
                children={(field) => <field.TextField label='Jumlah gaji (Rp)' type='number' />}
              />
              <form.AppField
                name='bank'
                children={(field) => <field.TextField label='Bank / e-wallet' />}
              />
              <form.AppField
                name='no_rekening'
                children={(field) => <field.TextField label='Nomor rekening / e-wallet' />}
              />
            </FieldGroup>
          </form>
        </div>

        <SheetFooter>
          <Button type='button' variant='outline' onClick={() => onOpenChange(false)}>
            Batal
          </Button>
          <LoadingButton loading={isPending} type='submit' form='user-form-sheet'>
            {isEdit ? 'Simpan' : 'Tambah'}
          </LoadingButton>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

export function UserFormSheetTrigger() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Icons.add className='mr-2 h-4 w-4' /> Tambah Karyawan
      </Button>
      <UserFormSheet open={open} onOpenChange={setOpen} />
    </>
  );
}
