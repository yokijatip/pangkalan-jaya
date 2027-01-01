import PageContainer from '@/components/layout/page-container';
import { buttonVariants } from '@/components/ui/button';
import { getRole } from '@/features/erp/server';
import { AddCategoryButton } from '@/features/products/components/add-category-button';
import ProductListingPage from '@/features/products/components/product-listing';
import { searchParamsCache } from '@/lib/searchparams';
import { cn } from '@/lib/utils';
import { Icons } from '@/components/icons';
import Link from 'next/link';
import { SearchParams } from 'nuqs/server';
import { productInfoContent } from '@/config/infoconfig';

export const metadata = {
  title: 'Produk'
};

type pageProps = {
  searchParams: Promise<SearchParams>;
};

export default async function Page(props: pageProps) {
  const searchParams = await props.searchParams;
  searchParamsCache.parse(searchParams);
  const owner = (await getRole()) === 'pemilik';

  return (
    <PageContainer
      pageTitle='Produk'
      pageDescription='Katalog semua produk, dikelompokkan per kategori.'
      infoContent={productInfoContent}
      pageHeaderAction={
        owner && (
          <div className='flex flex-wrap gap-2'>
            <AddCategoryButton />
            <Link
              href='/dashboard/product/new'
              className={cn(buttonVariants(), 'text-xs md:text-sm')}
            >
              <Icons.add className='mr-2 h-4 w-4' /> Tambah Produk
            </Link>
          </div>
        )
      }
    >
      <ProductListingPage />
    </PageContainer>
  );
}
