import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, Link } from 'react-router-dom';
import { useState } from 'react';
import { register as registerUser } from '../../api/auth.api';
import { Icon } from '../../components/ui/Icon';
import { Button } from '../../components/ui/Button';

const schema = z.object({
  name: z.string().min(2, 'Name required'),
  email: z.string().email('Invalid email'),
  password: z
    .string()
    .min(8, 'At least 8 characters')
    .regex(/^(?=.*[A-Za-z])(?=.*\d).+$/, 'Must contain a letter and a digit'),
  phone: z.string().regex(/^\d{10}$/, '10-digit phone number').optional().or(z.literal('')),
  role: z.enum(['ROLE_USER', 'ROLE_OWNER']),
});

type FormData = z.infer<typeof schema>;

export default function Register() {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { role: 'ROLE_USER' },
  });
  const role = watch('role');

  const onSubmit = async (data: FormData) => {
    try {
      setError('');
      await registerUser({
        name: data.name,
        email: data.email,
        password: data.password,
        phone: data.phone || undefined,
        roles: [data.role],
      });
      navigate('/login');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: string } })?.response?.data ?? 'Registration failed';
      setError(typeof msg === 'string' ? msg : 'Registration failed');
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-6 sm:p-10">
      <div className="w-full max-w-xl animate-fade-in">
        <div className="bg-white dark:bg-slate-900/70 dark:backdrop-blur rounded-2xl shadow-sm dark:shadow-xl dark:shadow-black/30 ring-1 ring-slate-200 dark:ring-slate-800 overflow-hidden">
          <div className="px-8 pt-8 pb-6 bg-gradient-to-br from-emerald-50 to-white dark:from-emerald-500/10 dark:to-transparent border-b border-slate-100 dark:border-slate-800">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Create your account</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Join BooknPlay and start playing in minutes</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-5">
            {error && (
              <div className="px-3 py-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 dark:bg-rose-500/10 dark:border-rose-500/30 dark:text-rose-300 text-sm">
                {error}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setValue('role', 'ROLE_USER')}
                className={`text-left p-4 rounded-xl border-2 transition ${
                  role === 'ROLE_USER'
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10'
                    : 'border-slate-200 hover:border-slate-300 dark:border-slate-700 dark:hover:border-slate-600'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <Icon.User size={18} className={role === 'ROLE_USER' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'} />
                  <span className="font-semibold text-sm text-slate-900 dark:text-slate-100">Player</span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Book turfs and play games</p>
              </button>
              <button
                type="button"
                onClick={() => setValue('role', 'ROLE_OWNER')}
                className={`text-left p-4 rounded-xl border-2 transition ${
                  role === 'ROLE_OWNER'
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10'
                    : 'border-slate-200 hover:border-slate-300 dark:border-slate-700 dark:hover:border-slate-600'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <Icon.Field size={18} className={role === 'ROLE_OWNER' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'} />
                  <span className="font-semibold text-sm text-slate-900 dark:text-slate-100">Turf Owner</span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">List your turf, accept bookings</p>
              </button>
            </div>

            <Field label="Full name" icon={<Icon.User size={18} />} error={errors.name?.message}>
              <input
                {...register('name')}
                placeholder="Jane Doe"
                className={inputCls}
              />
            </Field>

            <Field label="Email" icon={<Icon.Mail size={18} />} error={errors.email?.message}>
              <input
                {...register('email')}
                type="email"
                placeholder="you@example.com"
                className={inputCls}
              />
            </Field>

            <Field label="Password" icon={<Icon.Lock size={18} />} error={errors.password?.message}>
              <input
                {...register('password')}
                type="password"
                placeholder="At least 8 characters, with a letter & digit"
                className={inputCls}
              />
            </Field>

            <Field label="Phone (optional)" icon={<Icon.Phone size={18} />} error={errors.phone?.message}>
              <input
                {...register('phone')}
                placeholder="10-digit number"
                className={inputCls}
              />
            </Field>

            <Button type="submit" disabled={isSubmitting} size="lg" className="w-full">
              {isSubmitting ? 'Creating account...' : 'Create account'}
            </Button>

            <p className="text-sm text-slate-500 dark:text-slate-400 text-center">
              Already have an account?{' '}
              <Link to="/login" className="text-emerald-700 dark:text-emerald-400 font-semibold hover:underline">
                Sign in
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

const inputCls =
  'w-full pl-10 pr-3 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition';

function Field({
  label,
  icon,
  error,
  children,
}: {
  label: string;
  icon: React.ReactNode;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">{label}</label>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500">{icon}</span>
        {children}
      </div>
      {error && <p className="text-rose-500 text-xs mt-1.5">{error}</p>}
    </div>
  );
}
