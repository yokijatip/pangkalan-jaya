'use client';

import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import * as z from 'zod';
import { Logo } from '@/components/logo';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { useAppForm } from '@/lib/form';
import { createClient } from '@/lib/supabase/client';

const schema = z.object({
  email: z.email('Email tidak valid'),
  password: z.string().min(1, 'Kata sandi wajib diisi')
});

export function LoginForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const login = useMutation({
    mutationFn: async (values: z.infer<typeof schema>) => {
      const { error } = await createClient().auth.signInWithPassword(values);
      if (error) throw error;
    },
    onSuccess: () => {
      router.replace('/');
      router.refresh();
    }
  });

  const form = useAppForm({
    defaultValues: { email: '', password: '' },
    validators: { onSubmit: schema },
    onSubmit: ({ value }) => login.mutateAsync(value).catch(() => {})
  });

  return (
    <Card className='w-full max-w-md gap-6 py-8'>
      <CardHeader className='justify-items-center gap-1 px-6 text-center sm:px-8'>
        <div className='mb-5'>
          <Logo height={40} />
        </div>
        <CardTitle className='text-2xl font-semibold'>
          <h1>Masuk</h1>
        </CardTitle>
        <CardDescription>Gunakan akun yang dibuat oleh pemilik.</CardDescription>
      </CardHeader>
      <CardContent className='px-6 sm:px-8'>
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void form.handleSubmit();
          }}
        >
          <FieldGroup>
            {login.error && (
              <Alert variant='destructive'>
                <AlertDescription>
                  {login.error.message === 'Invalid login credentials'
                    ? 'Email atau kata sandi salah. Periksa lalu coba lagi.'
                    : `Gagal masuk: ${login.error.message}`}
                </AlertDescription>
              </Alert>
            )}
            <form.AppField name='email'>
              {(field) => (
                <field.TextField label='Email' type='email' autoComplete='email' className='h-10' />
              )}
            </form.AppField>
            <form.AppField name='password'>
              {(field) => (
                <field.TextField
                  label='Kata sandi'
                  type={showPassword ? 'text' : 'password'}
                  autoComplete='current-password'
                  className='h-10'
                />
              )}
            </form.AppField>
            <Field orientation='horizontal'>
              <Checkbox
                id='show-password'
                checked={showPassword}
                onCheckedChange={(checked) => setShowPassword(checked === true)}
              />
              <FieldLabel htmlFor='show-password' className='font-normal'>
                Tampilkan kata sandi
              </FieldLabel>
            </Field>
            <form.AppForm>
              <form.SubmitButton size='lg' className='h-10'>
                Masuk
              </form.SubmitButton>
            </form.AppForm>
            <p className='text-muted-foreground text-center text-sm'>
              Lupa kata sandi? Hubungi pemilik.
            </p>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}
