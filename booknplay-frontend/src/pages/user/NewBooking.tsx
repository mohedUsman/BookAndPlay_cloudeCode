import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { createBooking } from '../../api/booking.api';
import { getTurfById } from '../../api/turf.api';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Icon } from '../../components/ui/Icon';

export default function NewBooking() {
  const { state } = useLocation() as { state: { turfId: number; slotIds: number[] } };
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { data: turf } = useQuery({
    queryKey: ['turf', state?.turfId],
    queryFn: () => getTurfById(state.turfId),
    enabled: !!state?.turfId,
  });

  if (!state?.turfId || !state?.slotIds?.length) {
    return (
      <div className="max-w-lg mx-auto p-8 text-center mt-10">
        <div className="bg-white dark:bg-slate-900/70 dark:backdrop-blur rounded-2xl p-8 shadow-sm dark:shadow-xl dark:shadow-black/30 ring-1 ring-slate-200 dark:ring-slate-800">
          <p className="text-slate-700 dark:text-slate-200">No booking data — pick a turf and slots first.</p>
          <Link
            to="/turfs"
            className="inline-block mt-4 text-sm font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
          >
            ← Back to turfs
          </Link>
        </div>
      </div>
    );
  }

  const handleConfirm = async () => {
    try {
      setLoading(true);
      setError('');
      const booking = await createBooking({ turfId: state.turfId, slotIds: state.slotIds });
      navigate('/payments', { state: { bookingId: booking.bookingId, amount: booking.totalAmount } });
    } catch (e) {
      const msg = axios.isAxiosError(e)
        ? (e.response?.data?.message ?? 'Booking failed. Slots may have been taken — try again.')
        : 'Booking failed. Please try again.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const total = turf ? (turf.pricePerHour * state.slotIds.length).toFixed(2) : null;

  return (
    <div className="max-w-2xl mx-auto p-6 sm:p-8 animate-fade-in">
      <Link to={`/turfs/${state.turfId}`} className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white mb-4">
        ← Back
      </Link>

      <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Confirm booking</h1>
      <p className="text-slate-500 dark:text-slate-400 mb-6">Review your selection before continuing to payment</p>

      <Card className="overflow-hidden">
        {turf && (
          <div className="p-6 bg-gradient-to-br from-emerald-50 to-white dark:from-emerald-500/10 dark:to-transparent border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">{turf.name}</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-0.5">
                  <Icon.Pin size={14} /> {turf.address.street}, {turf.address.city}
                </p>
              </div>
              <span className="text-emerald-700 dark:text-emerald-400 font-bold text-lg whitespace-nowrap">
                ₹{turf.pricePerHour}<span className="text-xs text-slate-500 dark:text-slate-400 font-normal">/hr</span>
              </span>
            </div>
          </div>
        )}

        <div className="p-6 space-y-4">
          <Row icon={<Icon.Field size={16} />} label="Slots selected" value={`${state.slotIds.length}`} />
          <Row icon={<Icon.Calendar size={16} />} label="Booking time" value={new Date().toLocaleString()} />
          <div className="border-t border-dashed border-slate-200 dark:border-slate-800 pt-4 flex items-center justify-between">
            <span className="text-sm text-slate-600 dark:text-slate-400 font-medium">Estimated total</span>
            <span className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">₹{total ?? '—'}</span>
          </div>
        </div>

        {error && (
          <div className="mx-6 mb-4 px-3 py-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 dark:bg-rose-500/10 dark:border-rose-500/30 dark:text-rose-300 text-sm">
            {error}
          </div>
        )}

        <div className="px-6 pb-6">
          <Button onClick={handleConfirm} disabled={loading} size="lg" className="w-full">
            {loading ? 'Booking...' : 'Confirm & continue to payment →'}
          </Button>
        </div>
      </Card>
    </div>
  );
}

function Row({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
        {icon} {label}
      </span>
      <span className="font-semibold text-slate-800 dark:text-slate-100">{value}</span>
    </div>
  );
}
