import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useLogin } from '../services/authService';

export default function LoginPage() {
  const [email, setEmail] = useState('admin@auto.local');
  const [password, setPassword] = useState('Admin123!');
  const loginMutation = useLogin();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate({ email, password });
  };

  const errorMessage = loginMutation.isError
    ? (loginMutation.error as { response?: { status?: number } }).response?.status === 401
      ? 'Email atau password salah.'
      : 'Tidak bisa masuk. Periksa koneksi lalu coba lagi.'
    : null;

  return (
    <div className="flex min-h-screen bg-white text-zinc-900">
      <div className="flex w-full flex-col px-6 py-8 sm:px-10 lg:w-[56%] lg:px-16">
        <div className="text-lg font-semibold tracking-tight">AUTO</div>

        <div className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-[340px]">
            {/*<img src="/favicon.svg" alt="" className="mx-auto size-12" />*/}

            <h1 className="mt-6 text-center text-[28px] font-semibold tracking-tight">
              Selamat datang kembali
            </h1>
            <p className="mt-2 text-center text-sm text-zinc-500">
              Masuk untuk memantau armada AUTO.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="email" className="text-xs font-medium text-zinc-600">
                  Email
                </label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="admin@auto.local"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loginMutation.isPending}
                  className="h-12 rounded-xl px-4 text-sm"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="password" className="text-xs font-medium text-zinc-600">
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
                  className="h-12 rounded-xl px-4 text-sm"
                />
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  {errorMessage}
                </div>
              )}

              <Button
                type="submit"
                disabled={loginMutation.isPending}
                className="mt-2 h-12 w-full rounded-full text-sm font-medium"
              >
                {loginMutation.isPending ? 'Memeriksa...' : 'Masuk'}
              </Button>
            </form>

          </div>
        </div>
      </div>

      {/*<div className="relative hidden shrink-0 overflow-hidden bg-[#070b18] lg:block lg:w-[44%]">
        <div className="absolute -left-24 top-1/4 size-[28rem] rounded-full bg-indigo-600/30 blur-[120px]" />
        <div className="absolute -right-20 bottom-0 size-[26rem] rounded-full bg-fuchsia-500/20 blur-[110px]" />
        <div className="absolute left-1/3 top-0 size-64 rounded-full bg-cyan-400/10 blur-[90px]" />

        <div className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] [background-size:44px_44px]" />

        <svg
          viewBox="0 0 600 900"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full"
        >
          <defs>
            <linearGradient id="auto-signal" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#6366f1" stopOpacity="0" />
              <stop offset="30%" stopColor="#818cf8" />
              <stop offset="70%" stopColor="#22d3ee" />
              <stop offset="100%" stopColor="#a855f7" stopOpacity="0" />
            </linearGradient>
            <filter id="auto-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="8" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <path
            d="M0 470 C 50 470 70 420 120 420 S 190 520 250 500 S 320 400 380 430 S 460 500 520 470 S 570 440 600 450"
            fill="none"
            stroke="url(#auto-signal)"
            strokeWidth="2.5"
            filter="url(#auto-glow)"
          />
          <path
            d="M0 470 C 50 470 70 420 120 420 S 190 520 250 500 S 320 400 380 430 S 460 500 520 470 S 570 440 600 450"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.35"
            strokeWidth="1"
          />
        </svg>

        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#070b18] via-[#070b18]/80 to-transparent p-10 pt-28">
          <p className="max-w-xs text-2xl font-medium leading-snug text-white">
            Mesin bicara lewat data.
          </p>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-white/50">
            Kesehatan armada terbaca dari telemetri OBD-II, sebelum berubah jadi
            kerusakan.
          </p>
        </div>
      </div>*/}
    </div>
  );
}
