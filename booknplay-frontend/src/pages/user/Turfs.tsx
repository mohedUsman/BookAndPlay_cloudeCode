import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { getAllTurfs } from '../../api/turf.api';
import type { TurfResponseDto } from '../../types';

function TurfCard({ turf }: { turf: TurfResponseDto }) {
  const sports = turf.sportOptions.map((s) => s.sportType).join(', ');
  return (
    <div className="bg-white rounded-lg shadow p-5 flex flex-col gap-2 hover:shadow-md transition">
      <h2 className="text-lg font-bold text-green-700">{turf.name}</h2>
      <p className="text-sm text-gray-500">{turf.address.street}, {turf.address.city}</p>
      <p className="text-sm text-gray-600">Sports: {sports}</p>
      <p className="text-sm font-semibold text-gray-800">₹{turf.pricePerHour}/hr</p>
      <p className="text-xs text-gray-400">{turf.availableFrom} – {turf.availableTo}</p>
      <Link
        to={`/turfs/${turf.id}`}
        className="mt-auto text-center bg-green-700 text-white py-1.5 rounded text-sm font-medium hover:bg-green-800"
      >
        View & Book
      </Link>
    </div>
  );
}

export default function Turfs() {
  const { data, isLoading, isError } = useQuery({ queryKey: ['turfs'], queryFn: getAllTurfs });

  if (isLoading) return <div className="p-8 text-center">Loading turfs...</div>;
  if (isError) return <div className="p-8 text-center text-red-500">Failed to load turfs.</div>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Browse Turfs</h1>
      {data?.length === 0 ? (
        <p className="text-gray-500">No turfs available yet.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {data?.map((t) => <TurfCard key={t.id} turf={t} />)}
        </div>
      )}
    </div>
  );
}
