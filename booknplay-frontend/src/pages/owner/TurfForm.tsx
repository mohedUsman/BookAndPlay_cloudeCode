import { useForm, useFieldArray } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { createTurf, updateTurf, getTurfById } from '../../api/turf.api';
import { DAYS_OF_WEEK } from '../../types';
import type { DayOfWeek, SportType } from '../../types';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Icon } from '../../components/ui/Icon';

const SPORTS: SportType[] = ['FOOTBALL', 'CRICKET', 'BADMINTON', 'TENNIS', 'BASKETBALL', 'VOLLEYBALL', 'TABLE_TENNIS'];

const SPORT_EMOJI: Record<string, string> = {
  FOOTBALL: '⚽', CRICKET: '🏏', BADMINTON: '🏸', TENNIS: '🎾',
  BASKETBALL: '🏀', VOLLEYBALL: '🏐', TABLE_TENNIS: '🏓',
};

const DAY_LABEL: Record<DayOfWeek, string> = {
  MONDAY: 'Mon', TUESDAY: 'Tue', WEDNESDAY: 'Wed', THURSDAY: 'Thu',
  FRIDAY: 'Fri', SATURDAY: 'Sat', SUNDAY: 'Sun',
};

const schema = z
  .object({
    name: z.string().min(1, 'Required'),
    street: z.string().min(1, 'Required'),
    city: z.string().min(1, 'Required'),
    pricePerHour: z.number().positive('Must be positive'),
    availableFrom: z.string().min(1, 'Required'),
    availableTo: z.string().min(1, 'Required'),
    operatingDays: z
      .array(z.enum(['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY']))
      .min(1, 'Pick at least one open day'),
    sportOptions: z
      .array(
        z.object({
          sportType: z.string(),
          isIndoor: z.boolean(),
        }),
      )
      .min(1, 'Add at least one sport'),
  })
  .refine((d) => d.availableFrom < d.availableTo, {
    message: 'Closing time must be after opening time',
    path: ['availableTo'],
  });

type FormData = z.infer<typeof schema>;

export default function TurfForm() {
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [error, setError] = useState('');

  const { data: existing } = useQuery({
    queryKey: ['turf', Number(id)],
    queryFn: () => getTurfById(Number(id)),
    enabled: isEdit,
  });

  const { register, control, watch, setValue, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      sportOptions: [{ sportType: 'FOOTBALL', isIndoor: false }],
      operatingDays: [...DAYS_OF_WEEK], // open every day by default
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'sportOptions' });
  const selectedDays = watch('operatingDays') ?? [];

  const toggleDay = (day: DayOfWeek) => {
    const next = selectedDays.includes(day)
      ? selectedDays.filter((d) => d !== day)
      : [...selectedDays, day];
    setValue('operatingDays', next, { shouldValidate: true, shouldDirty: true });
  };

  useEffect(() => {
    if (existing) {
      reset({
        name: existing.name,
        street: existing.address.street,
        city: existing.address.city,
        pricePerHour: existing.pricePerHour,
        availableFrom: existing.availableFrom,
        availableTo: existing.availableTo,
        operatingDays: (existing.operatingDays && existing.operatingDays.length > 0)
          ? existing.operatingDays
          : [...DAYS_OF_WEEK],
        sportOptions: existing.sportOptions.map((s) => ({ sportType: s.sportType, isIndoor: s.isIndoor })),
      });
    }
  }, [existing, reset]);

  const onSubmit = async (data: FormData) => {
    try {
      setError('');
      const payload = {
        name: data.name,
        address: { street: data.street, city: data.city },
        pricePerHour: data.pricePerHour,
        availableFrom: data.availableFrom,
        availableTo: data.availableTo,
        operatingDays: data.operatingDays as DayOfWeek[],
        sportOptions: data.sportOptions.map((s) => ({ sportType: s.sportType as SportType, isIndoor: s.isIndoor })),
      };
      if (isEdit) {
        await updateTurf(Number(id), payload);
        queryClient.invalidateQueries({ queryKey: ['turf', Number(id)] });
      } else {
        await createTurf(payload);
      }
      queryClient.invalidateQueries({ queryKey: ['turfs'] });
      queryClient.invalidateQueries({ queryKey: ['my-turfs'] });
      navigate('/owner/turfs');
    } catch (e) {
      const msg = axios.isAxiosError(e) ? (e.response?.data?.message ?? 'Failed to save turf.') : 'Failed to save turf.';
      setError(msg);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6 sm:p-8 animate-fade-in">
      <Link to="/owner/turfs" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white mb-4">
        ← Back to my turfs
      </Link>

      <Card className="overflow-hidden">
        <div className="px-8 pt-8 pb-6 bg-gradient-to-br from-emerald-50 to-white dark:from-emerald-500/10 dark:to-transparent border-b border-slate-100 dark:border-slate-800">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{isEdit ? 'Edit turf' : 'List a new turf'}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {isEdit ? 'Update venue details and pricing' : 'Tell players about your venue'}
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-5">
          {error && (
            <div className="px-3 py-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 dark:bg-rose-500/10 dark:border-rose-500/30 dark:text-rose-300 text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Turf name</label>
            <input {...register('name')} className={inputCls} placeholder="Greenfield Arena" />
            {errors.name && <p className="text-rose-500 text-xs mt-1.5">{errors.name.message}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Street</label>
              <input {...register('street')} className={inputCls} placeholder="12 Park Lane" />
              {errors.street && <p className="text-rose-500 text-xs mt-1.5">{errors.street.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">City</label>
              <input {...register('city')} className={inputCls} placeholder="Bengaluru" />
              {errors.city && <p className="text-rose-500 text-xs mt-1.5">{errors.city.message}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Price per hour (₹)</label>
            <input
              {...register('pricePerHour', { valueAsNumber: true })}
              type="number"
              step="0.01"
              className={inputCls}
              placeholder="800"
            />
            {errors.pricePerHour && <p className="text-rose-500 text-xs mt-1.5">{errors.pricePerHour.message}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Open from</label>
              <input {...register('availableFrom')} type="time" className={inputCls} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Close at</label>
              <input {...register('availableTo')} type="time" className={inputCls} />
              {errors.availableTo && <p className="text-rose-500 text-xs mt-1.5">{errors.availableTo.message}</p>}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Operating days</label>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {selectedDays.length === 7 ? 'Open every day' : `${selectedDays.length}/7 days`}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {DAYS_OF_WEEK.map((day) => {
                const active = selectedDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition border ${
                      active
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm dark:bg-emerald-500 dark:border-emerald-500'
                        : 'bg-white text-slate-600 border-slate-300 hover:border-slate-400 dark:bg-slate-900 dark:text-slate-400 dark:border-slate-700 dark:hover:border-slate-600'
                    }`}
                  >
                    {DAY_LABEL[day]}
                  </button>
                );
              })}
            </div>
            {errors.operatingDays && (
              <p className="text-rose-500 text-xs mt-1.5">{errors.operatingDays.message as string}</p>
            )}
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
              Slots are auto-generated nightly for the next 14 days for the days you select.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Sports offered</label>
            <div className="space-y-2">
              {fields.map((field, index) => (
                <div key={field.id} className="flex gap-2 items-center bg-slate-50 dark:bg-slate-800/50 rounded-lg p-2">
                  <select
                    {...register(`sportOptions.${index}.sportType`)}
                    className="flex-1 px-3 py-1.5 rounded-md border border-slate-300 bg-white text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    {SPORTS.map((s) => (
                      <option key={s} value={s}>
                        {SPORT_EMOJI[s] ?? '🎯'} {s.replace('_', ' ')}
                      </option>
                    ))}
                  </select>
                  <label className="inline-flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-300 px-2 whitespace-nowrap">
                    <input type="checkbox" {...register(`sportOptions.${index}.isIndoor`)} className="rounded text-emerald-600" />
                    Indoor
                  </label>
                  {fields.length > 1 && (
                    <button
                      type="button"
                      onClick={() => remove(index)}
                      className="text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 p-1.5 rounded"
                      title="Remove"
                    >
                      <Icon.Trash size={14} />
                    </button>
                  )}
                </div>
              ))}
            </div>
            {errors.sportOptions && <p className="text-rose-500 text-xs mt-1.5">{errors.sportOptions.message}</p>}
            <button
              type="button"
              onClick={() => append({ sportType: 'CRICKET', isIndoor: false })}
              className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-500/10 px-2 py-1 rounded"
            >
              <Icon.Plus size={14} /> Add sport
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button type="submit" disabled={isSubmitting} size="lg" className="flex-1">
              {isSubmitting ? 'Saving...' : isEdit ? 'Update turf' : 'Create turf'}
            </Button>
            <Link
              to="/owner/turfs"
              className="px-5 py-2.5 rounded-lg text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 dark:text-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 transition text-center"
            >
              Cancel
            </Link>
          </div>
        </form>
      </Card>
    </div>
  );
}

const inputCls =
  'w-full px-3 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition';
