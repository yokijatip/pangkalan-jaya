import type { Motif, Pesanan } from '@/features/erp/api/types';

export type Order = Pesanan;

export type OrderFilters = {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
  sort?: string;
};

export type OrdersResponse = {
  total: number;
  orders: Order[];
  motif: Motif[];
  ringkasan: { aktif: number; belumDibayar: number; omzetBulanIni: number };
};

export type OrderItemValues = {
  motif_id: string;
  kategori_id: string;
  desain_url: string;
  jumlah: number | undefined;
  harga: number | undefined;
};

export type OrderFormValues = {
  pembeli: string;
  sumber: string;
  status: string;
  dibayar: number | undefined;
  tenggat: string;
  hp: string;
  items: OrderItemValues[];
};
