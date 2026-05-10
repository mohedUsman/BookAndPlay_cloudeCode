import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { cancelBooking, getMyBookings } from '../../api/booking.api';
import { useAuth } from '../../context/AuthContext';
import { Card } from '../../components/ui/Card';
import { Badge, bookingTone } from '../../components/ui/Badge';
import { EmptyState } from '../../components/ui/EmptyState';
import { PageLoader } from '../../components/ui/Spinner';
import { PageHeader } from '../../components/ui/PageHeader';
import { Icon } from '../../components/ui/Icon';

export default function MyBookings() {
  const { userId } = useAuth();
  const queryClient = useQueryClient();

  const { data, isLoading, isError } = useQuery({
    queryKey: ['my-bookings', userId],
    queryFn: () => getMyBookings(userId!),
    enabled: !!userId,
  });

  const cancel = useMutation({
    mutationFn: cancelBooking,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['my-bookings'] }),
  });

  if (isLoading) return <PageLoader label="Loading bookings..." />;
  if (isError) {
    return (
      <div className="max-w-5xl mx-auto p-6">
        <EmptyState icon={<Icon.X size={28} />} title="Couldn't load bookings" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-6 sm:p-8 animate-fade-in">
      <PageHeader title="My bookings" subtitle="Your reservations and history" />

      {!data?.length ? (
        <EmptyState
          icon={<Icon.Calendar size={28} />}
          title="No bookings yet"
          message="Book your first slot to see it here."
          action={
            <Link
              to="/turfs"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white text-sm font-semibold px-4 py-2 rounded-lg shadow-sm hover:from-emerald-700 hover:to-emerald-800"
            >
              <Icon.Search size={16} /> Browse turfs
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4">
          {data.map((b) => {
            const isCancelled = b.status === 'CANCELLED';
            return (
              <Card key={b.bookingId} hoverable className="p-5">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">Booking #{b.bookingId}</span>
                      <Badge tone={bookingTone(b.status)}>{b.status ?? 'CONFIRMED'}</Badge>
                    </div>
                    <p className="text-base font-bold text-slate-900 dark:text-white">Turf #{b.turfId}</p>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400 mt-1">
                      <span className="flex items-center gap-1">
                        <Icon.Calendar size={13} /> {new Date(b.bookingTime).toLocaleString()}
                      </span>
                      <span className="flex items-center gap-1">
                        <Icon.Clock size={13} /> {b.slotIds.length} slot{b.slotIds.length > 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-xs uppercase font-semibold tracking-wide text-slate-400 dark:text-slate-500">Total</p>
                      <p className="text-xl font-bold text-emerald-700 dark:text-emerald-400">₹{b.totalAmount.toFixed(2)}</p>
                    </div>
                    {!isCancelled && (
                      <button
                        onClick={() => {
                          if (confirm('Cancel this booking? Slots will be released.')) {
                            cancel.mutate(b.bookingId);
                          }
                        }}
                        disabled={cancel.isPending}
                        className="text-sm text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10 px-3 py-1.5 rounded-lg disabled:opacity-50"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
