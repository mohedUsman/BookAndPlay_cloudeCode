import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { getMyTurfs, deleteTurf } from '../../api/turf.api';

export default function MyTurfs() {
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useQuery({ queryKey: ['my-turfs'], queryFn: getMyTurfs });
  const deleteMutation = useMutation({
    mutationFn: deleteTurf,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['my-turfs'] }),
  });

  const handleDelete = (id: number, name: string) => {
    if (confirm(`Delete turf "${name}"?`)) deleteMutation.mutate(id);
  };

  if (isLoading) return <div className="p-8 text-center">Loading...</div>;
  if (isError) return <div className="p-8 text-center text-red-500">Failed to load turfs.</div>;

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">My Turfs</h1>
        <Link to="/owner/turfs/new" className="bg-green-700 text-white px-4 py-2 rounded font-medium hover:bg-green-800">+ New Turf</Link>
      </div>
      {!data?.length ? (
        <p className="text-gray-500">No turfs yet. Create your first turf.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {data.map((t) => (
            <div key={t.id} className="bg-white rounded-lg shadow p-5">
              <h2 className="text-lg font-bold text-green-700">{t.name}</h2>
              <p className="text-sm text-gray-500">{t.address.street}, {t.address.city}</p>
              <p className="text-sm mt-1">₹{t.pricePerHour}/hr · {t.availableFrom}–{t.availableTo}</p>
              <div className="flex gap-3 mt-4">
                <Link to={`/owner/turfs/${t.id}/edit`} className="text-sm text-blue-600 hover:underline">Edit</Link>
                <button onClick={() => handleDelete(t.id, t.name)} className="text-sm text-red-600 hover:underline">Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
