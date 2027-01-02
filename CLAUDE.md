# CLAUDE.md

This is a Next.js 16 + shadcn/ui admin dashboard starter kit.

## Key References

- **[AGENTS.md](./AGENTS.md)** — Full project overview, tech stack, structure, conventions, data fetching patterns, deployment
- **[docs/forms.md](./docs/forms.md)** — Form system: TanStack Form + Zod, composable fields, validation, multi-step, sheet/dialog forms
- **[docs/themes.md](./docs/themes.md)** — Theme system: OKLCH colors, adding themes, font config
- **[docs/deployment.md](./docs/deployment.md)** — Deployment: Vercel, production environment variables, Docker

## Critical Conventions

- **React Query** for all data fetching — `void queryClient.query(...).catch(noop)` on server (`prefetchQuery` is deprecated) + `useSuspenseQuery` on client (standard TanStack pattern), `useMutation` for forms, `HydrationBoundary` + `dehydrate` for hydration, `<Suspense fallback>` for streaming
- **API layer** per feature (TanStack's Next.js example layout): `api/data.ts` is server-only data access (mock, ORM, or backend with token; the one file to swap), called by route handlers in `src/app/api/<name>/` and by server prefetches (`query({ ...entityQueries.list(f), queryFn: () => getEntities(f) })`); `api/service.ts` is browser `fetch` to `/api/<name>` via `apiClient`; `queries.ts` exports `entityQueries` (keys + `queryOptions`) and `entityMutations` (`mutationFn` only); components invalidate in `onSettled`; only `data.ts` imports mock APIs
- **nuqs** for URL search params — `searchParamsCache` on server, `useQueryStates` on client, use `getSortingStateParser` for sort (same parser as `useDataTable`)
- **Icons** — only import from `@/components/icons`, never from `@tabler/icons-react` directly
- **Forms** — `useAppForm` from `@/lib/form` (TanStack `createFormHook`) + `form.AppField` rendering the field components in `@/components/forms/fields` (`field.TextField`, `field.SelectField`, …); each component is the shadcn TanStack Form doc anatomy; raw `form.Field` for one-off custom fields; form-level Zod `onSubmit` validators
- **Page headers** — use `PageContainer` props (`pageTitle`, `pageDescription`, `pageHeaderAction`), never import `<Heading>` manually
- **Formatting** — single quotes, JSX single quotes, no trailing comma, 2-space indent


## Konteks bisnis: Pangkalan Jaya
ERP untuk bisnis keperluan konveksi. Sekarang: swarovski gosok; nanti bisban, bordiran, dll.
Jawab dalam Bahasa Indonesia.

- Clerk sudah dihapus. Database, login, dan foto pakai Supabase. Package manager: Bun.
- Peran pemilik dan karyawan. Karyawan tidak boleh melihat modal dan untung.
- Pesanan dari WhatsApp, marketplace, Facebook, lainnya.
- Ada katalog motif dan desain custom, harga bisa beda, ada DP.
- Status: baru, diproses, siap, dikirim, selesai.
- Tabel: profil, motif, bahan, bahan_harga, produksi, pesanan, pesanan_item, item_modal, biaya.
  Semua pakai RLS. Produksi dicatat lewat fungsi catat_produksi.
- Nanti app Android: Kotlin + Jetpack Compose.

## Logo dan tampilan
- Logo: Bordir. Pakai `<Logo />` dan `<LogoMark />` dari `@/components/logo`, jangan menggambar ulang logo.
- File yang dipakai web ada di `public/logo/`. File lengkap (SVG, PNG, JPG) ada di `pangkalan_jaya_logo/`, jangan di-import dari kode.
- Tema: `pangkalan-jaya` (`src/styles/themes/pangkalan-jaya.css`), yaitu tampilan Vercel bawaan template dengan aksen emas `#E3B658` di `--chart-1`. Pertahankan tampilan ini.
- Pakai token tema (`bg-primary`, `text-chart-1`, dan seterusnya), jangan menulis kode warna langsung di komponen.
- Warna logo: hijau botol `#12402F`, emas `#E3B658`, emas tua `#B98528`.

## Aturan tampilan (wajib)
- Jangan mengubah tampilan, layout, atau tema yang sudah ada.
- Menambah atau menghapus fitur tidak boleh membawa tampilan atau gaya baru. Pakai halaman, komponen, dan pola template yang sudah ada, lalu ganti isinya saja.
- Contoh: dashboard tetap memakai `/dashboard/overview` (grid kartu dan grafik di `src/features/overview/`), hanya data dan labelnya yang diganti. Daftar data memakai tabel seperti halaman product, form memakai komponen form yang sudah ada. Fitur lain sama.
- Jangan mengganti halaman template dengan halaman buatan sendiri yang lebih sederhana.
- Menghapus fitur berarti hanya fitur yang diminta; halaman lain dibiarkan.

## Progres
Per 1 Januari 2027.

Sudah jalan:
- Dashboard (`/dashboard/overview`, `src/features/overview/`) memakai data asli; kas dan laba hanya untuk pemilik.
- Kosongkan database di Pengaturan > Account, khusus pemilik. Sandinya disimpan sebagai hash di database.
- Login Supabase (`/login`, sesi dijaga di `src/proxy.ts`), tanpa daftar publik.
- Karyawan (`/dashboard/users`, tabel `profil`), khusus pemilik.
- Pesanan (`/dashboard/pesanan`, `src/features/orders/`), untuk semua kategori produk. Sisa bayar dihitung sebagai piutang di Keuangan. Ada tenggat (ditandai bila terlambat atau ≤3 hari) dan nota WhatsApp (`src/features/orders/nota.ts`).
- Produk (`/dashboard/product`, `src/features/products/`): data dari tabel `motif`, dengan kategori, foto (bucket `produk`), dan halaman detail.
- Produksi (`src/features/erp/`) ada di menu. Fitur Bahan sudah dihapus atas permintaan pemilik; tabel `bahan` dan `bahan_harga` masih ada di database. Stok produk bertambah lewat produksi dan berkurang saat pesanan `dikirim`.
- Keuangan, khusus pemilik: ringkasan, pemasukan, pengeluaran (toko, metode bayar, catatan, foto nota di bucket privat `nota`), aset & utang, laporan & tutup buku (`src/features/keuangan/`). Aset & utang dan laporan & tutup buku disembunyikan dari menu (`hiddenNavGroups`) sejak 2 Januari 2027 agar sederhana; Ringkasan hanya saldo kas, pemasukan, pengeluaran, laba, piutang. Pemasukan dan pengeluaran sama-sama di tabel `biaya`.
- Halaman motif, biaya, laporan sudah ada (`src/features/erp/`), tetapi disembunyikan dari menu; menunya di `src/config/nav-config.erp.ts`.
- Pengaturan: profil (nama, HP, foto di bucket `avatar`, lewat fungsi `ubah_profil`), ganti kata sandi, tampilan.
- Notifikasi (`src/features/notifications/`) dihitung dari data: tenggat ≤3 hari dan stok ≤10. Status dibaca disimpan per perangkat.
- Invoice pesanan (`/invoice/[id]`) dan laporan per periode atau rentang tanggal (`/laporan-cetak`, ekspor CSV, khusus pemilik). PDF lewat cetak browser.
- Logo, ikon PWA, tema `pangkalan-jaya`.

Catatan:
- Skema awal database hanya ada di project Supabase `pangkalan-jaya-db`; perubahan sejak 31 Desember 2026 ada di `supabase/migrations/` dan dijalankan manual di SQL Editor. Selain tabel di atas ada `aset`, `tutup_buku`, dan `kategori`.
- Remote `origin` = `yokijatip/pangkalan-jaya`; `upstream` = template Kiranism (jangan push ke sana).
