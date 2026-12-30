import Image from 'next/image';

/** Logo Pangkalan Jaya (Bordir). Otomatis ganti ke tulisan putih di mode gelap. */
export function Logo({ height = 32 }: { height?: number }) {
  const width = Math.round(height * 5.236);
  const size = { width, height, style: { width, height }, unoptimized: true };

  return (
    <>
      <Image {...size} src='/logo/logo.svg' alt='Pangkalan Jaya' className='dark:hidden' />
      <Image
        {...size}
        src='/logo/logo-putih.svg'
        alt='Pangkalan Jaya'
        className='hidden dark:block'
      />
    </>
  );
}

/** Tanda saja, untuk sidebar yang diciutkan. */
export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <Image
      src='/logo/tanda.svg'
      alt='Pangkalan Jaya'
      width={size}
      height={size}
      unoptimized
      style={{ width: size, height: size, objectFit: 'contain' }}
    />
  );
}
