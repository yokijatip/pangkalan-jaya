import { total } from './api/types';

export interface ReportOrder {
  dibayar: number;
  pesanan_item: {
    jumlah: number;
    harga: number;
    item_modal: { modal_per_lembar: number } | null;
  }[];
}

export function hitungLaporan(orders: ReportOrder[], biaya: { jumlah: number }[]) {
  let omzet = 0;
  let modal = 0;
  let piutang = 0;
  for (const order of orders) {
    const nilai = total(order);
    omzet += nilai;
    // overpayment on one order must not shrink what others still owe
    piutang += Math.max(nilai - order.dibayar, 0);
    for (const i of order.pesanan_item) modal += i.jumlah * (i.item_modal?.modal_per_lembar ?? 0);
  }
  const lain = biaya.reduce((sum, b) => sum + b.jumlah, 0);
  return { omzet, modal, biaya: lain, untung: omzet - modal - lain, piutang };
}
