'use client';

import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/ui/loading-button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FieldGroup } from '@/components/ui/field';
import { useAppForm } from '@/lib/form';
import { erpQueries } from '@/features/erp/api/queries';
import { productFormSchema, type ProductFormValues } from '@/features/products/schemas/product';
import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import type * as z from 'zod';
import { productMutations, productQueries } from '../api/queries';
import type { Product } from '../api/types';

export default function ProductForm({
  initialData,
  pageTitle
}: {
  initialData: Product | null;
  pageTitle: string;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const isEdit = !!initialData;
  const { data: kategori } = useSuspenseQuery(erpQueries.list('kategori'));

  const createMutation = useMutation({
    ...productMutations.create(),
    onSuccess: () => {
      toast.success('Produk ditambahkan');
      router.push('/dashboard/product');
    },
    onError: (error) => toast.error(error.message),
    onSettled: () => queryClient.invalidateQueries({ queryKey: productQueries.all() })
  });

  const updateMutation = useMutation({
    ...productMutations.update(),
    onSuccess: () => {
      toast.success('Produk disimpan');
      router.push('/dashboard/product');
    },
    onError: (error) => toast.error(error.message),
    onSettled: () => queryClient.invalidateQueries({ queryKey: productQueries.all() })
  });

  const form = useAppForm({
    defaultValues: {
      image: [],
      nama: initialData?.nama ?? '',
      kategori_id: String(initialData?.kategori_id ?? ''),
      harga: initialData?.harga,
      stok: initialData?.stok ?? 0,
      deskripsi: initialData?.deskripsi ?? '',
      foto: initialData?.foto ?? null
    } as ProductFormValues,
    validators: {
      onSubmit: productFormSchema as unknown as z.ZodType<unknown, ProductFormValues>
    },
    onSubmit: ({ value }) => {
      if (isEdit) {
        updateMutation.mutate({ id: initialData.id, values: value });
      } else {
        createMutation.mutate(value);
      }
    }
  });

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Card className='mx-auto w-full max-w-3xl'>
      <CardHeader>
        <CardTitle className='text-left text-2xl font-bold'>{pageTitle}</CardTitle>
      </CardHeader>
      <CardContent>
        <form
          className='space-y-8'
          onSubmit={(e) => {
            e.preventDefault();
            form.handleSubmit();
          }}
        >
          <FieldGroup>
            <form.AppField
              name='image'
              children={(field) => (
                <field.FileUploadField
                  label='Foto produk'
                  description={
                    initialData?.foto
                      ? 'Kosongkan untuk tetap memakai foto lama. Maksimal 5MB.'
                      : 'JPG, PNG, atau WebP. Maksimal 5MB.'
                  }
                  maxSize={5 * 1024 * 1024}
                  maxFiles={1}
                />
              )}
            />

            <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
              <form.AppField
                name='nama'
                children={(field) => (
                  <field.TextField
                    label='Nama produk'
                    required
                    placeholder='Masukkan nama produk'
                  />
                )}
              />

              <form.AppField
                name='kategori_id'
                children={(field) => (
                  <field.SelectField
                    label='Kategori'
                    required
                    options={kategori.map((k) => ({ value: String(k.id), label: k.nama }))}
                    placeholder='Pilih kategori'
                  />
                )}
              />

              <form.AppField
                name='harga'
                children={(field) => (
                  <field.TextField
                    label='Harga (Rp)'
                    required
                    type='number'
                    min={0}
                    step={1}
                    placeholder='Masukkan harga'
                  />
                )}
              />

              <form.AppField
                name='stok'
                children={(field) => (
                  <field.TextField label='Stok' required type='number' min={0} step={1} />
                )}
              />
            </div>

            <form.AppField
              name='deskripsi'
              children={(field) => (
                <field.TextareaField
                  label='Deskripsi'
                  placeholder='Masukkan deskripsi produk'
                  maxLength={500}
                  rows={4}
                />
              )}
            />
          </FieldGroup>

          <div className='flex justify-end gap-2'>
            <Button type='button' variant='outline' onClick={() => router.back()}>
              Batal
            </Button>
            <LoadingButton loading={isPending} type='submit'>
              {isEdit ? 'Simpan' : 'Tambah Produk'}
            </LoadingButton>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
