import type { InfobarContent } from '@/components/ui/infobar';

export const productInfoContent: InfobarContent = {
  title: 'Produk',
  sections: [
    {
      title: 'Kategori',
      description:
        'Kategori memisahkan jenis barang, misalnya swarovski gosok, bisban, dan bordir. Tambah kategori lewat tombol "Tambah kategori", lalu pilih saat mengisi produk.',
      links: []
    },
    {
      title: 'Detail produk',
      description:
        'Klik nama produk untuk melihat foto, harga, stok, dan deskripsinya. Hanya pemilik yang bisa menambah, mengubah, dan menghapus produk.',
      links: []
    }
  ]
};
