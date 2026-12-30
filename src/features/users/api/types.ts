export const PERAN = ['pemilik', 'karyawan', 'nonaktif'] as const;

export const TIPE_GAJI = ['harian', 'mingguan', 'bulanan', 'borongan'] as const;

export type User = {
  telepon: string | null;
  alamat: string | null;
  bank: string | null;
  no_rekening: string | null;
  tipe_gaji: (typeof TIPE_GAJI)[number] | null;
  gaji: number;
  id: string;
  nama: string | null;
  email: string | null;
  peran: (typeof PERAN)[number];
};

export type UserFilters = {
  page?: number;
  limit?: number;
  roles?: string;
  search?: string;
  sort?: string;
};

export type UsersResponse = { total_users: number; users: User[] };

export type UserMutationPayload = {
  nama: string;
  email: string;
  password: string;
  peran: string;
  status: string;
  telepon: string;
  alamat: string;
  bank: string;
  no_rekening: string;
  tipe_gaji: string;
  gaji: number;
};
