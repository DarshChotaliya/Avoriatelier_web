import type { Metadata } from 'next';
import Image from 'next/image';
import { LoginForm } from '@/components/LoginForm';
import { getLocalSite } from '@/lib/i18n-server';

export const metadata: Metadata = { title: 'Log in', robots: { index: false } };

export default async function LoginPage() {
  const { login } = (await getLocalSite()).photos.banners;
  return (
    <div className="login">
      <LoginForm />
      <div className="login-photo">
        <Image src={login.url} alt={login.alt} fill priority sizes="(max-width: 900px) 100vw, 50vw" />
        <Image src="/img/avori/wordmark-hd.png" alt="" width={2785} height={686} className="login-word" />
      </div>
    </div>
  );
}
