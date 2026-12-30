import type { Metadata } from 'next';
import { LoginForm } from './login-form';

export const metadata: Metadata = {
  title: { absolute: 'Masuk | Pangkalan Jaya' }
};

export default function LoginPage() {
  return (
    <main className='bg-muted/50 flex min-h-dvh items-center justify-center p-4'>
      <LoginForm />
    </main>
  );
}
