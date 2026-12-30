import { PERAN, TIPE_GAJI } from '../../api/types';

const option = (value: string) => ({ value, label: value[0].toUpperCase() + value.slice(1) });

export const ROLE_OPTIONS = PERAN.map(option);
export const FORM_ROLE_OPTIONS = ['pemilik', 'karyawan'].map(option);
export const STATUS_OPTIONS = ['aktif', 'nonaktif'].map(option);
export const TIPE_GAJI_OPTIONS = TIPE_GAJI.map(option);
