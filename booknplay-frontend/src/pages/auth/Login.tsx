import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, Link } from 'react-router-dom';
import { useState } from 'react';
import { login } from '../../api/auth.api';
import { useAuth } from '../../context/AuthContext';
import { Icon } from '../../components/ui/Icon';
import { Button } from '../../components/ui/Button';

const schema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Min 8 characters'),
});

type FormData = z.infer<typeof schema>;

export default function Login() {
  const { login: setToken, hasRole } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    try {
      setError('');
      const auth = await login(data);
      setToken(auth.accessToken);
      setTimeout(() => {
        if (hasRole('ROLE_ADMIN')) navigate('/admin/bookings');
        else if (hasRole('ROLE_OWNER')) navigate('/owner/turfs');
        else navigate('/turfs');
      }, 0);
    } catch {
      setError('Invalid email or password');
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] grid lg:grid-cols-2">
      <div className="hidden lg:flex flex-col justify-between p-12 bg-gradient-to-br from-emerald-700 via-emerald-800 to-teal-900 text-white relative overflow-hidden">
        {/* Optional background video — drop your own MP4 at booknplay-frontend/public/login-bg.mp4
            (and login-bg-poster.jpg as poster). The page falls back to the animated gradient + drifters below if absent. */}
        <video
          className="absolute inset-0 w-full h-full object-cover opacity-40 mix-blend-overlay"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster="/login-bg-poster.jpg"
          onError={(e) => ((e.currentTarget as HTMLVideoElement).style.display = 'none')}
        >
          <source src="/login-bg.mp4" type="video/mp4" />
        </video>

        {/* Animated gradient blobs — render even without a video */}
        <div className="blob blob-1" />
        <div className="blob blob-2" />
        <div className="blob blob-3" />

        {/* Drifting sport icons */}
        <span className="drifter" style={{ left: '8%',  bottom: '-40px', fontSize: 30, animationDuration: '22s', animationDelay: '0s'  }}>⚽</span>
        <span className="drifter" style={{ left: '32%', bottom: '-40px', fontSize: 24, animationDuration: '28s', animationDelay: '6s'  }}>🏏</span>
        <span className="drifter" style={{ left: '60%', bottom: '-40px', fontSize: 28, animationDuration: '24s', animationDelay: '3s'  }}>🎾</span>
        <span className="drifter" style={{ left: '78%', bottom: '-40px', fontSize: 22, animationDuration: '30s', animationDelay: '10s' }}>🏸</span>
        <span className="drifter" style={{ left: '20%', bottom: '-40px', fontSize: 20, animationDuration: '26s', animationDelay: '14s' }}>🏀</span>
        <span className="drifter" style={{ left: '88%', bottom: '-40px', fontSize: 26, animationDuration: '32s', animationDelay: '8s'  }}>🏐</span>

        {/* Subtle dark vignette so text stays readable over any video */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/20 pointer-events-none" />

        <div className="relative">
          <div className="flex items-center gap-2 font-bold text-2xl">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white/15 backdrop-blur">
              <Icon.Logo size={26} />
            </span>
            BooknPlay
          </div>
        </div>
        <div className="relative space-y-3 max-w-md">
          <h2 className="text-4xl font-bold leading-tight drop-shadow-lg">Find your court. Book your game.</h2>
          <p className="text-emerald-50/95 text-lg drop-shadow">
            Discover turfs, reserve slots, and play more often. All in one place.
          </p>
          <ul className="text-sm text-emerald-50/90 space-y-1 pt-4">
            <li className="flex items-center gap-2"><Icon.Check size={16} /> Browse verified turfs near you</li>
            <li className="flex items-center gap-2"><Icon.Check size={16} /> Real-time slot availability</li>
            <li className="flex items-center gap-2"><Icon.Check size={16} /> Instant secure payments</li>
          </ul>
        </div>
        <p className="relative text-xs text-emerald-100/70">© BooknPlay · Built for players & turf owners</p>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md animate-fade-in">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Welcome back</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 mb-8">Sign in to continue to your dashboard</p>

          {error && (
            <div className="mb-4 px-3 py-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 dark:bg-rose-500/10 dark:border-rose-500/30 dark:text-rose-300 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Email</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                  <Icon.Mail size={18} />
                </span>
                <input
                  {...register('email')}
                  type="email"
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-3 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition"
                />
              </div>
              {errors.email && <p className="text-rose-500 text-xs mt-1.5">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Password</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                  <Icon.Lock size={18} />
                </span>
                <input
                  {...register('password')}
                  type="password"
                  placeholder="At least 8 characters"
                  className="w-full pl-10 pr-3 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition"
                />
              </div>
              {errors.password && <p className="text-rose-500 text-xs mt-1.5">{errors.password.message}</p>}
            </div>

            <Button type="submit" disabled={isSubmitting} size="lg" className="w-full mt-2">
              {isSubmitting ? 'Signing in...' : 'Sign in'}
            </Button>
          </form>

          <p className="mt-6 text-sm text-slate-500 dark:text-slate-400 text-center">
            Don't have an account?{' '}
            <Link to="/register" className="text-emerald-700 dark:text-emerald-400 font-semibold hover:underline">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
