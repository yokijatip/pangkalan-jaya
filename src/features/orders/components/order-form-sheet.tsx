'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { toast } from 'sonner';
import * as z from 'zod';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { FieldError, FieldGroup } from '@/components/ui/field';
import { LoadingButton } from '@/components/ui/loading-button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle
} from '@/components/ui/sheet';
import { erpQueries } from '@/features/erp/api/queries';
import { STATUS, SUMBER, type Motif } from '@/features/erp/api/types';
import { useAppForm } from '@/lib/form';
import { formatRupiah } from '@/lib/format';
import { orderMutations, refreshOrders } from '../api/queries';
import type { Order, OrderFormValues, OrderItemValues } from '../api/types';
import { orderSchema, orderUpdateSchema } from '../schemas/order';
import { namaProduk, options } from './options';

/** Same checks as an update, minus the items that are not on screen. */
const lockedSchema = z.preprocess(
  (v) => ({ ...(v as OrderFormValues), items: undefined }),
  orderUpdateSchema
);

const emptyItem: OrderItemValues = {
  motif_id: '0',
  kategori_id: '',
  desain_url: '',
  jumlah: 1,
  harga: undefined
};

export function OrderFormSheet({
  order,
  motif,
  open,
  onOpenChange
}: {
  order?: Order;
  motif: Motif[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const isEdit = !!order;
  // stock was taken from these items when shipped; moving the status back unlocks them
  const locked = order?.status === 'dikirim' || order?.status === 'selesai';
  const queryClient = useQueryClient();
  const { data: kategori = [] } = useQuery({
    ...erpQueries.list('kategori'),
    enabled: open && !locked
  });

  const shared = {
    onSuccess: () => {
      toast.success('Pesanan disimpan');
      onOpenChange(false);
      if (!isEdit) form.reset();
    },
    onError: (error: Error) => toast.error(error.message),
    onSettled: () => refreshOrders(queryClient)
  };
  const createMutation = useMutation({ ...orderMutations.create(), ...shared });
  const updateMutation = useMutation({ ...orderMutations.update(), ...shared });

  const form = useAppForm({
    defaultValues: {
      pembeli: order?.pembeli ?? '',
      sumber: order?.sumber ?? 'whatsapp',
      status: order?.status ?? 'baru',
      dibayar: order?.dibayar ?? 0,
      tenggat: order?.tenggat ?? '',
      hp: order?.hp ?? '',
      items: order
        ? order.pesanan_item.map((i) => ({
            motif_id: String(i.motif_id ?? 0),
            kategori_id: String(i.kategori_id ?? ''),
            desain_url: i.desain_url ?? '',
            jumlah: i.jumlah,
            harga: i.harga
          }))
        : [{ ...emptyItem }]
    } as OrderFormValues,
    validators: {
      onSubmit: (locked
        ? lockedSchema
        : isEdit
          ? orderUpdateSchema
          : orderSchema) as unknown as z.ZodType<unknown, OrderFormValues>
    },
    // send raw input; the server parses it with the same schema
    onSubmit: async ({ value }) => {
      if (isEdit) {
        const values = (locked ? { ...value, items: undefined } : value) as OrderFormValues;
        await updateMutation.mutateAsync({ id: order.id, values }).catch(() => {});
      } else {
        await createMutation.mutateAsync(value).catch(() => {});
      }
    }
  });

  const motifOptions = [
    { value: '0', label: 'Desain custom' },
    // sorted by label, so products of one category sit together
    ...motif
      .map((m) => ({
        value: String(m.id),
        label: `${namaProduk(m)} (${formatRupiah(m.harga)})`
      }))
      .toSorted((a, b) => a.label.localeCompare(b.label, 'id'))
  ];

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className='flex flex-col'>
        <SheetHeader>
          <SheetTitle>{isEdit ? `Ubah Pesanan #${order.id}` : 'Pesanan Baru'}</SheetTitle>
          <SheetDescription>
            {isEdit
              ? locked
                ? 'Sudah dikirim: untuk mengubah item, mundurkan status dulu lalu simpan.'
                : 'Ubah data, item, status, atau pembayaran.'
              : 'DP otomatis tercatat di Keuangan.'}
          </SheetDescription>
        </SheetHeader>

        <div className='flex-1 overflow-auto'>
          <form
            id='order-form-sheet'
            noValidate
            className='space-y-4 p-4 md:p-4'
            onSubmit={(e) => {
              e.preventDefault();
              form.handleSubmit();
            }}
          >
            <FieldGroup>
              <form.AppField
                name='pembeli'
                children={(field) => <field.TextField label='Nama pembeli' required />}
              />
              <form.AppField
                name='hp'
                children={(field) => <field.TextField label='No. WhatsApp (opsional)' type='tel' />}
              />
              <form.AppField
                name='sumber'
                children={(field) => (
                  <field.SelectField label='Sumber' required options={options(SUMBER)} />
                )}
              />
              {isEdit && (
                <form.AppField
                  name='status'
                  children={(field) => (
                    <field.SelectField label='Status' required options={options(STATUS)} />
                  )}
                />
              )}
              {!locked && (
                <form.Field name='items' mode='array'>
                  {(items) => (
                    <>
                      {items.state.value.map((_, i) => (
                        <FieldGroup key={i} className='rounded-lg border p-3'>
                          <form.AppField
                            name={`items[${i}].motif_id`}
                            listeners={{
                              // prefill the catalogue price; still editable per order
                              onChange: ({ value }) => {
                                const found = motif.find((m) => String(m.id) === value);
                                if (found) form.setFieldValue(`items[${i}].harga`, found.harga);
                              }
                            }}
                          >
                            {(field) => <field.SelectField label='Produk' options={motifOptions} />}
                          </form.AppField>
                          {/* the array field only re-renders when items are added or removed */}
                          <form.Subscribe selector={(state) => state.values.items[i]?.motif_id}>
                            {(motifId) =>
                              motifId === '0' && (
                                <form.AppField name={`items[${i}].kategori_id`}>
                                  {(field) => (
                                    <field.SelectField
                                      label='Kategori'
                                      required
                                      placeholder='Pilih kategori'
                                      options={kategori.map((k) => ({
                                        value: String(k.id),
                                        label: k.nama
                                      }))}
                                    />
                                  )}
                                </form.AppField>
                              )
                            }
                          </form.Subscribe>
                          <form.AppField name={`items[${i}].desain_url`}>
                            {(field) => (
                              <field.TextField label='Tautan desain (opsional)' type='url' />
                            )}
                          </form.AppField>
                          <div className='grid grid-cols-2 gap-3'>
                            <form.AppField name={`items[${i}].jumlah`}>
                              {(field) => <field.TextField label='Jumlah' type='number' />}
                            </form.AppField>
                            <form.AppField name={`items[${i}].harga`}>
                              {(field) => (
                                <field.TextField label='Harga satuan (Rp)' type='number' />
                              )}
                            </form.AppField>
                          </div>
                          {items.state.value.length > 1 && (
                            <Button
                              type='button'
                              variant='ghost'
                              onClick={() => items.removeValue(i)}
                            >
                              Buang item
                            </Button>
                          )}
                        </FieldGroup>
                      ))}
                      <Button
                        type='button'
                        variant='outline'
                        onClick={() => items.pushValue({ ...emptyItem })}
                      >
                        Tambah item
                      </Button>
                      <FieldError errors={items.state.meta.errors as { message?: string }[]} />
                    </>
                  )}
                </form.Field>
              )}
              <form.AppField
                name='tenggat'
                children={(field) => <field.TextField label='Tenggat (opsional)' type='date' />}
              />
              <form.AppField
                name='dibayar'
                children={(field) => (
                  <field.TextField label='DP / sudah dibayar (Rp)' type='number' />
                )}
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
            form='order-form-sheet'
          >
            {isEdit ? 'Simpan' : 'Tambah'}
          </LoadingButton>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

export function OrderFormSheetTrigger({ motif }: { motif: Motif[] }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Icons.add className='mr-2 h-4 w-4' /> Tambah Pesanan
      </Button>
      <OrderFormSheet motif={motif} open={open} onOpenChange={setOpen} />
    </>
  );
}
