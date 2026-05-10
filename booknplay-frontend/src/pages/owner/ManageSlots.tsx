import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { getMyTurfs } from '../../api/turf.api';
import { createSlots } from '../../api/booking.api';
import type { SlotDto } from '../../types';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { PageHeader } from '../../components/ui/PageHeader';
import { Icon } from '../../components/ui/Icon';

export default function ManageSlots() {
  const today = new Date().toISOString().split('T')[0];
  const [turfId, setTurfId] = useState('');
  const [date, setDate] = useState(today);
  const [slots, setSlots] = useState<SlotDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const { data: turfs } = useQuery({ queryKey: ['my-turfs'], queryFn: getMyTurfs });

  const handleGenerate = async () => {
    if (!turfId || !date) return;
    try {
      setLoading(true);
      setError('');
      setSuccess(false);
      const result = await createSlots({ turfId: Number(turfId), date } as never);
      setSlots(result);
      setSuccess(true);
    } catch (e) {
      const serverMessage = axios.isAxiosError(e)
        ? (
            e.response?.data?.message
            ?? (e.response?.data?.errors &&
                Object.entries(e.response.data.errors)
                  .map(([f, m]) => `${f}: ${m}`).join('; '))
            ?? e.response?.data?.error
            ?? e.message
          )
        : (e as Error).message;
      setError(serverMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6 sm:p-8 animate-fade-in">
      <PageHeader title="Manage slots" subtitle="Generate hourly slots for a turf on a specific day" />

      <Card className="p-6 mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Select turf</label>
            <select
              value={turfId}
              onChange={(e) => setTurfId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            >
              <option value="">Choose a turf...</option>
              {turfs?.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Date</label>
            <input
              type="date"
              value={date}
              min={today}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            />
          </div>
        </div>

        {error && (
          <div className="mt-4 px-3 py-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 dark:bg-rose-500/10 dark:border-rose-500/30 dark:text-rose-300 text-sm">
            {error}
          </div>
        )}

        <div className="mt-5">
          <Button onClick={handleGenerate} disabled={!turfId || !date || loading} size="lg">
            {loading ? 'Generating...' : (
              <>
                <Icon.Plus size={16} /> Generate slots
              </>
            )}
          </Button>
        </div>
      </Card>

      {success && slots.length > 0 && (
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
              <Icon.Check size={18} />
            </span>
            <p className="font-semibold text-slate-900 dark:text-white">{slots.length} slots created for {date}</p>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
            {slots.map((s) => (
              <div
                key={s.id}
                className="bg-emerald-50 border border-emerald-200 text-emerald-800 dark:bg-emerald-500/10 dark:border-emerald-500/30 dark:text-emerald-300 rounded-lg py-2 px-2 text-xs font-medium text-center"
              >
                {s.from} – {s.to}
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
