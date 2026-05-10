import { useQuery } from '@tanstack/react-query';
import { getOwnerNotifications } from '../../api/notification.api';

export default function OwnerNotifications() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['owner-notifications'],
    queryFn: getOwnerNotifications,
  });

  if (isLoading) return <div className="p-8 text-center">Loading...</div>;
  if (isError) return <div className="p-8 text-center text-red-500">Failed to load notifications.</div>;

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Owner Notifications</h1>
      {!data?.length ? (
        <p className="text-gray-500">No notifications yet.</p>
      ) : (
        <ul className="space-y-3">
          {data.map((n) => (
            <li key={n.id} className="bg-white rounded shadow p-4 border-l-4 border-blue-500">
              <p className="font-medium text-sm">{n.message}</p>
              <p className="text-xs text-gray-400 mt-1">{new Date(n.createdAt).toLocaleString()} · {n.type}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
