'use client';

import { toast } from 'sonner';
import * as z from 'zod';
import { FieldGroup } from '@/components/ui/field';
import { useRole } from '@/features/erp/role';
import { useAppForm } from '@/lib/form';
import { createClient } from '@/lib/supabase/client';
import { FlushDatabaseDialog } from './flush-database-dialog';
import { SettingsFormActions } from './settings-form-actions';
import { SettingsSection } from './settings-section';

const sandiSchema = z
  .object({
    lama: z.string().min(1, 'Wajib diisi'),
    baru: z.string().min(8, 'Minimal 8 karakter'),
    ulang: z.string()
  })
  .refine((v) => v.baru === v.ulang, { path: ['ulang'], message: 'Tidak sama' });

export function AccountSettings() {
  const owner = useRole() === 'pemilik';
  const form = useAppForm({
    defaultValues: { lama: '', baru: '', ulang: '' },
    validators: { onSubmit: sandiSchema },
    onSubmit: async ({ value, formApi }) => {
      const { auth } = createClient();
      const { data } = await auth.getUser();
      // signing in again proves the person at the keyboard knows the current password
      const cek = await auth.signInWithPassword({
        email: data.user?.email ?? '',
        password: value.lama
      });
      if (cek.error) {
        toast.error('Kata sandi lama salah');
        return;
      }
      const { error } = await auth.updateUser({ password: value.baru });
      if (error) {
        toast.error(error.message);
        return;
      }
      formApi.reset();
      toast.success('Kata sandi diganti');
    }
  });

  return (
    <div className='flex flex-col gap-10'>
      <SettingsSection title='Kata sandi' description='Ganti kata sandi untuk masuk.'>
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            form.handleSubmit();
          }}
        >
          <FieldGroup>
            <form.AppField
              name='lama'
              children={(field) => (
                <field.TextField
                  label='Kata sandi lama'
                  type='password'
                  required
                  autoComplete='current-password'
                />
              )}
            />
            <form.AppField
              name='baru'
              children={(field) => (
                <field.TextField
                  label='Kata sandi baru'
                  type='password'
                  required
                  autoComplete='new-password'
                />
              )}
            />
            <form.AppField
              name='ulang'
              children={(field) => (
                <field.TextField
                  label='Ulangi kata sandi baru'
                  type='password'
                  required
                  autoComplete='new-password'
                />
              )}
            />
            <form.AppForm>
              <SettingsFormActions label='Ganti kata sandi' />
            </form.AppForm>
          </FieldGroup>
        </form>
      </SettingsSection>

      {owner && (
        <section className='border-destructive/30 flex flex-col gap-4 rounded-xl border p-4 sm:p-6'>
          <div className='flex flex-col gap-1'>
            <h3 className='text-destructive font-medium'>Zona berbahaya</h3>
            <p className='text-muted-foreground text-sm'>Tindakan ini tidak bisa dibatalkan.</p>
          </div>
          <div className='flex flex-wrap gap-2'>
            <FlushDatabaseDialog />
          </div>
        </section>
      )}
    </div>
  );
}
