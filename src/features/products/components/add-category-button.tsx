'use client';

import { createSchemas } from '@/features/erp/api/types';
import { RecordDialog } from '@/features/erp/components/record-dialog';

export const AddCategoryButton = () => (
  <RecordDialog
    resource='kategori'
    title='Tambah kategori'
    fields={[{ name: 'nama', label: 'Nama kategori', type: 'text' }]}
    schema={createSchemas.kategori}
    defaultValues={{ nama: '' }}
  />
);
