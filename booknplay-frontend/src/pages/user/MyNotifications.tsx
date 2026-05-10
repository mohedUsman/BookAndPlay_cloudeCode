import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getMyNotifications, getUnreadCount, markNotificationRead } from '../../api/notification.api';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { PageLoader } from '../../components/ui/Spinner';
import { PageHeader } from '../../components/ui/PageHeader';
import { Icon } from '../../components/ui/Icon';

export default function MyNotifications() {
  const queryClient = useQueryClient();

  const { data, isLoading, isError } = useQuery({
    queryKey: ['my-notifications'],
    queryFn: getMyNotifications,
  });

  const { data: unread } = useQuery({
    queryKey: ['my-notifications-unread'],
    queryFn: getUnreadCount,
  });

  const mark = useMutation({
    mutationFn: markNotificationRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-notifications'] });
      queryClient.invalidateQueries({ queryKey: ['my-notifications-unread'] });
    },
  });

  if (isLoading) return <PageLoader label="Loading notifications..." />;
  if (isError) {
    return (
      <div className="max-w-3xl mx-auto p-6">
        <EmptyState icon={<Icon.X size={28} />} title="Couldn't load notifications" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-6 sm:p-8 animate-fade-in">
      <PageHeader
        title="Notifications"
        subtitle="Updates about your bookings and payments"
        action={
          typeof unread === 'number' && unread > 0 ? (
            <span className="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30 text-sm font-semibold px-3 py-1.5 rounded-full ring-1">
              <Icon.Bell size={14} /> {unread} unread
            </span>
          ) : undefined
        }
      />

      {!data?.length ? (
        <EmptyState
          icon={<Icon.Bell size={28} />}
          title="You're all caught up"
          message="New booking and payment alerts will show here."
        />
      ) : (
        <div className="space-y-3">
          {data.map((n) => (
            <Card
              key={n.id}
              className={`p-4 transition ${n.read ? 'opacity-70' : ''}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div
                    className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center ${
                      n.read
                        ? 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500'
                        : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300'
                    }`}
                  >
                    {n.type === 'PAYMENT_SUCCESS' ? <Icon.Receipt size={20} /> : <Icon.Calendar size={20} />}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{n.message}</p>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                      {new Date(n.createdAt).toLocaleString()} · {n.type.replace('_', ' ').toLowerCase()}
                    </p>
                  </div>
                </div>
                {!n.read && (
                  <button
                    onClick={() => mark.mutate(n.id)}
                    disabled={mark.isPending}
                    className="text-xs font-semibold text-emerald-700 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-500/10 px-2 py-1 rounded disabled:opacity-50 whitespace-nowrap"
                  >
                    Mark read
                  </button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
