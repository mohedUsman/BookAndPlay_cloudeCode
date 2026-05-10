import { useLocation, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { createBooking } from '../../api/booking.api';
import { getTurfById } from '../../api/turf.api';
import { useAuth } from '../../context/AuthContext';
import { jwtDecode } from 'jwt-decode';

interface JwtPayload { sub: string; id?: number; }

export default function NewBooking() {
  const { state } = useLocation() as { state: { turfId: number; slotIds: number[] } };
  const navigate = useNavigate();
  const { token } = useAuth();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { data: turf } = useQuery({
    queryKey: ['turf', state?.turfId],
    queryFn: () => getTurfById(state.turfId),
    enabled: !!state?.turfId,
  });

  if (!state?.turfId || !state?.slotIds?.length) {
    return <div className="p-8 text-center text-red-500">No booking data. Go back and select slots.</div>;
  }

  const handleConfirm = async () => {
    try {
      setLoading(true);
      setError('');
      const decoded = jwtDecode<JwtPayload & { id: number }>(token!);
      const userId = decoded.id;
      const booking = await createBooking({ userId, turfId: state.turfId, slotIds: state.slotIds });
      navigate('/payments', { state: { bookingId: booking.bookingId, amount: booking.totalAmount } });
    } catch {
      setError('Booking failed. Slots may have been taken. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-lg mx-auto">
      <h1 className="text-2xl font-bold text-green-700 mb-4">Confirm Booking</h1>
      {turf && (
        <div className="bg-gray-50 rounded p-4 mb-4">
          <p className="font-semibold">{turf.name}</p>
          <p className="text-sm text-gray-500">{turf.address.street}, {turf.address.city}</p>
          <p className="text-sm">Price: ₹{turf.pricePerHour}/hr</p>
        </div>
      )}
      <p className="text-sm mb-2">Slots selected: <span className="font-semibold">{state.slotIds.length}</span></p>
      <p className="text-sm mb-6 text-gray-500">Estimated total: ₹{turf ? (turf.pricePerHour * state.slotIds.length).toFixed(2) : '—'}</p>
      {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
      <button
        onClick={handleConfirm}
        disabled={loading}
        className="bg-green-700 text-white px-6 py-2 rounded font-semibold hover:bg-green-800 disabled:opacity-60"
      >
        {loading ? 'Booking...' : 'Confirm & Pay'}
      </button>
    </div>
  );
}
