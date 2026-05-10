import { useQuery } from '@tanstack/react-query';
import { getAllBookings } from '../../api/booking.api';

export default function AllBookings() {
  const { data, isLoading, isError } = useQuery({ queryKey: ['all-bookings'], queryFn: getAllBookings });

  if (isLoading) return <div className="p-8 text-center">Loading...</div>;
  if (isError) return <div className="p-8 text-center text-red-500">Failed to load bookings.</div>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">All Bookings</h1>
      {!data?.length ? <p className="text-gray-500">No bookings.</p> : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-green-700 text-white">
                {['Booking ID', 'User ID', 'Turf ID', 'Slots', 'Amount', 'Booked At'].map((h) => (
                  <th key={h} className="px-4 py-2 text-left">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((b) => (
                <tr key={b.bookingId} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-2">{b.bookingId}</td>
                  <td className="px-4 py-2">{b.userId}</td>
                  <td className="px-4 py-2">{b.turfId}</td>
                  <td className="px-4 py-2">{b.slotIds.length}</td>
                  <td className="px-4 py-2">₹{b.totalAmount.toFixed(2)}</td>
                  <td className="px-4 py-2">{new Date(b.bookingTime).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
