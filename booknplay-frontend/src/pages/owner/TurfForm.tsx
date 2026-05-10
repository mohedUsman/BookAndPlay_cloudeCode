import { useForm, useFieldArray } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { createTurf, updateTurf, getTurfById } from '../../api/turf.api';
import type { SportType } from '../../types';

const SPORTS: SportType[] = ['FOOTBALL', 'CRICKET', 'BADMINTON', 'TENNIS', 'BASKETBALL', 'VOLLEYBALL', 'TABLE_TENNIS'];

const schema = z.object({
  name: z.string().min(1, 'Required'),
  street: z.string().min(1, 'Required'),
  city: z.string().min(1, 'Required'),
  pricePerHour: z.number().positive('Must be positive'),
  availableFrom: z.string().min(1, 'Required'),
  availableTo: z.string().min(1, 'Required'),
  sportOptions: z.array(z.object({
    sportType: z.string(),
    isIndoor: z.boolean(),
  })).min(1, 'Add at least one sport'),
});

type FormData = z.infer<typeof schema>;

export default function TurfForm() {
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  const navigate = useNavigate();
  const [error, setError] = useState('');

  const { data: existing } = useQuery({
    queryKey: ['turf', Number(id)],
    queryFn: () => getTurfById(Number(id)),
    enabled: isEdit,
  });

  const { register, control, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { sportOptions: [{ sportType: 'FOOTBALL', isIndoor: false }] },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'sportOptions' });

  useEffect(() => {
    if (existing) {
      reset({
        name: existing.name,
        street: existing.address.street,
        city: existing.address.city,
        pricePerHour: existing.pricePerHour,
        availableFrom: existing.availableFrom,
        availableTo: existing.availableTo,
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
        sportOptions: data.sportOptions.map((s) => ({ sportType: s.sportType as SportType, isIndoor: s.isIndoor })),
      };
      if (isEdit) {
        await updateTurf(Number(id), payload);
      } else {
        await createTurf(payload);
      }
      navigate('/owner/turfs');
    } catch {
      setError('Failed to save turf. Please try again.');
    }
  };

  return (
    <div className="p-6 max-w-lg mx-auto">
      <h1 className="text-2xl font-bold text-green-700 mb-6">{isEdit ? 'Edit Turf' : 'Create Turf'}</h1>
      {error && <p className="text-red-500 mb-4 text-sm">{error}</p>}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Turf Name</label>
          <input {...register('name')} className="w-full border rounded px-3 py-2 focus:ring-2 focus:ring-green-500 focus:outline-none" />
          {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium mb-1">Street</label>
            <input {...register('street')} className="w-full border rounded px-3 py-2 focus:ring-2 focus:ring-green-500 focus:outline-none" />
            {errors.street && <p className="text-red-500 text-xs mt-1">{errors.street.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">City</label>
            <input {...register('city')} className="w-full border rounded px-3 py-2 focus:ring-2 focus:ring-green-500 focus:outline-none" />
            {errors.city && <p className="text-red-500 text-xs mt-1">{errors.city.message}</p>}
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Price per Hour (₹)</label>
          <input {...register('pricePerHour', { valueAsNumber: true })} type="number" step="0.01" className="w-full border rounded px-3 py-2 focus:ring-2 focus:ring-green-500 focus:outline-none" />
          {errors.pricePerHour && <p className="text-red-500 text-xs mt-1">{errors.pricePerHour.message}</p>}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium mb-1">Available From</label>
            <input {...register('availableFrom')} type="time" className="w-full border rounded px-3 py-2 focus:ring-2 focus:ring-green-500 focus:outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Available To</label>
            <input {...register('availableTo')} type="time" className="w-full border rounded px-3 py-2 focus:ring-2 focus:ring-green-500 focus:outline-none" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">Sport Options</label>
          {fields.map((field, index) => (
            <div key={field.id} className="flex gap-2 mb-2 items-center">
              <select {...register(`sportOptions.${index}.sportType`)} className="border rounded px-2 py-1.5 flex-1 text-sm focus:ring-2 focus:ring-green-500 focus:outline-none">
                {SPORTS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <label className="flex items-center gap-1 text-sm whitespace-nowrap">
                <input type="checkbox" {...register(`sportOptions.${index}.isIndoor`)} />
                Indoor
              </label>
              {fields.length > 1 && (
                <button type="button" onClick={() => remove(index)} className="text-red-500 text-sm hover:underline">Remove</button>
              )}
            </div>
          ))}
          {errors.sportOptions && <p className="text-red-500 text-xs">{errors.sportOptions.message}</p>}
          <button type="button" onClick={() => append({ sportType: 'CRICKET', isIndoor: false })} className="text-sm text-green-700 hover:underline mt-1">+ Add Sport</button>
        </div>
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-green-700 text-white py-2 rounded font-semibold hover:bg-green-800 disabled:opacity-60"
        >
          {isSubmitting ? 'Saving...' : isEdit ? 'Update Turf' : 'Create Turf'}
        </button>
      </form>
    </div>
  );
}
