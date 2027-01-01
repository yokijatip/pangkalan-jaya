// run: bun src/features/products/schemas/product.test.ts
import assert from 'node:assert/strict';
import { productFormSchema, productSchema } from './product';

const produk = {
  nama: 'Bisban katun',
  kategori_id: '2',
  harga: 5000,
  stok: 0,
  deskripsi: '',
  foto: null
};
const foto = (type: string) => new File(['x'], 'x', { type });

assert.equal(productSchema.parse(produk).kategori_id, 2);
assert.ok(!productSchema.safeParse({ ...produk, kategori_id: '' }).success);
assert.ok(!productSchema.safeParse({ ...produk, foto: '../rahasia.png' }).success);
assert.ok(productFormSchema.safeParse({ ...produk, image: [] }).success);
assert.ok(productFormSchema.safeParse({ ...produk, image: [foto('image/png')] }).success);
assert.ok(!productFormSchema.safeParse({ ...produk, image: [foto('image/svg+xml')] }).success);
