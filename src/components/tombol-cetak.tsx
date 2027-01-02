'use client';

import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';

/** The browser's print dialog also saves as PDF, so no PDF library is needed. */
export function TombolCetak() {
  return (
    <Button onClick={() => window.print()}>
      <Icons.download /> Cetak / simpan PDF
    </Button>
  );
}
