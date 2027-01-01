'use client';

import { useSuspenseQuery } from '@tanstack/react-query';
import { formatDate, formatRupiah } from '@/lib/format';
import { erpQueries } from '../api/queries';
import { createSchemas, type Kategori } from '../api/types';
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

const bahanFields = (kategori: Kategori[]): FieldConfig[] => [
  { name: 'nama', label: 'Nama bahan', type: 'text' },
  {
    name: 'kategori_id',
    label: 'Dipakai untuk kategori',
    type: 'select',
    options: kategori.map((k) => ({ value: String(k.id), label: k.nama }))
  },
  { name: 'satuan', label: 'Satuan (mis. gram, meter)', type: 'text' },
  { name: 'stok', label: 'Stok', type: 'number' },
  { name: 'pakai_per_lembar', label: 'Pemakaian per satu produk', type: 'number' },
  { name: 'harga_per_satuan', label: 'Harga beli per satuan (Rp)', type: 'number' }
];

export function BahanView() {
  const owner = useRole() === 'pemilik';
  const { data } = useSuspenseQuery(erpQueries.list('bahan'));
  const { data: kategori } = useSuspenseQuery(erpQueries.list('kategori'));
  const form = {
    resource: 'bahan',
    fields: bahanFields(kategori),
    schema: createSchemas.bahan
  } as const;

  return (
    <div className='flex flex-col items-end gap-4'>
      {owner && (
        <RecordDialog
          {...form}
          title='Tambah bahan'
          defaultValues={{ nama: '', kategori_id: '', satuan: '' }}
        />
      )}
      <div className='w-full'>
        <DataList
          head={[
            'Bahan',
            'Kategori',
            'Stok',
            'Pakai per produk',
            ...(owner ? ['Harga beli', ''] : [])
          ]}
          rows={data.map(({ id, ...b }) => [
            b.nama,
            b.kategori?.nama ?? '-',
            `${b.stok} ${b.satuan}`,
            `${b.pakai_per_lembar} ${b.satuan}`,
            ...(owner
              ? [
                  b.harga_per_satuan === null ? '-' : formatRupiah(b.harga_per_satuan),
                  actions(
                    <RecordDialog
                      key='u'
                      {...form}
                      id={id}
                      title='Ubah bahan'
                      defaultValues={{
                        ...b,
                        kategori_id: String(b.kategori_id ?? ''),
                        harga_per_satuan: b.harga_per_satuan ?? undefined
                      }}
                    />,
                    <DeleteButton key='d' resource='bahan' id={id} name={b.nama} />
                  )
                ]
              : [])
          ])}
        />
      </div>
    </div>
  );
}

export function ProduksiView() {
  const { data } = useSuspenseQuery(erpQueries.list('produksi'));
  const { data: motif } = useSuspenseQuery(erpQueries.list('motif'));

  return (
    <div className='flex flex-col items-end gap-4'>
      <RecordDialog
        resource='produksi'
        title='Catat produksi'
        schema={createSchemas.produksi}
        defaultValues={{ motif_id: '' }}
        fields={[
          {
            name: 'motif_id',
            label: 'Produk',
            type: 'select',
            options: motif.map((m) => ({ value: String(m.id), label: m.nama }))
          },
          { name: 'jumlah', label: 'Jumlah', type: 'number' }
        ]}
      />
      <div className='w-full'>
        <DataList
          head={['Tanggal', 'Produk', 'Jumlah']}
          rows={data.map((p) => [formatDate(p.dibuat_pada), p.motif.nama, p.jumlah])}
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
