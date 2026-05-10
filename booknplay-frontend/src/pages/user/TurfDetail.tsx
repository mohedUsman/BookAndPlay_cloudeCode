import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getTurfById } from '../../api/turf.api';
import { getSlotsByTurf } from '../../api/booking.api';
import type { SlotDto } from '../../types';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { PageLoader } from '../../components/ui/Spinner';
import { Icon } from '../../components/ui/Icon';

const SPORT_EMOJI: Record<string, string> = {
  FOOTBALL: '⚽', CRICKET: '🏏', BADMINTON: '🏸', TENNIS: '🎾',
  BASKETBALL: '🏀', VOLLEYBALL: '🏐', TABLE_TENNIS: '🏓',
};

export default function TurfDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const turfId = Number(id);
  const today = new Date().toISOString().split('T')[0];
  const [date, setDate] = useState(today);
  const [selected, setSelected] = useState<number[]>([]);

  const { data: turf, isLoading: turfLoading } = useQuery({
    queryKey: ['turf', turfId],
    queryFn: () => getTurfById(turfId),
  });
  const { data: slots, isLoading: slotsLoading } = useQuery({
    queryKey: ['slots', turfId, date],
    queryFn: () => getSlotsByTurf(turfId, date),
    enabled: !!turfId && !!date,
  });

  const toggle = (slotId: number) => {
    setSelected((prev) => (prev.includes(slotId) ? prev.filter((s) => s !== slotId) : [...prev, slotId]));
  };

  const handleBook = () => {
    navigate('/bookings/new', { state: { turfId, slotIds: selected } });
  };

  if (turfLoading) return <PageLoader label="Loading turf..." />;
  if (!turf) return null;

  const total = (turf.pricePerHour * selected.length).toFixed(2);

  return (
    <div className="max-w-5xl mx-auto p-6 sm:p-8 animate-fade-in">
      <Link to="/turfs" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white mb-4">
        ← Back to turfs
      </Link>

      <Card className="overflow-hidden mb-6">
        <div className="h-44 bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-700 relative">
          <div
            className="absolute inset-0 opacity-25"
            style={{ backgroundImage: 'radial-gradient(circle at 75% 25%, white 0, transparent 50%)' }}
          />
        </div>
        <div className="p-6 -mt-8 relative">
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm ring-1 ring-slate-200 dark:ring-slate-800 p-6">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{turf.name}</h1>
            <p className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-1">
              <Icon.Pin size={16} /> {turf.address.street}, {turf.address.city}
            </p>
            <div className="flex flex-wrap gap-2 mt-4">
              {turf.sportOptions.map((s) => (
                <span
                  key={s.sportType}
                  className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30 text-xs font-semibold px-2.5 py-1 rounded-full ring-1"
                >
                  {SPORT_EMOJI[s.sportType] ?? '🎯'} {s.sportType.replace('_', ' ')}
                  {s.isIndoor && <span className="text-[10px] opacity-70">· Indoor</span>}
                </span>
              ))}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-6 pt-6 border-t border-slate-100 dark:border-slate-800">
              <Stat icon={<Icon.Coin size={18} />} label="Price" value={`₹${turf.pricePerHour}/hr`} />
              <Stat icon={<Icon.Clock size={18} />} label="Open" value={`${turf.availableFrom}–${turf.availableTo}`} />
              <Stat icon={<Icon.Field size={18} />} label="Sports" value={`${turf.sportOptions.length} option${turf.sportOptions.length > 1 ? 's' : ''}`} />
            </div>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Pick your slots</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">Choose one or more 60-minute slots</p>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Date</label>
            <input
              type="date"
              value={date}
              min={today}
              onChange={(e) => {
                setDate(e.target.value);
                setSelected([]);
              }}
              className="border border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            />
          </div>
        </div>

        {slotsLoading && <PageLoader label="Loading slots..." />}
        {!slotsLoading && slots && (
          <>
            {slots.length === 0 ? (
              <div className="text-center py-12 text-slate-500 dark:text-slate-400">
                <p className="text-sm">No slots available for this date.</p>
                <p className="text-xs mt-1">The owner may not have generated slots for this day yet.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                {slots.map((slot: SlotDto) => {
                  const isSelected = selected.includes(slot.id);
                  return (
                    <button
                      key={slot.id}
                      disabled={slot.booked}
                      onClick={() => toggle(slot.id)}
                      className={`group relative py-3 px-2 rounded-lg text-sm font-medium transition border-2 ${
                        slot.booked
                          ? 'bg-slate-50 text-slate-400 border-slate-200 dark:bg-slate-800/40 dark:text-slate-600 dark:border-slate-800 cursor-not-allowed line-through'
                          : isSelected
                          ? 'bg-emerald-600 text-white border-emerald-600 dark:bg-emerald-500 dark:border-emerald-500 shadow-md scale-[1.02]'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40 dark:bg-slate-900 dark:text-slate-200 dark:border-slate-700 dark:hover:border-emerald-500 dark:hover:bg-emerald-500/10'
                      }`}
                    >
                      <span className="block">{slot.from} – {slot.to}</span>
                      {slot.booked && <span className="block text-[10px] mt-0.5 text-slate-400 dark:text-slate-600">Booked</span>}
                      {isSelected && (
                        <span className="absolute top-1.5 right-1.5">
                          <Icon.Check size={14} />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {selected.length > 0 && (
              <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 bg-emerald-50/60 dark:bg-emerald-500/10 rounded-xl ring-1 ring-emerald-200 dark:ring-emerald-500/30">
                <div className="text-sm">
                  <span className="font-semibold text-slate-900 dark:text-white">{selected.length} slot{selected.length > 1 ? 's' : ''} selected</span>
                  <span className="text-slate-500 dark:text-slate-400"> · estimated ₹{total}</span>
                </div>
                <Button onClick={handleBook} size="lg">
                  Continue to booking →
                </Button>
              </div>
            )}
          </>
        )}
      </Card>
    </div>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5">{icon}</span>
      <div>
        <p className="text-xs uppercase font-semibold tracking-wide text-slate-400 dark:text-slate-500">{label}</p>
        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{value}</p>
      </div>
    </div>
  );
}
