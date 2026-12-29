import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useLogin } from '../services/authService';
import carBack from '@/assets/img/Mobil 2 belakang.jpg';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const loginMutation = useLogin();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate({ email, password });
  };

  const errorMessage = loginMutation.isError
    ? (() => {
        const error = loginMutation.error;
        if (
          error instanceof Error &&
          error.message === 'Akun ini tidak memiliki izin akses panel admin.'
        ) {
          return error.message;
        }
        const status = (error as { response?: { status?: number } })?.response?.status;
        if (status === 401) return 'Email atau password salah.';
        if (status === 403) return 'Email belum diverifikasi atau akun tidak diizinkan.';
        return 'Tidak bisa masuk. Periksa koneksi lalu coba lagi.';
      })()
    : null;

  const inputClass =
    'h-12 rounded-xl border-white/15 bg-white/10 px-4 text-sm text-white ' +
    'placeholder:text-white/35 backdrop-blur-sm ' +
    'focus-visible:border-white/50 focus-visible:ring-2 focus-visible:ring-white/30';

  return (
    <div className="relative min-h-screen overflow-hidden bg-black text-white">
      {/* Foto mobil sebagai latar penuh */}
      <img
        src={carBack}
        alt=""
        aria-hidden="true"
        className="absolute inset-y-0 right-0 h-full w-full object-cover object-right lg:w-[78%] lg:mask-[linear-gradient(to_right,transparent,black_35%)]"
      />

      {/* Overlay: gelap di sisi form, foto terbuka di sisi kanan */}
      <div className="absolute inset-0 bg-black/60 lg:bg-transparent" />
      <div className="absolute inset-0 hidden bg-gradient-to-r from-black via-black/80 to-transparent lg:block lg:[background-size:75%_100%] lg:bg-no-repeat" />
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/70 to-transparent" />

      <div className="font-serif text-[clamp(2.25rem,4.2vw,3.75rem)] relative z-10 flex min-h-screen flex-col px-6 py-8 sm:px-10 lg:w-[52%] lg:px-16">

        <div className="flex flex-1 items-center py-12">
          <div className="w-full max-w-90 lg:ml-12 xl:ml-20">
            <h1 className="text-[32px] font-semibold leading-tight tracking-tight">
              Welcome Back!!
            </h1>
            <p className="mt-2 text-sm text-white/60">
              Masuk untuk memantau armada.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="email" className="text-xs font-medium text-white/70">
                  Email
                </label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="nama@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loginMutation.isPending}
                  className={inputClass}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="password" className="text-xs font-medium text-white/70">
                  Kata sandi
                </label>
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loginMutation.isPending}
                  className={inputClass}
                />
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-400/40 bg-red-500/15 px-4 py-3 text-sm text-red-100 backdrop-blur-sm"
                >
                  {errorMessage}
                </div>
              )}

              <Button
                type="submit"
                disabled={loginMutation.isPending}
                className="mt-2 h-12 w-full rounded-full bg-white text-sm font-medium text-zinc-900 hover:bg-white/90 focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
              >
                {loginMutation.isPending ? 'Memeriksa...' : 'Masuk'}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}