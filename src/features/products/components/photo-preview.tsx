'use client';

import Image from 'next/image';
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

/** Wraps a thumbnail (parent must be `relative`); clicking it shows the whole photo. */
export function PhotoPreview({
  src,
  alt,
  children
}: {
  src: string;
  alt: string;
  children: React.ReactNode;
}) {
  return (
    <Dialog>
      <DialogTrigger
        aria-label={`Lihat foto ${alt}`}
        className='absolute inset-0 cursor-zoom-in rounded-lg'
      >
        {children}
      </DialogTrigger>
      <DialogContent className='sm:max-w-2xl'>
        <DialogTitle>{alt}</DialogTitle>
        <div className='relative aspect-square max-h-[75vh] w-full'>
          <Image src={src} alt={alt} fill sizes='672px' className='object-contain' />
        </div>
      </DialogContent>
    </Dialog>
  );
}
