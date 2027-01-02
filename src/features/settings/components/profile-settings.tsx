'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { LoadingButton } from '@/components/ui/loading-button';
import { useAppForm } from '@/lib/form';
import { createClient } from '@/lib/supabase/client';
import { ubahProfil } from '../api/service';
import { profilSchema, type Profil } from '../api/types';
import { SettingsFormActions } from './settings-form-actions';
import { SettingsSection } from './settings-section';

const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

function initials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') || '?'
  );
}

export function ProfileSettings({ profil }: { profil: Profil }) {
  const router = useRouter();
  const form = useAppForm({
    defaultValues: { nama: profil.nama, telepon: profil.telepon ?? '', foto: profil.foto },
    validators: { onSubmit: profilSchema },
    onSubmit: async ({ value, formApi }) => {
      try {
        await ubahProfil(value);
      } catch (error) {
        toast.error((error as Error).message);
        return;
      }
      // the replaced photo is no longer referenced
      if (profil.foto && profil.foto !== value.foto) {
        await createClient().storage.from('avatar').remove([profil.foto]);
      }
      formApi.reset(value);
      router.refresh();
      toast.success('Profil disimpan');
    }
  });

  return (
    <SettingsSection title='Profil' description='Nama, nomor, dan foto akun Anda.'>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          form.handleSubmit();
        }}
      >
        <FieldGroup>
          <form.Field name='foto'>
            {(field) => (
              <form.Subscribe selector={(state) => state.values.nama}>
                {(nama) => (
                  <AvatarPicker
                    uid={profil.id}
                    name={nama}
                    value={field.state.value}
                    onChange={field.handleChange}
                  />
                )}
              </form.Subscribe>
            )}
          </form.Field>
          <form.AppField
            name='nama'
            children={(field) => <field.TextField label='Nama' required autoComplete='name' />}
          />
          <form.AppField
            name='telepon'
            children={(field) => (
              <field.TextField label='No. HP (opsional)' type='tel' autoComplete='tel' />
            )}
          />
          <Field>
            <FieldLabel htmlFor='email'>Email</FieldLabel>
            <Input id='email' value={profil.email ?? ''} disabled />
            <FieldDescription>Dipakai untuk masuk. Peran Anda: {profil.peran}.</FieldDescription>
          </Field>
          <form.AppForm>
            <SettingsFormActions label='Simpan profil' />
          </form.AppForm>
        </FieldGroup>
      </form>
    </SettingsSection>
  );
}

/** Uploads at once; the profile only points to the file after saving. */
function AvatarPicker({
  uid,
  name,
  value,
  onChange
}: {
  uid: string;
  name: string;
  value: string | null;
  onChange: (foto: string | null) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const url = value
    ? createClient().storage.from('avatar').getPublicUrl(value).data.publicUrl
    : null;

  async function upload(file: File) {
    if (file.size > MAX_AVATAR_BYTES) {
      toast.error('Foto lebih dari 2 MB');
      return;
    }
    setUploading(true);
    const path = `${uid}/${Date.now()}.${file.type.split('/')[1]}`;
    const { error } = await createClient().storage.from('avatar').upload(path, file);
    setUploading(false);
    if (error) toast.error(`Foto gagal diunggah: ${error.message}`);
    else onChange(path);
  }

  return (
    <div className='flex items-center gap-4'>
      <Avatar className='size-16'>
        {url && <AvatarImage src={url} alt='' />}
        <AvatarFallback className='text-lg'>{initials(name)}</AvatarFallback>
      </Avatar>
      <div className='flex flex-col gap-2'>
        <div className='flex flex-wrap gap-2'>
          <LoadingButton
            loading={uploading}
            type='button'
            variant='outline'
            size='sm'
            onClick={() => input.current?.click()}
          >
            <Icons.upload />
            Unggah foto
          </LoadingButton>
          {value && (
            <Button type='button' variant='ghost' size='sm' onClick={() => onChange(null)}>
              Buang
            </Button>
          )}
        </div>
        <p className='text-muted-foreground text-xs'>JPG, PNG, atau WebP, maksimal 2 MB.</p>
      </div>
      <input
        ref={input}
        type='file'
        accept='image/jpeg,image/png,image/webp'
        className='sr-only'
        tabIndex={-1}
        aria-label='Unggah foto'
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) upload(file);
        }}
      />
    </div>
  );
}
