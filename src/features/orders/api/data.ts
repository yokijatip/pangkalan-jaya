import 'server-only';
import { create, list, remove } from '@/features/erp/api/data';
import { total } from '@/features/erp/api/types';
import { createClient } from '@/lib/supabase/server';
import { orderSchema, orderUpdateSchema } from '../schemas/order';
import type { OrderFilters, OrdersResponse } from './types';

const bulan = (d: string | Date) =>
  new Date(d).toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' }).slice(0, 7);

// shortcut: filtered in memory over the newest 1000 orders (PostgREST cap);
// move to SQL when the shop gets close to that.
export async function getOrders({
  page = 1,
  limit = 10,
  status,
  search,
  sort
}: OrderFilters): Promise<OrdersResponse> {
  const [all, motif] = await Promise.all([list('pesanan'), list('motif')]);
  const statuses = status?.split(',');
  const needle = search?.toLowerCase();
  const found = all.filter(
    (o) =>
      (!statuses || statuses.includes(o.status)) &&
      (!needle || o.pembeli.toLowerCase().includes(needle))
  );

  const [by] = sort ? (JSON.parse(sort) as { id: string; desc: boolean }[]) : [];
  if (by) {
    const key = (o: (typeof all)[number]) =>
      by.id === 'name'
        ? o.pembeli.toLowerCase()
        : by.id === 'total'
          ? total(o)
          : by.id === 'tenggat'
            ? // orders without a due date sort last
              (o.tenggat ?? '9999')
            : o.id;
    found.sort((a, b) => (key(a) > key(b) ? 1 : key(a) < key(b) ? -1 : 0) * (by.desc ? -1 : 1));
  }

  const ini = bulan(new Date());

  return {
    total: found.length,
    orders: found.slice((page - 1) * limit, page * limit),
    motif,
    ringkasan: {
      aktif: all.filter((o) => o.status !== 'selesai').length,
      belumDibayar: all.reduce((sum, o) => sum + Math.max(total(o) - o.dibayar, 0), 0),
      omzetBulanIni: all
        .filter((o) => bulan(o.dibuat_pada) === ini)
        .reduce((sum, o) => sum + total(o), 0)
    }
  };
}

export async function createOrder(payload: unknown) {
  await create('pesanan', orderSchema.parse(payload));
}

export async function updateOrder(id: number, payload: unknown) {
  const { items, ...values } = orderUpdateSchema.parse(payload);
  const db = await createClient();
  // with new items the schema already compared the payment against their total
  if (!items) {
    const current = await db
      .from('pesanan')
      .select('pesanan_item(jumlah, harga)')
      .eq('id', id)
      .single();
    if (current.error) throw new Error('Pesanan tidak ditemukan');
    if (values.dibayar > total(current.data)) throw new Error('Pembayaran melebihi total pesanan');
  }
  const { error } = await db.rpc('ubah_pesanan', {
    p_id: id,
    p_data: values,
    p_items: items ?? null
  });
  if (error) throw new Error(error.message);
}

export async function deleteOrder(id: number) {
  await remove('pesanan', id);
}
