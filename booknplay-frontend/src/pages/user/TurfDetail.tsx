import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getTurfById } from '../../api/turf.api';
import { getSlotsByTurf } from '../../api/booking.api';
import type { SlotDto } from '../../types';

export default function TurfDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const turfId = Number(id);
  const today = new Date().toISOString().split('T')[0];
  const [date, setDate] = useState(today);
  const [selected, setSelected] = useState<number[]>([]);

  const { data: turf } = useQuery({ queryKey: ['turf', turfId], queryFn: () => getTurfById(turfId) });
  const { data: slots, isLoading: slotsLoading } = useQuery({
    queryKey: ['slots', turfId, date],
    queryFn: () => getSlotsByTurf(turfId, date),
    enabled: !!turfId && !!date,
  });

  const toggle = (slotId: number) => {
    setSelected((prev) =>
      prev.includes(slotId) ? prev.filter((s) => s !== slotId) : [...prev, slotId]
    );
  };

  const handleBook = () => {
    navigate('/bookings/new', { state: { turfId, slotIds: selected } });
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      {turf && (
        <>
          <h1 className="text-2xl font-bold text-green-700 mb-1">{turf.name}</h1>
          <p className="text-gray-500 mb-1">{turf.address.street}, {turf.address.city}</p>
          <p className="text-sm text-gray-700 mb-1">
            Sports: {turf.sportOptions.map((s) => s.sportType).join(', ')}
          </p>
          <p className="text-sm font-semibold mb-4">₹{turf.pricePerHour}/hr · {turf.availableFrom} – {turf.availableTo}</p>
        </>
      )}

      <div className="mb-4">
        <label className="block text-sm font-medium mb-1">Select Date</label>
        <input
          type="date"
          value={date}
          min={today}
          onChange={(e) => { setDate(e.target.value); setSelected([]); }}
          className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
        />
      </div>

      {slotsLoading && <p>Loading slots...</p>}
      {slots && (
        <>
          <div className="grid grid-cols-3 gap-2 mb-5">
            {slots.length === 0 && <p className="col-span-3 text-gray-500 text-sm">No slots available for this date.</p>}
            {slots.map((slot: SlotDto) => (
              <button
                key={slot.id}
                disabled={slot.booked}
                onClick={() => toggle(slot.id)}
                className={`py-2 px-1 text-xs rounded border font-medium transition
                  ${slot.booked
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed border-gray-200'
                    : selected.includes(slot.id)
                      ? 'bg-green-700 text-white border-green-700'
                      : 'bg-white text-gray-700 border-gray-300 hover:border-green-500'
                  }`}
              >
                {slot.from} – {slot.to}
                {slot.booked && <span className="block text-gray-400">Booked</span>}
              </button>
            ))}
          </div>
          {selected.length > 0 && (
            <button
              onClick={handleBook}
              className="bg-green-700 text-white px-6 py-2 rounded font-semibold hover:bg-green-800"
            >
              Book {selected.length} Slot{selected.length > 1 ? 's' : ''}
            </button>
          )}
        </>
      )}
    </div>
  );
}
