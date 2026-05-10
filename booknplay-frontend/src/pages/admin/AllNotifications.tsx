import { useQuery } from '@tanstack/react-query';
import { getAllNotifications } from '../../api/notification.api';

export default function AllNotifications() {
  const { data, isLoading, isError } = useQuery({ queryKey: ['all-notifications'], queryFn: getAllNotifications });

  if (isLoading) return <div className="p-8 text-center">Loading...</div>;
  if (isError) return <div className="p-8 text-center text-red-500">Failed to load notifications.</div>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">All Notifications</h1>
      {!data?.length ? <p className="text-gray-500">No notifications.</p> : (
        <ul className="space-y-3 max-w-2xl">
          {data.map((n) => (
            <li key={n.id} className="bg-white rounded shadow p-4 border-l-4 border-purple-500">
              <p className="font-medium text-sm">{n.message}</p>
              <p className="text-xs text-gray-400 mt-1">
                {new Date(n.createdAt).toLocaleString()} · {n.type} · User {n.recipientUserId} · Owner {n.turfOwnerId}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
