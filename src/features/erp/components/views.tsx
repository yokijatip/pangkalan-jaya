'use client';

import { useSuspenseQuery } from '@tanstack/react-query';
import { formatDate, formatRupiah } from '@/lib/format';
import { erpQueries } from '../api/queries';
import { createSchemas, type Motif } from '../api/types';
import { useRole } from '../role';
import { DataList } from './data-list';
import { DeleteButton } from './delete-button';
import { RecordDialog, type FieldConfig } from './record-dialog';

const actions = (...children: React.ReactNode[]) => (
  <div className='flex justify-end gap-1'>{children}</div>
);

const motifFields: FieldConfig[] = [
  { name: 'nama', label: 'Nama motif', type: 'text' },
  { name: 'harga', label: 'Harga jual per lembar (Rp)', type: 'number' },
  { name: 'stok', label: 'Stok (lembar)', type: 'number' }
];

export function MotifView() {
  const owner = useRole() === 'pemilik';
  const { data } = useSuspenseQuery(erpQueries.list('motif'));
  const form = { resource: 'motif', fields: motifFields, schema: createSchemas.motif } as const;

  return (
    <div className='flex flex-col items-end gap-4'>
      {owner && (
        <RecordDialog {...form} title='Tambah motif' defaultValues={{ nama: '', stok: 0 }} />
      )}
      <div className='w-full'>
        <DataList
          head={['Motif', 'Harga', 'Stok', '']}
          rows={data.map(({ id, ...m }) => [
            m.nama,
            formatRupiah(m.harga),
            m.stok,
            owner &&
              actions(
                <RecordDialog key='u' {...form} id={id} title='Ubah motif' defaultValues={m} />,
                <DeleteButton key='d' resource='motif' id={id} name={m.nama} />
              )
          ])}
        />
      </div>
    </div>
  );
}

const namaKategori = (m: Pick<Motif, 'kategori'>) => m.kategori?.nama ?? 'Tanpa kategori';

export function ProduksiView() {
  const { data } = useSuspenseQuery(erpQueries.list('produksi'));
  const { data: motif } = useSuspenseQuery(erpQueries.list('motif'));

  return (
    <div className='flex flex-col items-end gap-4'>
      <RecordDialog
        resource='produksi'
        title='Catat produksi'
        schema={createSchemas.produksi}
        defaultValues={{ kategori: '', motif_id: '' }}
        fields={[
          {
            name: 'kategori',
            label: 'Kategori',
            type: 'select',
            // only categories that have a product to record
            options: [...new Set(motif.map(namaKategori))]
              .toSorted((a, b) => a.localeCompare(b, 'id'))
              .map((nama) => ({ value: nama, label: nama }))
          },
          {
            name: 'motif_id',
            dependsOn: 'kategori',
            label: 'Produk',
            type: 'select',
            options: motif
              .map((m) => ({ value: String(m.id), label: m.nama, group: namaKategori(m) }))
              .toSorted((a, b) => a.label.localeCompare(b.label, 'id'))
          },
          { name: 'jumlah', label: 'Jumlah', type: 'number' }
        ]}
      />
      <div className='w-full'>
        <DataList
          head={['Tanggal', 'Kategori', 'Produk', 'Jumlah']}
          rows={data.map((p) => [
            formatDate(p.dibuat_pada),
            namaKategori(p.motif),
            p.motif.nama,
            p.jumlah
          ])}
        />
      </div>
    </div>
  );
}

const biayaFields: FieldConfig[] = [
  { name: 'tanggal', label: 'Tanggal', type: 'date' },
  { name: 'keterangan', label: 'Keterangan', type: 'text' },
  { name: 'jumlah', label: 'Jumlah (Rp)', type: 'number' }
];

export function BiayaView() {
  const { data } = useSuspenseQuery(erpQueries.list('biaya'));
  const form = { resource: 'biaya', fields: biayaFields, schema: createSchemas.biaya } as const;
  // sv-SE formats as YYYY-MM-DD in local time
  const today = new Date().toLocaleDateString('sv-SE');

  return (
    <div className='flex flex-col items-end gap-4'>
      <RecordDialog
        {...form}
        title='Tambah biaya'
        defaultValues={{ tanggal: today, keterangan: '' }}
      />
      <div className='w-full'>
        <DataList
          head={['Tanggal', 'Keterangan', 'Jumlah', '']}
          rows={data.map(({ id, ...b }) => [
            formatDate(b.tanggal),
            b.keterangan,
            formatRupiah(b.jumlah),
            actions(
              <RecordDialog key='u' {...form} id={id} title='Ubah biaya' defaultValues={b} />,
              <DeleteButton key='d' resource='biaya' id={id} name={b.keterangan} />
            )
          ])}
        />
      </div>
    </div>
  );
}
