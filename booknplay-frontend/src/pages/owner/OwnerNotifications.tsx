import { useQuery } from '@tanstack/react-query';
import { getOwnerNotifications } from '../../api/notification.api';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { PageLoader } from '../../components/ui/Spinner';
import { PageHeader } from '../../components/ui/PageHeader';
import { Icon } from '../../components/ui/Icon';

export default function OwnerNotifications() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['owner-notifications'],
    queryFn: getOwnerNotifications,
  });

  if (isLoading) return <PageLoader label="Loading alerts..." />;
  if (isError) {
    return (
      <div className="max-w-3xl mx-auto p-6">
        <EmptyState icon={<Icon.X size={28} />} title="Couldn't load alerts" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-6 sm:p-8 animate-fade-in">
      <PageHeader title="Owner alerts" subtitle="New bookings and payments for your turfs" />

      {!data?.length ? (
        <EmptyState
          icon={<Icon.Bell size={28} />}
          title="No alerts yet"
          message="You'll see new bookings and payments here as soon as players reserve your turfs."
        />
      ) : (
        <div className="space-y-3">
          {data.map((n) => (
            <Card key={n.id} className="p-4">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center bg-violet-100 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300">
                  {n.type === 'PAYMENT_SUCCESS' ? <Icon.Receipt size={20} /> : <Icon.Calendar size={20} />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{n.message}</p>
                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                    {new Date(n.createdAt).toLocaleString()} · player #{n.recipientUserId}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
