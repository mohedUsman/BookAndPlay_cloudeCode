import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getMyTurfs } from '../../api/turf.api';
import { createSlots } from '../../api/booking.api';
import type { SlotDto } from '../../types';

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
    } catch {
      setError('Failed to generate slots. They may already exist for this date.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-lg mx-auto">
      <h1 className="text-2xl font-bold text-green-700 mb-6">Manage Slots</h1>
      <div className="space-y-4 mb-6">
        <div>
          <label className="block text-sm font-medium mb-1">Select Turf</label>
          <select
            value={turfId}
            onChange={(e) => setTurfId(e.target.value)}
            className="w-full border rounded px-3 py-2 focus:ring-2 focus:ring-green-500 focus:outline-none"
          >
            <option value="">-- Choose a turf --</option>
            {turfs?.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Date</label>
          <input
            type="date"
            value={date}
            min={today}
            onChange={(e) => setDate(e.target.value)}
            className="border rounded px-3 py-2 focus:ring-2 focus:ring-green-500 focus:outline-none"
          />
        </div>
        {error && <p className="text-red-500 text-sm">{error}</p>}
        <button
          onClick={handleGenerate}
          disabled={!turfId || !date || loading}
          className="bg-green-700 text-white px-5 py-2 rounded font-semibold hover:bg-green-800 disabled:opacity-60"
        >
          {loading ? 'Generating...' : 'Generate Slots'}
        </button>
      </div>

      {success && slots.length > 0 && (
        <div>
          <p className="text-green-700 font-medium mb-3">{slots.length} slots created for {date}</p>
          <div className="grid grid-cols-3 gap-2">
            {slots.map((s) => (
              <div key={s.id} className="bg-green-50 border border-green-200 rounded p-2 text-xs text-center">
                {s.from} – {s.to}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
