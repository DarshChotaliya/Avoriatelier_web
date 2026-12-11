import type { Metadata } from 'next';
import Image from 'next/image';
import { LoginForm } from '@/components/LoginForm';

export const metadata: Metadata = { title: 'Log in', robots: { index: false } };

export default function LoginPage() {
  return (
    <div className="login">
      <LoginForm />
      <div className="login-photo">
        <Image src="/img/avori/a60.jpg" alt="Wave cuff worn on the wrist" fill priority sizes="(max-width: 900px) 100vw, 50vw" />
        <Image src="/img/avori/wordmark-hd.png" alt="" width={2785} height={686} className="login-word" />
      </div>
    </div>
  );
}
